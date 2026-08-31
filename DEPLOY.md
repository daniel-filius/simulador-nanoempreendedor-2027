# Deploy — Simulador Nanoempreendedor 2027 (simulador-nanoempreendedor-2027)

Site 100% estático (simulador client-side + 3 landings persona). Sem backend, sem build step,
sem cadastro, sem coleta de dados. Custo R$ 0 em GitHub Pages.

## Status: NO AR (deploy em 2026-08-31)

- **URL pública:** https://daniel-filius.github.io/simulador-nanoempreendedor-2027/
- **Repo:** `daniel-filius/simulador-nanoempreendedor-2027`, branch `main`, root (build_type legacy).

## O que foi construído

- `simulador.js` — motor puro (UMD: browser + Node). Regras: nano = receita 12m **estritamente
  inferior** a R$ 40.500 (50% do teto MEI, LC 214/2025); MEI até R$ 81.000 (sem profissão
  regulamentada, ≤1 funcionário); acima/inelegível → CNPJ obrigatório 01/01/2027 (Decreto
  13.075/2026). Comparativo numérico: nano R$ 0 · DAS-MEI 82,05/86,05/87,05 mensal (comércio/
  serviços/misto, salário mínimo 2026 = R$ 1.621) · INSS autônomo simplificado 11% = R$ 178,31/mês.
- `test_simulador.js` — 33 asserts (`node test_simulador.js`), incluindo bordas: R$ 40.500,00
  exatos (NÃO é nano), R$ 40.499,99 (nano), teto MEI exato, acima do teto, profissão regulamentada,
  2+ funcionários. Todos passando no build.
- `index.html` — simulador de 6 perguntas → veredito colorido + motivos + avisos + tabela
  comparativa + fontes legais. Disclaimer de "não é consultoria contábil" com fontes oficiais
  (gov.br/Receita, Planalto LC 214/2025 e Decreto 12.955/2026) e data de atualização visível.
- 3 landings persona (diretórios com index.html, keyword de cauda no title/h1/canonical):
  - `cnpj-para-vender-no-mercado-livre-2027/` — vendedor PF de marketplace
  - `nanoempreendedor-ou-mei/` — revendedora de venda direta
  - `cnpj-obrigatorio-autonomo-2027/` — autônomo de serviços
- `sitemap.xml` + `robots.txt` (indexação é o risco nº 1 do portfólio — desta vez desde o D0).

## Instrumentação (padrão validado na gerador-orcamento-autonomo-informal)

Clique em "Ver meu resultado" dispara `new Image().src = 'evt-resultado.gif?v=<veredito>&t=<ts>'` —
asset 1×1 no próprio repo, sem terceiros (bloqueio de rede p/ analytics já documentado em
`context/ventures.md`). Leitura: `gh api repos/daniel-filius/simulador-nanoempreendedor-2027/traffic/popular/paths`
(janela rolante 14 dias) + `traffic/views`. Meta: ≥30 usos em 30 dias pós-indexação
(indexação checada via WebSearch `site:daniel-filius.github.io/simulador-nanoempreendedor-2027`).

## Testes executados no build (2026-08-31)

- `node test_simulador.js` → 33/33 PASS.
- Servidor local (`python3 -m http.server`) → HTTP 200 nas 8 rotas/assets.
- E2E via browser-agent (`/api/browser/actions`) local: R$ 40.500 exatos → veredito MEI com
  motivo do caso-limite; R$ 30.000 + marketplace → veredito nano com avisos de INSS e de exigência
  prática de CNPJ pelo marketplace; pixel disparou com 200 nos 2 fluxos (log do http.server).
- E2E na URL pública pós-deploy: R$ 95.000 → veredito CNPJ obrigatório. OK.

## Monetização — CTA de contabilidade DESATIVADO nesta v1 (afiliado pendente)

Os 3 programas de indicação do brief foram validados em 2026-08-31 e **nenhum é operável dentro
do limite de identidade** (`context/ventures.md`: só chave PIX, sem CPF/dados pessoais/KYC novos):

1. **Nuvem Contábil** (programa-de-parceiros): modelo é formulário por indicação individual (exige
   dados do indicado + consentimento, não é link rastreável) e o payout exige RPA (CPF/dados
   pessoais do beneficiário).
2. **Cora Parceiros**: exige abrir conta Cora com **CNPJ próprio** + KYC — mesma classe do bloqueio
   estrutural de KYC de marketplace já documentado.
3. **Contabilivre Indique e Ganhe** (403 p/ WebFetch; verificado via browser-agent): programa
   exclusivo para **cliente pagante** ("acesse a plataforma na área do cliente") — inviável.

Decisão: lançar com o bloco `#cta-contador` presente porém `display:none` (comentado no HTML).
Sinal de validação da venture é **uso da ferramenta**, não conversão (brief). Follow-ups possíveis:
secundário PIX-direto (guia PDF, arquitetura `memory/procedures/venture-pix-direto-landing.md` se
existir /a validar) ou novo programa de afiliado que aceite cadastro só com e-mail+PIX.

## SEO

`<title>`/`meta description`/`canonical` por página; keywords de cauda do brief distribuídas nas
3 landings; sitemap + robots desde o D0. Sem GSC (login Google bloqueado por bot-detection,
confirmado em `context/ventures.md`) — checagem de indexação via WebSearch `site:` a cada ciclo.
