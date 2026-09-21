# Simulador Nanoempreendedor 2027

Simulador gratuito e 100% client-side: **preciso de CNPJ em 2027?** Descubra em 6 perguntas se você se enquadra como **nanoempreendedor** (isento), **MEI** ou se cai na **obrigação de CNPJ a partir de 01/01/2027** (Reforma Tributária — LC 214/2025, Decreto 13.075/2026, Ato Conjunto RFB/CGIBS n.º 6/2026).

## Acesse

- **Simulador:** https://daniel-filius.github.io/simulador-nanoempreendedor-2027/
- Vendo no Mercado Livre / Shopee sem CNPJ: https://daniel-filius.github.io/simulador-nanoempreendedor-2027/cnpj-para-vender-no-mercado-livre-2027/
- Nanoempreendedor ou MEI (venda direta / revenda): https://daniel-filius.github.io/simulador-nanoempreendedor-2027/nanoempreendedor-ou-mei/
- CNPJ obrigatório para autônomo em 2027: https://daniel-filius.github.io/simulador-nanoempreendedor-2027/cnpj-obrigatorio-autonomo-2027/

## O que ele responde

- Se sua receita dos últimos 12 meses fica **abaixo de R$ 40.500** (50% do teto do MEI), você pode ser **nanoempreendedor**: sem IBS/CBS e dispensado de CNPJ e NF-e até 31/12/2028.
- Se fica até **R$ 81.000** e a atividade permite, o **MEI** continua sendo a opção formal de menor custo (DAS mensal fixo).
- Acima disso (ou atividade inelegível), a **pessoa física passa a precisar de CNPJ** para continuar vendendo/prestando serviço com regularidade a partir de 2027.

Resultado com motivos, avisos (INSS, exigências práticas de marketplaces) e tabela comparativa de custo mensal. Fontes oficiais e data de atualização visíveis na página. **Não é consultoria contábil.**

## Técnico

- Estático (HTML + JS puro), sem backend, sem cadastro, sem coleta de dados pessoais.
- Motor de regras em `simulador.js`; testes em `test_simulador.js` (`node test_simulador.js`).
- Detalhes de deploy e instrumentação em `DEPLOY.md`.
