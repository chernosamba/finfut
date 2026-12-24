# FinFut

Site estático (Astro) sobre as finanças de 12 clubes brasileiros. O dono não é programador: explique em português simples e sem jargão.

## Regras

- Número só entra com a página do PDF. Nunca estime nem complete de memória. Se o clube não divulgou, use `valor: null` e `situacao: nao_divulgado`; nunca zero.
- Valores de balanço em milhares de reais, inteiros, sem ponto. Receita positiva, despesa negativa.
- `status: revisado` só depois que o dono disser que conferiu.
- Mudou um número que já estava no ar? Registre em `dados/correcoes.yml`.
- Custo zero: sem banco de dados, sem serviço pago, sem anúncio.
- Sem escudos (são marcas dos clubes). A identidade é o desenho da camisa, em `src/lib/camisas.ts`.
- Textos: diretos, sem contraste artificial do tipo "não é X, é Y" e sem frase de efeito no fim.

## Como funciona

- `src/lib/dados.ts` junta o levantamento e os balanços. Até 2025 as comparações usam o levantamento, para os 12 terem o mesmo critério. Depois, usam os balanços (dívida pelo critério da ANRESF).
- `src/lib/historias.ts` escolhe o assunto, o título e a ordem dos gráficos de cada temporada. `dados/historias.yml` tem prioridade.
- `src/lib/graficos.ts` desenha SVG na geração do site. Cada gráfico recebe a largura e tem versão de computador (1160 ou 540) e de celular (350).
- `scripts/regras.mjs` são as conferências que bloqueiam a publicação. `npm run build` roda antes o validador.

Antes de abrir um pull request: `npm test` e `npm run build`.
