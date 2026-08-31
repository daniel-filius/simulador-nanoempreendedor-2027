// Testes do motor — node test_simulador.js
'use strict';
const S = require('./simulador.js');

let passed = 0, failed = 0;
function assert(desc, cond) {
  if (cond) { passed++; console.log('PASS ' + desc); }
  else { failed++; console.error('FAIL ' + desc); }
}

const base = { atividade: 'servicos', marketplace: false, profissaoRegulamentada: false, funcionarios: 0, contribuiInss: false };

// --- Constantes ---
assert('limite nano = 40500', S.LIMITE_NANO_ANO === 40500);
assert('limite MEI = 81000', S.LIMITE_MEI_ANO === 81000);
assert('INSS autonomo simplificado = 178.31', S.INSS_AUTONOMO_SIMPLIFICADO_MENSAL === 178.31);

// --- Caso de borda: exatamente R$ 40.500 NÃO é nano (lei exige "inferior a") ---
let r = S.simular({ ...base, receita12m: 40500 });
assert('40500 exatos: veredito mei (nao nano)', r.veredito === 'mei');
assert('40500 exatos: cita caso-limite nos motivos', r.motivos.some(m => m.includes('40.500,00 exatos')));

// --- Um centavo abaixo: nano ---
r = S.simular({ ...base, receita12m: 40499.99 });
assert('40499.99: veredito nano', r.veredito === 'nano');
assert('40499.99: resumo cita LC/Decreto', r.resumo.includes('LC 214/2025') && r.resumo.includes('13.075/2026'));

// --- Nano típico ---
r = S.simular({ ...base, receita12m: 24000 });
assert('24000: nano', r.veredito === 'nano');
assert('24000: aviso INSS quando nao contribui', r.avisos.some(a => a.includes('SEM cobertura do INSS')));
r = S.simular({ ...base, receita12m: 24000, contribuiInss: true });
assert('24000 contribui INSS: sem aviso de descoberto', !r.avisos.some(a => a.includes('SEM cobertura do INSS')));

// --- Nano + marketplace: aviso de exigência prática de CNPJ ---
r = S.simular({ ...base, receita12m: 30000, marketplace: true });
assert('nano+marketplace: continua nano', r.veredito === 'nano');
assert('nano+marketplace: aviso de CNPJ pratico', r.avisos.some(a => a.includes('marketplace')));

// --- Nano + profissão regulamentada: continua nano, MEI descartado ---
r = S.simular({ ...base, receita12m: 35000, profissaoRegulamentada: true });
assert('nano+regulamentada: nano', r.veredito === 'nano');
assert('nano+regulamentada: menciona conselho de classe', r.motivos.some(m => m.toLowerCase().includes('regulamentada')));

// --- Faixa MEI (40500 <= x <= 81000) ---
r = S.simular({ ...base, receita12m: 60000 });
assert('60000: mei', r.veredito === 'mei');
assert('60000 servicos: DAS 86.05', r.comparativo.meiMensal === 86.05);
r = S.simular({ ...base, receita12m: 60000, atividade: 'comercio' });
assert('60000 comercio: DAS 82.05', r.comparativo.meiMensal === 82.05);
r = S.simular({ ...base, receita12m: 60000, atividade: 'misto' });
assert('60000 misto: DAS 87.05', r.comparativo.meiMensal === 87.05);

// --- Teto exato do MEI: ainda cabe no MEI ---
r = S.simular({ ...base, receita12m: 81000 });
assert('81000 exatos: ainda mei', r.veredito === 'mei');

// --- Acima do teto MEI: CNPJ obrigatório ---
r = S.simular({ ...base, receita12m: 81000.01 });
assert('81000.01: cnpj_obrigatorio', r.veredito === 'cnpj_obrigatorio');
r = S.simular({ ...base, receita12m: 120000 });
assert('120000: cnpj_obrigatorio', r.veredito === 'cnpj_obrigatorio');
assert('120000: cita Decreto 13.075/2026', r.resumo.includes('13.075/2026'));

// --- Faixa MEI mas profissão regulamentada: CNPJ obrigatório (ME) ---
r = S.simular({ ...base, receita12m: 60000, profissaoRegulamentada: true });
assert('60000 regulamentada: cnpj_obrigatorio', r.veredito === 'cnpj_obrigatorio');
assert('60000 regulamentada: motivo MEI descartado', r.motivos.some(m => m.includes('MEI descartado')));

// --- Faixa MEI mas 2+ funcionários: CNPJ obrigatório ---
r = S.simular({ ...base, receita12m: 60000, funcionarios: 2 });
assert('60000 2 funcionarios: cnpj_obrigatorio', r.veredito === 'cnpj_obrigatorio');
r = S.simular({ ...base, receita12m: 60000, funcionarios: 1 });
assert('60000 1 funcionario: mei ok', r.veredito === 'mei');

// --- Comparativo numérico presente em todos os vereditos ---
['nano', 'mei', 'cnpj'].forEach((_, i) => {
  const rec = [20000, 60000, 100000][i];
  const res = S.simular({ ...base, receita12m: rec });
  assert(rec + ': comparativo completo', res.comparativo.nanoAno === 0 && res.comparativo.meiAno > 900 && res.comparativo.inssAutonomoAno === 2139.72);
});

// --- Entradas inválidas ---
let threw = false;
try { S.simular({ ...base, receita12m: NaN }); } catch (e) { threw = true; }
assert('receita NaN lança erro', threw);
threw = false;
try { S.simular({ ...base, receita12m: -1 }); } catch (e) { threw = true; }
assert('receita negativa lança erro', threw);

// --- Formatação BRL ---
assert('brl 40500', S.brl(40500) === 'R$ 40.500,00');
assert('brl 86.05', S.brl(86.05) === 'R$ 86,05');

console.log('\n' + passed + ' passed, ' + failed + ' failed');
process.exit(failed ? 1 : 0);
