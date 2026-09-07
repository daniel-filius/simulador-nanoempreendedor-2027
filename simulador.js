/*
 * Motor do Simulador Nanoempreendedor 2027
 * "Nano isento, MEI ou CNPJ obrigatório em 01/01/2027?"
 *
 * Lógica 100% client-side, sem backend. Também roda em Node p/ testes (test_simulador.js).
 *
 * Bases legais (ver fontes no rodapé do site):
 * - LC 214/2025: cria a figura do nanoempreendedor — PF com receita bruta INFERIOR a 50%
 *   do limite do MEI (50% de R$ 81.000 = R$ 40.500/ano) não é contribuinte de IBS/CBS.
 * - Decreto 12.955/2026: regulamenta a reforma (produtor rural: limite próprio de R$ 3,6 mi).
 * - Decreto 13.075/2026 (21/07/2026): PF contribuinte de CBS deve inscrever-se no CNPJ e
 *   emitir documento fiscal a partir de 01/01/2027.
 *
 * Valores de referência 2026:
 * - Salário mínimo: R$ 1.621,00
 * - DAS-MEI: INSS 5% do SM = R$ 81,05 (+ R$ 1 ICMS comércio/indústria, + R$ 5 ISS serviços)
 * - INSS contribuinte individual (plano simplificado): 11% do SM = R$ 178,31/mês
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.SimuladorNano = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var LIMITE_MEI_ANO = 81000;
  var LIMITE_NANO_ANO = LIMITE_MEI_ANO * 0.5; // 40500 — nano exige receita ESTRITAMENTE INFERIOR a este valor
  var SALARIO_MINIMO_2026 = 1621;

  var DAS_MEI_MENSAL = {
    comercio: 82.05, // 5% SM + R$ 1 ICMS
    servicos: 86.05, // 5% SM + R$ 5 ISS
    misto: 87.05     // 5% SM + R$ 1 ICMS + R$ 5 ISS
  };

  var INSS_AUTONOMO_SIMPLIFICADO_MENSAL = Math.round(SALARIO_MINIMO_2026 * 0.11 * 100) / 100; // 178.31

  function brl(v) {
    return 'R$ ' + v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  /**
   * @param {Object} r respostas
   * @param {number} r.receita12m       receita bruta dos últimos 12 meses (R$)
   * @param {string} r.atividade        'comercio' | 'servicos' | 'misto'
   * @param {boolean} r.marketplace     vende habitualmente em marketplace (ML/Shopee/etc.)
   * @param {boolean} r.profissaoRegulamentada  profissão regulamentada por conselho (médico, advogado, engenheiro...)
   * @param {number} r.funcionarios     0, 1 ou 2 (2 = "2 ou mais")
   * @param {boolean} r.contribuiInss   já contribui para o INSS hoje
   * @returns {Object} { veredito, titulo, resumo, motivos[], avisos[], comparativo{}, fontes[] }
   */
  function simular(r) {
    if (!r || typeof r.receita12m !== 'number' || isNaN(r.receita12m) || r.receita12m < 0) {
      throw new Error('receita12m inválida');
    }
    var atividade = r.atividade || 'servicos';
    var dasMensal = DAS_MEI_MENSAL[atividade] || DAS_MEI_MENSAL.servicos;

    var comparativo = {
      nanoAno: 0,
      meiMensal: dasMensal,
      meiAno: Math.round(dasMensal * 12 * 100) / 100,
      inssAutonomoMensal: INSS_AUTONOMO_SIMPLIFICADO_MENSAL,
      inssAutonomoAno: Math.round(INSS_AUTONOMO_SIMPLIFICADO_MENSAL * 12 * 100) / 100,
      limiteNano: LIMITE_NANO_ANO,
      limiteMei: LIMITE_MEI_ANO
    };

    var fontes = ['LC 214/2025', 'Decreto 12.955/2026', 'Decreto 13.075/2026'];
    var motivos = [];
    var avisos = [];
    var veredito, titulo, resumo;

    var eNano = r.receita12m < LIMITE_NANO_ANO; // estritamente inferior — R$ 40.500,00 exatos NÃO é nano
    var dentroDoMei = r.receita12m <= LIMITE_MEI_ANO;
    var podeMei = dentroDoMei && !r.profissaoRegulamentada && (r.funcionarios || 0) <= 1;

    if (!dentroDoMei) {
      // Acima do teto do MEI
      veredito = 'cnpj_obrigatorio';
      titulo = 'CNPJ obrigatório a partir de 01/01/2027';
      resumo = 'Sua receita (' + brl(r.receita12m) + '/ano) está acima do teto do MEI (' + brl(LIMITE_MEI_ANO) + '). ' +
        'Você é contribuinte de CBS e, pelo Decreto 13.075/2026, PF contribuinte de CBS deve ter CNPJ e emitir documento fiscal a partir de 01/01/2027.';
      motivos.push('Receita anual acima de ' + brl(LIMITE_MEI_ANO) + ' → não cabe no MEI nem na isenção do nanoempreendedor (LC 214/2025).');
      motivos.push('Caminho típico: abrir ME no Simples Nacional (alíquota inicial a partir de 4% comércio / 6% serviços, conforme anexo).');
      if (r.profissaoRegulamentada) {
        motivos.push('Profissão regulamentada também impediria o MEI, independentemente da receita.');
      }
    } else if (eNano) {
      // Abaixo de R$ 40.500 — nanoempreendedor isento
      if (r.profissaoRegulamentada) {
        veredito = 'nano';
        titulo = 'Nanoempreendedor: isento de IBS/CBS e dispensado de CNPJ';
        resumo = 'Com receita de ' + brl(r.receita12m) + '/ano (abaixo de ' + brl(LIMITE_NANO_ANO) + '), você se enquadra como nanoempreendedor (LC 214/2025): ' +
          'não é contribuinte de IBS/CBS e NÃO é alcançado pela obrigação de CNPJ de 01/01/2027 (Decreto 13.075/2026). ' +
          'Como sua profissão é regulamentada, o MEI não seria opção de qualquer forma.';
        motivos.push('Receita inferior a 50% do limite do MEI → nanoempreendedor, fora do IBS/CBS (LC 214/2025, regulamentada pelo Decreto 12.955/2026).');
        motivos.push('Profissão regulamentada por conselho de classe não pode ser MEI — mas isso não afeta a condição de nano.');
        avisos.push('Nanoempreendedor não tem cobertura previdenciária automática. Para contar tempo de INSS, contribua como autônomo (plano simplificado: ' + brl(INSS_AUTONOMO_SIMPLIFICADO_MENSAL) + '/mês em 2026).');
      } else {
        veredito = 'nano';
        titulo = 'Nanoempreendedor: isento de IBS/CBS e dispensado de CNPJ';
        resumo = 'Com receita de ' + brl(r.receita12m) + '/ano (abaixo de ' + brl(LIMITE_NANO_ANO) + '), você se enquadra como nanoempreendedor (LC 214/2025): ' +
          'não é contribuinte de IBS/CBS e NÃO é alcançado pela obrigação de CNPJ de 01/01/2027 (Decreto 13.075/2026). Tributo sobre a atividade: R$ 0.';
        motivos.push('Receita inferior a 50% do limite do MEI (' + brl(LIMITE_NANO_ANO) + ') → nanoempreendedor, fora do IBS/CBS (LC 214/2025, Decreto 12.955/2026).');
        motivos.push('A obrigação de CNPJ do Decreto 13.075/2026 vale só para PF CONTRIBUINTE de CBS — o nano não é contribuinte.');
        if (!r.contribuiInss) {
          avisos.push('Atenção: sem MEI e sem contribuição de autônomo, você fica SEM cobertura do INSS (aposentadoria, auxílio-doença, salário-maternidade). O MEI custa ' + brl(dasMensal) + '/mês e já inclui INSS — para muita gente vale mais que a isenção.');
        }
      }
      motivos.push('Dispensa formalizada: o Ato Conjunto RFB/CGIBS nº 6/2026 (28/08/2026) dispensa o nanoempreendedor de CNPJ e de documentos fiscais de IBS/CBS até 31/12/2028, salvo opção voluntária pelo regime regular.');
      if (r.marketplace) {
        avisos.push('Você vende em marketplace: mesmo sendo nano isento por lei, plataformas como Mercado Livre e Shopee vêm exigindo CNPJ de vendedor habitual desde 2026 (corresponsabilidade tributária). Na prática, o MEI (' + brl(dasMensal) + '/mês) pode ser necessário para continuar vendendo.');
      }
      if ((r.funcionarios || 0) >= 1) {
        avisos.push('Você tem funcionário: empregado registrado exige empregador formalizado. Como nano/PF isso não se sustenta — o MEI permite 1 funcionário; acima disso, ME.');
      }
    } else {
      // Entre R$ 40.500 (inclusive) e R$ 81.000 — não é nano; MEI se elegível
      if (podeMei) {
        veredito = 'mei';
        titulo = 'MEI é o caminho — e já resolve o CNPJ de 2027';
        resumo = 'Sua receita (' + brl(r.receita12m) + '/ano) é igual ou superior a ' + brl(LIMITE_NANO_ANO) + ', então você NÃO é nanoempreendedor ' +
          '(a lei exige receita estritamente inferior a 50% do limite do MEI). Dentro do teto de ' + brl(LIMITE_MEI_ANO) + ', o MEI é o formato mais barato: ' +
          brl(dasMensal) + '/mês fixos, com CNPJ e INSS incluídos — o que já cumpre a exigência de 01/01/2027 (Decreto 13.075/2026).';
        motivos.push('Receita ≥ ' + brl(LIMITE_NANO_ANO) + ' → fora da isenção do nanoempreendedor (LC 214/2025).');
        motivos.push('Sem MEI, você seria PF contribuinte de CBS → CNPJ e documento fiscal obrigatórios a partir de 01/01/2027 (Decreto 13.075/2026). O MEI já é um CNPJ.');
        motivos.push('DAS-MEI fixo de ' + brl(dasMensal) + '/mês (' + (atividade === 'comercio' ? 'comércio/indústria' : atividade === 'servicos' ? 'serviços' : 'comércio + serviços') + ', valores 2026) inclui INSS de 5% do salário mínimo.');
        if (r.receita12m === LIMITE_NANO_ANO) {
          motivos.push('Caso-limite: R$ 40.500,00 exatos NÃO é nano — a LC 214/2025 exige receita INFERIOR a 50% do limite do MEI.');
        }
      } else {
        veredito = 'cnpj_obrigatorio';
        titulo = 'CNPJ obrigatório a partir de 01/01/2027 — e MEI não é opção no seu caso';
        var motivoMei = r.profissaoRegulamentada
          ? 'profissão regulamentada por conselho de classe não pode ser MEI'
          : 'MEI permite no máximo 1 funcionário';
        resumo = 'Sua receita (' + brl(r.receita12m) + '/ano) está acima da faixa de isenção do nanoempreendedor (' + brl(LIMITE_NANO_ANO) + '), ' +
          'então você é contribuinte de CBS — e pelo Decreto 13.075/2026 precisa de CNPJ e documento fiscal a partir de 01/01/2027. ' +
          'Como ' + motivoMei + ', o caminho é abrir empresa (ME no Simples Nacional).';
        motivos.push('Receita ≥ ' + brl(LIMITE_NANO_ANO) + ' → fora da isenção do nano (LC 214/2025).');
        motivos.push('PF contribuinte de CBS: CNPJ + documento fiscal obrigatórios em 01/01/2027 (Decreto 13.075/2026).');
        motivos.push('MEI descartado: ' + motivoMei + '.');
      }
    }

    if (r.marketplace && veredito !== 'nano') {
      avisos.push('Marketplaces já cobram CNPJ de vendedor habitual desde 2026 — formalizar antes da virada evita bloqueio de conta.');
    }

    return {
      veredito: veredito,
      titulo: titulo,
      resumo: resumo,
      motivos: motivos,
      avisos: avisos,
      comparativo: comparativo,
      fontes: fontes
    };
  }

  return {
    simular: simular,
    brl: brl,
    LIMITE_NANO_ANO: LIMITE_NANO_ANO,
    LIMITE_MEI_ANO: LIMITE_MEI_ANO,
    DAS_MEI_MENSAL: DAS_MEI_MENSAL,
    INSS_AUTONOMO_SIMPLIFICADO_MENSAL: INSS_AUTONOMO_SIMPLIFICADO_MENSAL,
    SALARIO_MINIMO_2026: SALARIO_MINIMO_2026
  };
});
