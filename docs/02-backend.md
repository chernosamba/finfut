# Backend e dados: arquitetura proposta

> **O que mudou na construção.** A hospedagem é o GitHub Pages, que dispensa criar outra conta: o site não terá anúncio e cabe no limite gratuito. A Cloudflare fica como alternativa. O formato de cada balanço foi simplificado: vale o de `testes/modelo.md`, e não o da seção 5. O restante é o estudo original.

Fase de planejamento. Nada foi criado em conta nenhuma. Limites e preços consultados em 24/12/2026; a seção 11 diz como cada um foi verificado e o que ainda falta confirmar.

## 1. Decisão

**Site estático em Astro, dados em arquivos Markdown no GitHub, hospedagem na Cloudflare. Sem banco de dados e sem servidor.**

| Peça | Escolha | Motivo |
|---|---|---|
| Dados | Um arquivo `.md` por clube e ano, versionado no GitHub | São da ordem de 10 mil números (12 clubes × 10 anos × 60 a 70 linhas, mais as SAFs). O Git já dá histórico, revisão antes de publicar e volta atrás. |
| Extração do PDF | Sessão do Claude Code na nuvem, com o PDF anexado | Usa a assinatura que você já tem, lê PDF escaneado e entrega o arquivo pronto para conferência. |
| Publicação | Pull request (PR) no GitHub, com link de prévia | Você confere e aprova com um botão. |
| Site | Astro | Gera HTML pronto, sem JavaScript por padrão, bom para o Google e leve no celular. |
| Gráficos | SVG desenhado durante a geração do site, com `d3-scale` e `d3-shape` | O gráfico já vem na página. JavaScript só entra no comparador e nas dicas ao passar o mouse. |
| Hospedagem | Cloudflare Workers, modo *static assets* | Requisições a arquivos estáticos são gratuitas e ilimitadas. |

**Custo novo: R$ 0/mês. O único gasto opcional é o domínio, R$ 40/ano.**

### Precisa de banco de dados?

**Não.** Um banco resolve gravação frequente, muitos usuários escrevendo ou consultas grandes demais para o navegador. Aqui o dado muda poucas vezes por ano, uma pessoa aprova e tudo cabe em poucos arquivos. Um banco acrescentaria senha, backup, migração e risco de pausa. O gatilho para reconsiderar é o site ganhar login, comentários ou dados enviados por visitantes.

### Alternativas descartadas

**Hospedagem**
- **Cloudflare Pages:** também serviria; perde porque o Workers tem mais recursos, a mesma gratuidade para estáticos e um guia oficial de migração de Pages para Workers.
- **GitHub Pages:** é o plano B. Limite flexível de 100 GB/mês e proibição de usar como hospedagem de negócio online; botão de doação é permitido.
- **Vercel Hobby:** os termos restringem a uso pessoal ou não comercial. Anúncio ou patrocínio levaria ao Pro, US$ 20/mês.
- **Netlify Free:** 300 créditos/mês, 15 por publicação e 20 por GB. Só de tráfego, o teto é 15 GB; estourou, todos os sites da conta ficam fora do ar até o mês virar.

**Dados**
- **Supabase Free:** pausa projetos com pouca atividade em 7 dias, situação provável fora de abril.
- **Cloudflare D1:** 5 milhões de linhas lidas por dia e 5 GB grátis; tecnicamente bom, sem função neste volume.
- **Turso Free:** 100 bancos e 5 GB grátis; mesma conclusão.
- **CSV ou planilha:** boa para exportar, ruim para guardar página, nota e ressalva de cada número. O site pode oferecer o CSV para download.

**Framework**
- **Next.js (exportação estática):** serve, mas leva React para páginas que são quase só leitura.
- **Eleventy:** leve; exigiria montar à parte a validação de dados e os componentes que o Astro já traz.

**Gráficos** (tamanho comprimido medido hoje, com só linhas e barras quando a biblioteca permite)

| Biblioteca | gzip |
|---|---|
| d3-scale + d3-shape | 16 KB |
| uPlot | 23 KB |
| Chart.js | 64 KB |
| Observable Plot | 94 KB |
| ECharts | 188 KB |

## 2. Fluxo: do balanço publicado ao site no ar

```mermaid
flowchart TD
    A["Clube publica o balanço"] --> B["Dono baixa o PDF"]
    B --> C["Dono anexa o PDF numa sessão do Claude Code"]
    C --> D["Claude extrai contas, páginas, notas e opinião do auditor"]
    D --> E["Segunda leitura independente e comparação"]
    E --> F["Arquivo clube/ano com status rascunho"]
    F --> G["Pull request"]
    G --> H{"Validações automáticas"}
    H -- "erro que bloqueia" --> D
    H -- "passou, com ou sem avisos" --> I["Link de prévia e tabela de conferência"]
    I --> J{"Dono confere com o PDF"}
    J -- "pede correção" --> D
    J -- "aprova" --> K["Status vira revisado"]
    K --> L["Merge na versão principal"]
    L --> M["Cloudflare gera e publica o site"]
    M --> N["Site no ar"]
```

Se a geração falhar depois do merge, a versão anterior continua no ar.

## 3. Extração do PDF

| Caminho | Custo | PDF escaneado | Trabalho do dono | Veredito |
|---|---|---|---|---|
| **A. Sessão do Claude Code** | R$ 0 além da assinatura; consome o limite de uso do plano | Sim, lê a imagem da página | Anexar, conferir, aprovar | **Recomendado** |
| **B. GitHub Action com a assinatura** | R$ 0 além da assinatura | Sim | Subir o PDF pelo site do GitHub | Automação possível depois |
| **C. GitHub Action com a API** | Pago por uso, conta abaixo | Sim | Igual ao B | Só se o limite da assinatura incomodar |
| **D. Script (pdfplumber, OCR)** | R$ 0 | Só com OCR, e com erros de dígito | Manter uma regra por clube | Usar apenas como conferência |

- **A:** sessões na nuvem existem nos planos Pro, Max, Ultra e Team, sem cobrança separada pela máquina. O Claude Code recusa anexar inteiro um PDF acima de 100 páginas ou 20 MB; nesse caso ele lê por intervalo de páginas.
- **B:** a ação oficial aceita um token da assinatura (`CLAUDE_CODE_OAUTH_TOKEN`). Vale montar só se anexar o PDF na sessão virar incômodo.
- **D:** cada clube usa um plano de contas próprio e muda o layout entre anos, o que obrigaria a refazer as regras. O script tem um bom uso: em PDF com texto, verificar se o número extraído aparece mesmo na página indicada.

**Sobre subir em Markdown:** funciona se for o modelo da seção 5 preenchido. Converter o balanço inteiro para Markdown antes não ajuda, porque tabelas perdem alinhamento e a referência de página some. O PDF original é a melhor entrada.

### Conta da API (caminho C)

Premissas, todas para o lado caro: 60 páginas; por página, até 3.000 tokens de texto e até 1.568 da imagem; 10.000 tokens de instruções; 20.000 tokens de saída (estimativa minha); duas leituras independentes; dólar a R$ 5,73 (PTAX de 17/12/2026).

Entrada por leitura: 60 × (3.000 + 1.568) + 10.000 = **284.080 tokens**.

| Modelo | Entrada | Saída | Uma leitura | Duas leituras | Duas, em lote (−50%) |
|---|---|---|---|---|---|
| Opus 5.6 (US$ 4 / US$ 20 por milhão) | US$ 1,14 | US$ 0,40 | US$ 1,54 | **US$ 3,07 (R$ 17,59)** | US$ 1,54 |
| Sonnet 5.6 (US$ 2 / US$ 10) | US$ 0,57 | US$ 0,20 | US$ 0,77 | US$ 1,54 (R$ 8,80) | US$ 0,77 |
| Haiku 5.5 acima de 100 mil tokens (US$ 0,50 / US$ 2,50) | US$ 0,14 | US$ 0,05 | US$ 0,19 | US$ 0,38 (R$ 2,20) | US$ 0,19 |

Com 17 documentos por ano (hipótese: 12 clubes mais 5 com SAF e associação separadas), o Opus sairia por cerca de US$ 52/ano. Uma carga histórica de 120 documentos sairia por cerca de US$ 369, ou US$ 184 em lote. Balanços de 100 páginas elevam o Opus para US$ 4,53 por documento.

A API não tem faixa gratuita e a compra mínima é de US$ 5. Assinaturas Max, Ultra e Team incluem crédito mensal de API (US$ 100 no Max); a Pro não inclui.

### Conferência e rastreabilidade

1. Todo valor guarda a página do PDF, contada pelo leitor de PDF (a primeira página do arquivo é 1).
2. O arquivo guarda o link oficial, a data de acesso e o SHA-256 do PDF, uma impressão digital que prova qual versão foi lida.
3. O Claude faz duas leituras separadas. Divergência aparece no PR e o valor fica marcado para conferência.
4. O PR traz uma tabela: conta, valor, ano anterior, página e trecho original.
5. Você confere no mínimo os totais, a dívida, as receitas, o resultado e todo item com aviso.
6. O site publicado só usa arquivos com status `revisado`. Rascunho aparece apenas na prévia, que não é indexada pelo Google, mas abre para quem tiver o link.

## 4. Estrutura do repositório

```text
finfut/
├── CLAUDE.md                      regras permanentes para o Claude
├── .claude/skills/novo-balanco/   roteiro do comando /novo-balanco
├── .github/workflows/validar.yml  roda as validações em cada PR
├── dados/
│   ├── clubes.yml                 nome, sigla, cores, tipo (associação ou SAF), datas
│   ├── plano-de-contas.yml        contas padronizadas e como somam
│   ├── indices.yml                inflação anual, para valores reais
│   └── balancos/
│       ├── sao-paulo/
│       │   ├── 2024.md
│       │   └── 2025.md
│       └── botafogo/2025.md       SAF e associação no mesmo arquivo
├── fontes/sao-paulo/2025.pdf      PDFs originais, fora do site publicado
├── scripts/                       validação e cálculo dos indicadores
├── src/                           páginas, componentes e gráficos
├── docs/                          planejamento e metodologia
├── astro.config.mjs
└── wrangler.jsonc                 configuração da Cloudflare
```

Sobre os PDFs: o envio pelo navegador do GitHub aceita até 25 MiB por arquivo e o limite do Git é 100 MiB. O GitHub recomenda repositórios abaixo de 1 GB. Ao chegar a 500 MB, os PDFs vão para um repositório separado.

## 5. Esquema dos dados

### Regras

- **Unidade:** tudo em milhares de reais, número inteiro, sem ponto. `210000` significa R$ 210 milhões. O campo `unidade_documento` registra como estava no PDF.
- **Sinais:** receita positiva, custo e despesa negativos. Assim os totais são somas simples.
- **Ausente é diferente de zero:** `0` significa que o clube informou zero. `null` exige `situacao`: `nao_divulgado`, `nao_aplicavel` ou `ilegivel`. O site mostra "não divulgado" e nunca desenha isso como zero.
- **Ano anterior:** `anterior` é o valor do ano passado como aparece **neste** documento. Se difere do publicado no ano passado, entra em `reapresentacoes`. O arquivo antigo não é alterado.
- **Série histórica:** o gráfico usa o valor reapresentado mais recente, com marca, e mostra o original na dica.
- **SAF e associação:** cada entidade tem suas demonstrações, seu auditor e seu status. O padrão é mostrar as duas lado a lado. A soma só aparece com `eliminacoes` preenchidas, porque há valores que uma deve à outra.
- **Totais:** entram como publicados. O validador refaz a soma e compara.
- **Indicadores** (dívida líquida, EBITDA, folha sobre receita): calculados no código, com fórmula em `docs/metodologia`, e nunca digitados.

### Exemplo completo

Clube, ano e valores **fictícios**. Arquivo `dados/balancos/clube-exemplo/2099.md`:

```yaml
---
esquema: 1
clube: clube-exemplo
ano: 2099
unidade: BRL_mil
ficticio: true

fontes:
  saf-2099:
    titulo: Demonstrações Financeiras 2099 da SAF
    url: https://exemplo.invalid/saf-2099.pdf
    arquivo: fontes/clube-exemplo/2099-saf.pdf
    sha256: "0000000000000000000000000000000000000000000000000000000000000000"
    publicado_em: 2100-04-28
    acessado_em: 2100-04-29
    unidade_documento: R$ mil
    leitura: texto            # texto | escaneado
  assoc-2099:
    titulo: Demonstrações Financeiras 2099 da associação
    url: https://exemplo.invalid/assoc-2099.pdf
    arquivo: fontes/clube-exemplo/2099-associacao.pdf
    sha256: "1111111111111111111111111111111111111111111111111111111111111111"
    publicado_em: 2100-04-30
    acessado_em: 2100-05-02
    unidade_documento: R$ 1   # convertido para mil na extração
    leitura: escaneado

entidades:
  saf:
    situacao: publicada       # publicada | nao_publicada
    status: revisado          # rascunho | revisado
    revisado_em: 2100-05-03
    fonte: saf-2099
    periodo: { inicio: 2099-01-01, fim: 2099-12-31 }
    auditoria:
      auditor: Auditores Fictícios
      opiniao: sem_ressalva   # sem_ressalva | com_ressalva | adversa | abstencao | nao_auditado
      enfase_continuidade: false
      resumo: Opinião sem modificação.
      pag: 3
    dre:
      receitas:
        transmissao:            { valor: 210000, anterior: 198000, pag: 9 }
        patrocinio_publicidade: { valor: 95000, anterior: 80000, pag: 9 }
        bilheteria:             { valor: 42000, anterior: 39000, pag: 9 }
        socio_torcedor:         { valor: 38000, anterior: 35000, pag: 9 }
        premiacoes:             { valor: 25000, anterior: 31000, pag: 9 }
        transferencias_atletas: { valor: 120000, anterior: 60000, pag: 27, nota: "Nota 18" }
        licenciamento:          { valor: 12000, anterior: 10000, pag: 9 }
        outras_receitas:        { valor: 8000, anterior: 7000, pag: 9 }
        deducoes:               { valor: -20000, anterior: -18000, pag: 9 }
      receita_liquida:          { valor: 530000, anterior: 442000, pag: 9 }
      custos:
        pessoal:                { valor: -190000, anterior: -175000, pag: 28 }
        direito_imagem:         { valor: -45000, anterior: -40000, pag: 28 }
        amortizacao_atletas:    { valor: -70000, anterior: -62000, pag: 20 }
        custo_transferencias:   { valor: -30000, anterior: -15000, pag: 28 }
        jogos_e_operacao:       { valor: -40000, anterior: -36000, pag: 28 }
        administrativas:        { valor: -35000, anterior: -33000, pag: 28 }
        depreciacao:            { valor: -10000, anterior: -9000, pag: 19 }
        contingencias:          { valor: -15000, anterior: -12000, pag: 25 }
        outras_despesas:        { valor: null, situacao: nao_aplicavel }
      total_custos:             { valor: -435000, anterior: -382000, pag: 9 }
      resultado_operacional:    { valor: 95000, anterior: 60000, pag: 9 }
      abaixo_do_operacional:
        receitas_financeiras:   { valor: 6000, anterior: 5000, pag: 29 }
        despesas_financeiras:   { valor: -71000, anterior: -68000, pag: 29 }
        equivalencia_patrimonial: { valor: null, situacao: nao_aplicavel }
        tributos_sobre_lucro:   { valor: 0, anterior: 0, pag: 9 }
      resultado_liquido:        { valor: 30000, anterior: -3000, pag: 9 }
    balanco:
      ativo_circulante:
        caixa_equivalentes:     { valor: 35000, anterior: 20000, pag: 7 }
        aplicacoes_financeiras: { valor: 10000, anterior: 0, pag: 7 }
        receber_transferencias: { valor: 60000, anterior: 30000, pag: 17 }
        contas_receber:         { valor: 45000, anterior: 40000, pag: 16 }
        partes_relacionadas:    { valor: 0, anterior: 0, pag: 26 }
        outros:                 { valor: 10000, anterior: 12000, pag: 7 }
      total_ativo_circulante:   { valor: 160000, anterior: 102000, pag: 7 }
      ativo_nao_circulante:
        receber_transferencias: { valor: 40000, anterior: 25000, pag: 17 }
        depositos_judiciais:    { valor: 8000, anterior: 9000, pag: 25 }
        investimentos:          { valor: null, situacao: nao_aplicavel }
        imobilizado:            { valor: 62000, anterior: 60000, pag: 19 }
        intangivel_atletas:     { valor: 230000, anterior: 210000, pag: 20 }
        outros:                 { valor: 20000, anterior: 18000, pag: 7 }
      total_ativo_nao_circulante: { valor: 360000, anterior: 322000, pag: 7 }
      total_ativo:              { valor: 520000, anterior: 424000, pag: 7 }
      passivo_circulante:
        emprestimos:            { valor: 50000, anterior: 45000, pag: 21 }
        fornecedores:           { valor: 30000, anterior: 28000, pag: 8 }
        pagar_transferencias:   { valor: 70000, anterior: 62000, pag: 22 }
        salarios_encargos:      { valor: 25000, anterior: 24000, pag: 8 }
        direito_imagem:         { valor: 18000, anterior: 15000, pag: 8 }
        tributos_parcelados:    { valor: 9000, anterior: 8000, pag: 23 }
        credores_rce:           { valor: null, situacao: nao_aplicavel }
        partes_relacionadas:    { valor: 4000, anterior: 4000, pag: 26 }
        receitas_diferidas:     { valor: 24000, anterior: 20000, pag: 24 }
        outros:                 { valor: 10000, anterior: 9000, pag: 8 }
      total_passivo_circulante: { valor: 240000, anterior: 215000, pag: 8 }
      passivo_nao_circulante:
        emprestimos:            { valor: 90000, anterior: 85000, pag: 21 }
        pagar_transferencias:   { valor: 40000, anterior: 38000, pag: 22 }
        tributos_parcelados:    { valor: 45000, anterior: 48000, pag: 23 }
        credores_rce:           { valor: null, situacao: nao_aplicavel }
        contingencias:          { valor: 25000, anterior: 22000, pag: 25 }
        outros:                 { valor: 10000, anterior: 6000, pag: 8 }
      total_passivo_nao_circulante: { valor: 210000, anterior: 199000, pag: 8 }
      patrimonio_liquido:
        capital_social:         { valor: 200000, anterior: 170000, pag: 8 }
        resultados_acumulados:  { valor: -130000, anterior: -160000, pag: 8 }
      total_patrimonio_liquido: { valor: 70000, anterior: 10000, pag: 8 }
      total_passivo_e_pl:       { valor: 520000, anterior: 424000, pag: 8 }
    fluxo_caixa:
      operacional:              { valor: 40000, anterior: 22000, pag: 11 }
      investimento:             { valor: -60000, anterior: -50000, pag: 11 }
      financiamento:            { valor: 35000, anterior: 30000, pag: 11 }
      variacao_caixa:           { valor: 15000, anterior: 2000, pag: 11 }

  associacao:
    situacao: publicada
    status: revisado
    revisado_em: 2100-05-03
    fonte: assoc-2099
    periodo: { inicio: 2099-01-01, fim: 2099-12-31 }
    auditoria:
      auditor: Outra Auditoria Fictícia
      opiniao: com_ressalva
      enfase_continuidade: true
      resumo: Ressalva por falta de confirmação de saldos de parcelamentos tributários.
      pag: 2
    dre:
      receitas:
        social:                 { valor: 30000, anterior: 28000, pag: 6 }
        esportes_olimpicos:     { valor: 5000, anterior: 5000, pag: 6 }
        licenciamento:          { valor: 1000, anterior: 1000, pag: 18, nota: "Royalties pagos pela SAF" }
        outras_receitas:        { valor: 4000, anterior: 3000, pag: 6 }
        deducoes:               { valor: 0, anterior: 0, pag: 6 }
      receita_liquida:          { valor: 40000, anterior: 37000, pag: 6 }
      custos:
        pessoal:                { valor: -18000, anterior: -17000, pag: 6 }
        administrativas:        { valor: -12000, anterior: -11000, pag: 6 }
        depreciacao:            { valor: -3000, anterior: -3000, pag: 6 }
        contingencias:          { valor: null, situacao: nao_divulgado }
        outras_despesas:        { valor: -2000, anterior: -2000, pag: 6 }
      total_custos:             { valor: -35000, anterior: -33000, pag: 6 }
      resultado_operacional:    { valor: 5000, anterior: 4000, pag: 6 }
      abaixo_do_operacional:
        receitas_financeiras:   { valor: 500, anterior: 400, pag: 6 }
        despesas_financeiras:   { valor: -12500, anterior: -11400, pag: 6 }
        equivalencia_patrimonial: { valor: 3000, anterior: -300, pag: 14 }
        tributos_sobre_lucro:   { valor: 0, anterior: 0, pag: 6 }
      resultado_liquido:        { valor: -4000, anterior: -7300, pag: 6 }
    balanco:
      ativo_circulante:
        caixa_equivalentes:     { valor: 3000, anterior: 2500, pag: 4 }
        contas_receber:         { valor: 4000, anterior: 3500, pag: 4 }
        partes_relacionadas:    { valor: 4000, anterior: 4000, pag: 18 }
        outros:                 { valor: 1000, anterior: 1000, pag: 4 }
      total_ativo_circulante:   { valor: 12000, anterior: 11000, pag: 4 }
      ativo_nao_circulante:
        depositos_judiciais:    { valor: 6000, anterior: 6000, pag: 4 }
        investimentos:          { valor: 7000, anterior: 1000, pag: 14, nota: "10% da SAF" }
        imobilizado:            { valor: 150000, anterior: 153000, pag: 4 }
      total_ativo_nao_circulante: { valor: 163000, anterior: 160000, pag: 4 }
      total_ativo:              { valor: 175000, anterior: 171000, pag: 4 }
      passivo_circulante:
        emprestimos:            { valor: 8000, anterior: 8000, pag: 5 }
        fornecedores:           { valor: 5000, anterior: 4500, pag: 5 }
        salarios_encargos:      { valor: 3000, anterior: 3000, pag: 5 }
        tributos_parcelados:    { valor: 10000, anterior: 9500, pag: 5 }
        outros:                 { valor: 2000, anterior: 2000, pag: 5 }
      total_passivo_circulante: { valor: 28000, anterior: 27000, pag: 5 }
      passivo_nao_circulante:
        emprestimos:            { valor: 22000, anterior: 20000, pag: 5 }
        tributos_parcelados:    { valor: 85000, anterior: 80000, pag: 5 }
        credores_rce:           { valor: 30000, anterior: 30000, pag: 16 }
        contingencias:          { valor: 20000, anterior: 20000, pag: 17 }
      total_passivo_nao_circulante: { valor: 157000, anterior: 150000, pag: 5 }
      patrimonio_liquido:
        capital_social:         { valor: null, situacao: nao_aplicavel }
        resultados_acumulados:  { valor: -10000, anterior: -6000, pag: 5 }
      total_patrimonio_liquido: { valor: -10000, anterior: -6000, pag: 5 }
      total_passivo_e_pl:       { valor: 175000, anterior: 171000, pag: 5 }
    fluxo_caixa:
      operacional:              { valor: 2000, anterior: 1000, pag: 8 }
      investimento:             { valor: -3000, anterior: -500, pag: 8 }
      financiamento:            { valor: 1500, anterior: -300, pag: 8 }
      variacao_caixa:           { valor: 500, anterior: 200, pag: 8 }

reapresentacoes:
  - entidade: saf
    conta: dre.custos.jogos_e_operacao
    publicado_em_2098: -38000
    reapresentado: -36000
    motivo: Reclassificação para contingências; o total não mudou.
    pag: 13
  - entidade: saf
    conta: dre.custos.contingencias
    publicado_em_2098: -10000
    reapresentado: -12000
    motivo: Contrapartida da linha acima.
    pag: 13

# ajuste é somado à conta da entidade para chegar à visão combinada
eliminacoes:
  - { entidade: saf, conta: dre.custos.administrativas, ajuste: 1000, motivo: Royalties à associação, pag: 26 }
  - { entidade: associacao, conta: dre.receitas.licenciamento, ajuste: -1000, motivo: Royalties da SAF, pag: 18 }
  - { entidade: associacao, conta: dre.abaixo_do_operacional.equivalencia_patrimonial, ajuste: -3000, motivo: Participação no lucro da SAF, pag: 14 }
  - { entidade: associacao, conta: balanco.ativo_circulante.partes_relacionadas, ajuste: -4000, motivo: Valor a receber da SAF, pag: 18 }
  - { entidade: saf, conta: balanco.passivo_circulante.partes_relacionadas, ajuste: -4000, motivo: Valor a pagar à associação, pag: 26 }
  - { entidade: associacao, conta: balanco.ativo_nao_circulante.investimentos, ajuste: -7000, motivo: Participação na SAF, pag: 14 }
  - { entidade: saf, conta: balanco.patrimonio_liquido.resultados_acumulados, ajuste: -7000, motivo: Contrapartida da participação, pag: 14 }

excecoes: []      # regra bloqueante dispensada, com justificativa e página
correcoes: []     # mudanças feitas depois da publicação, com data e motivo
---

## Leitura do ano

Texto livre em Markdown com a sua análise. Aparece na página do clube.

## Observações da extração

- O PDF da associação é escaneado; os valores foram conferidos a olho.
- A associação não separou contingências na DRE; o campo ficou como não divulgado.
```

O exemplo foi testado com um validador descartável, fora do projeto: passou em todas as somas, nas eliminações (ativo combinado de 684.000 igual a passivo mais PL) e nas regras de campo ausente. Erros plantados de propósito foram detectados.

Clube sem SAF usa só o bloco `associacao`, sem `eliminacoes`. Se uma das entidades ainda não publicou, ela fica com `situacao: nao_publicada`, e o site avisa que o retrato está incompleto.

## 6. Validações automáticas

Tolerância de arredondamento nas somas: 1 (R$ mil) por parcela, com mínimo de 2.

### Bloqueiam a publicação

| Regra | Observação |
|---|---|
| Campos obrigatórios, nomes de conta e pasta/ano coerentes | Conta fora do `plano-de-contas.yml` é erro |
| Número inteiro, sem ponto nem vírgula | O texto bruto é checado: `1.000` seria lido como 1 |
| `null` sem `situacao`, ou valor sem página | |
| Ativo = passivo + patrimônio líquido | Por entidade, ano atual e anterior |
| Soma das partes = total | Receitas, custos, resultado, ativo, passivo, PL e fluxo de caixa |
| Página maior que o número de páginas do PDF | |
| Eliminações que não se compensam | Ativo contra passivo e PL; receita contra despesa entre as entidades |
| `revisado` sem data, link oficial, SHA-256 ou opinião do auditor | |
| `anterior` diferente do arquivo do ano passado sem registro em `reapresentacoes` | |
| Número já publicado alterado sem registro em `correcoes` | |

Balanços reais às vezes têm soma errada. Nesse caso, a regra de soma pode ser dispensada em `excecoes`, com justificativa e página, e o site exibe a observação.

### Apenas avisam

| Regra | Gatilho inicial |
|---|---|
| Variação anual anormal | Mais de 50% e mais de R$ 10 milhões |
| Possível erro de escala | Receita total 5 vezes maior ou menor que no ano anterior |
| Sinal incomum | Custo positivo ou receita negativa, fora deduções |
| Caixa do balanço não bate com o fluxo de caixa | Pode haver aplicação ou conta vinculada |
| Variação do PL diferente do resultado | Pode haver aporte ou ajuste direto no PL |
| Número não encontrado no texto da página indicada | Só em PDF com texto; escaneado pede conferência a olho |
| Duas leituras divergentes | O valor aparece no topo da tabela de conferência |
| Soma fecha com resíduo e há campo `nao_divulgado` | Mostra o tamanho do resíduo |
| Opinião com ressalva, adversa, abstenção ou ênfase de continuidade | Também vira selo no site |
| Exercício com menos de 12 meses | Comum no ano de criação da SAF; o site não anualiza |
| SAF ou associação ainda não publicada | |

## 7. Passo a passo para subir um balanço

**Preparação, uma vez só** (o Claude guia): conta no GitHub com o repositório, conta na Cloudflare ligada a ele, GitHub conectado ao Claude Code e, se quiser, o domínio.

**A cada balanço:**

1. Baixe o PDF no site do clube e copie o link.
2. Abra uma sessão do Claude Code no repositório, pelo navegador ou celular.
3. Anexe o PDF e escreva: `/novo-balanco São Paulo 2025` e cole o link. Se o clube tem SAF, diga de qual entidade é.
4. Espere o resumo: o que foi extraído, avisos e campos não divulgados.
5. Abra a prévia e compare os números principais com as páginas indicadas do PDF.
6. Achou erro? Escreva na mesma sessão, por exemplo: "bilheteria está na página 31 e é 42.300".
7. Está certo? Escreva: "revisado, pode marcar". Depois clique em **Merge** no PR.
8. Confira a página do clube no site depois que a Cloudflare terminar a geração.

**Para corrigir algo já publicado**, abra uma sessão, aponte o erro e aprove o novo PR. A correção fica registrada. Para desfazer, peça para reverter o PR.

O prazo legal de publicação é o último dia útil de abril. Reportagens de 2026 citam ainda a fiscalização da Anresf, ligada à CBF. Convém reservar o começo de maio para a rodada principal.

## 8. Custos

| Item | Mensal | Anual | Observação |
|---|---|---|---|
| Hospedagem Cloudflare | R$ 0 | R$ 0 | Estáticos ilimitados; até 20.000 arquivos de 25 MiB; 3.000 minutos de geração/mês |
| GitHub, repositório público | R$ 0 | R$ 0 | Validações gratuitas em repositório público |
| Banco de dados | R$ 0 | R$ 0 | Não existe |
| Extração | R$ 0 adicional | R$ 0 adicional | Usa a assinatura atual do Claude |
| Endereço `workers.dev` | R$ 0 | R$ 0 | Alternativa ao domínio próprio |
| Domínio `.com.br` (opcional) | ~R$ 3,33 | R$ 40 | R$ 76 por 2 anos; R$ 364 por 10 anos |
| **Total sem domínio** | **R$ 0** | **R$ 0** | |
| **Total com domínio** | **~R$ 3,33** | **R$ 40** | |
| Opcional: API do Claude no lugar da assinatura | n/a | ~US$ 52 (R$ 299) | 17 documentos, Opus 5.6, duas leituras |

Para usar `seusite.com.br` na Cloudflare, os servidores DNS do domínio são trocados no Registro.br, sem custo.

### Se o tráfego crescer

- **Visitas:** o custo continua zero, porque arquivos estáticos são gratuitos e ilimitados. O teto de 100 mil requisições por dia do plano gratuito vale para código em execução, que este desenho não usa.
- **O que faria o custo aparecer:** login, busca no servidor ou API própria. O plano pago do Workers começa em US$ 5/mês.
- **PDFs:** o site aponta para o documento no site do clube. Hospedar os PDFs traria arquivos pesados e o limite de 25 MiB.
- **Saída fácil:** o resultado é uma pasta de HTML. Se a Cloudflare mudar as regras, a mesma pasta vai para o GitHub Pages, respeitados os limites dele.

## 9. Riscos

| Risco | Como o desenho reduz |
|---|---|
| Número extraído errado | Duas leituras, somas automáticas, página da fonte e aprovação humana |
| Comparação injusta entre clubes | Plano de contas único, nota por clube e marca em "não divulgado" |
| Dívida de clube com SAF aparecer pela metade | Duas entidades visíveis e aviso quando falta uma |
| Clube tirar o PDF do ar | Cópia em `fontes/` e SHA-256 |
| Contestação de um clube ou torcedor | Fonte e página em cada número, canal de correção e histórico público |
| Uso de escudos, que são marcas dos clubes | Começar com cores e siglas |
| Limite da assinatura estourar em abril e maio | Distribuir os balanços; caminho C como reserva |
| Plano gratuito mudar | Dados no Git e site portátil |

## 10. Decisões suas

1. **Repositório público ou privado?** Recomendo público: validações gratuitas, proteção da versão principal disponível no plano grátis e transparência. Em troca, rascunhos e PDFs ficam visíveis. No privado gratuito, o GitHub não oferece a proteção de branch.
2. **Vai ter anúncio, patrocínio ou assinatura?** A Cloudflare atende os três cenários segundo relatos da comunidade, mas o contrato deve ser lido antes. Vercel Hobby ficaria fora.
3. **Domínio próprio já ou depois?** Dá para lançar em `workers.dev` e comprar quando o nome estiver certo.
4. **Quanto histórico no lançamento?** Recomendo 5 anos. Cada balanço traz o ano anterior, então ler ano sim, ano não reduz o trabalho quase à metade, com perda dos valores originais dos anos pulados.
5. **Como apresentar os clubes com SAF?** Recomendo lado a lado, com soma só quando houver eliminações.
6. **Definição de dívida líquida e de receita recorrente.** É a escolha editorial mais importante. Recomendo mostrar receita com e sem venda de atletas e publicar a fórmula da dívida.
7. **Quem confere?** Sozinho funciona. Uma segunda pessoa olhando totais e dívida reduz bastante o risco.

## 11. Fontes e grau de verificação

**Lidas na fonte oficial** (página ou arquivo-fonte da documentação), em 24/12/2026:
- Cloudflare: [cobrança de static assets](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/), [limites do Workers](https://developers.cloudflare.com/workers/platform/limits/), [limites de geração](https://developers.cloudflare.com/workers/ci-cd/builds/limits-and-pricing/), [preços](https://developers.cloudflare.com/workers/platform/pricing/), [prévias](https://developers.cloudflare.com/workers/previews/), [domínios](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/), [limites do Pages](https://developers.cloudflare.com/pages/platform/limits/), [migração de Pages](https://developers.cloudflare.com/workers/static-assets/migration-guides/migrate-from-pages/)
- GitHub: [limites do Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits), [termos do Pages](https://docs.github.com/en/site-policy/github-terms/github-terms-for-additional-products-and-features), [arquivos grandes](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github), [cobrança do Actions](https://docs.github.com/en/billing/concepts/product-billing/github-actions), [uso incluído](https://docs.github.com/en/billing/reference/product-usage-included)
- Supabase: [pausa de projetos](https://supabase.com/docs/guides/platform/free-project-pausing)
- Claude: [preços da API](https://platform.claude.com/docs/en/about-claude/pricing), [PDFs](https://platform.claude.com/docs/en/build-with-claude/pdf-support), [créditos para assinantes](https://platform.claude.com/docs/en/about-claude/api-credits-for-subscribers), [sessões na nuvem](https://code.claude.com/docs/en/claude-code-on-the-web), [GitHub Actions](https://code.claude.com/docs/en/github-actions), [limites de PDF no Claude Code](https://code.claude.com/docs/en/errors)
- Versões no registro npm: Astro 7.5.3, Next 16.5.3, Eleventy 3.2.0

**Vistas por trechos em busca restrita ao site oficial.** O acesso direto estava bloqueado neste ambiente:
- Registro.br: [valores](https://registro.br/dominio/) e [comunicado do NIC.br de 14/10/2026](https://nic.br/noticia/releases/br-atinge-marca-de-6-milhoes-de-dominios-e-se-consolida-entre-os-principais-do-mundo/), que informa R$ 40/ano sem reajuste desde 2017
- Vercel: [termos](https://vercel.com/legal/terms) e [preços](https://vercel.com/pricing)
- Netlify: [créditos](https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/how-credits-work/)
- Turso: [preços](https://turso.tech/pricing) · Cloudflare D1: [preços](https://developers.cloudflare.com/d1/platform/pricing/)
- Astro: [por que Astro](https://docs.astro.build/en/concepts/why-astro/) e [coleções de conteúdo](https://docs.astro.build/en/guides/content-collections/)

**Fontes secundárias:**
- Prazo de abril e Anresf: [DOL](https://dol.com.br/esporte/remo/941450/remo-nao-publica-balanco-de-2025-e-pode-ser-punido) e [Máquina do Esporte](https://maquinadoesporte.com.br/futebol/cbf-apresenta-regras-do-fair-play-financeiro-valido-para-series-a-b-e-c/)
- Câmbio: [PTAX de 17/12/2026](https://boca.com.br/economia/dolar/cotacao-dolar-hoje-ptax-dezembro-2026)

**A confirmar antes de implementar:**
- Texto atual do contrato gratuito da Cloudflare sobre uso comercial e anúncios. Só encontrei [relatos da comunidade](https://community.cloudflare.com/t/free-plan-terms-in-2026-static-brochure-site-for-a-small-business-on-pages/973141) de que não há proibição.
- Quais dos 12 clubes têm SAF e associação publicando em separado, e quais PDFs são escaneados. Nenhum balanço real foi aberto nesta etapa.
- Seu plano do Claude, que define o limite de uso e se há crédito de API incluído.
