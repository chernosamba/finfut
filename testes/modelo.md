---
# Valores fictícios. Serve de modelo e de teste.
clube: palmeiras
ano: 2026
entidade: associacao
status: rascunho
fonte: { titulo: Balanço fictício, url: https://exemplo.invalid/balanco.pdf, paginas: 60 }
auditoria: { opiniao: sem_ressalva, pag: 3 }
receitas:
  - { nome: TV e premiações, tipo: recorrente, valor: 560000, anterior: 527000, pag: 9 }
  - { nome: Patrocínio, tipo: recorrente, valor: 280000, anterior: 249000, pag: 9 }
  - { nome: Estádio, tipo: recorrente, valor: 120000, anterior: 95000, pag: 9 }
  - { nome: Sócio-torcedor, tipo: recorrente, valor: 80000, anterior: 74000, pag: 9 }
  - { nome: Venda de atletas, tipo: venda_atletas, valor: 310000, anterior: 602000, pag: 9 }
total_receitas: { valor: 1350000, pag: 9 }
deducoes: { valor: -30000, pag: 9 }
despesas:
  - { nome: Salários do futebol, grupo: futebol, valor: -640000, anterior: -591000, pag: 10 }
  - { nome: Direitos de imagem, grupo: futebol, valor: -130000, anterior: -120000, pag: 10 }
  - { nome: Amortização de atletas, grupo: futebol, valor: -290000, anterior: -240000, pag: 10 }
  - { nome: Jogos, grupo: futebol, valor: -70000, anterior: -65000, pag: 10 }
  - { nome: Clube e administração, grupo: outros, valor: -190000, anterior: -192000, pag: 10 }
  - { nome: Juros, grupo: financeiro, valor: -80000, anterior: -60000, pag: 10 }
total_despesas: { valor: -1400000, pag: 10 }
resultado: { valor: -80000, anterior: 292000, pag: 10 }
balanco:
  ativo_circulante: { valor: 600000, pag: 7 }
  ativo_nao_circulante: { valor: 1500000, pag: 7 }
  passivo_circulante: { valor: 800000, pag: 7 }
  passivo_nao_circulante: { valor: 811000, pag: 7 }
  patrimonio_liquido: { valor: 489000, pag: 7 }
  receitas_a_apropriar: { valor: 300000, pag: 7 }
  adiantamentos_de_contratos: { valor: 60000, pag: 7 }
  caixa_e_aplicacoes: { valor: 90000, pag: 7 }
credores:
  - { nome: Clubes, valor: 400000, vence: 250000, pag: 12 }
  - { nome: Impostos, valor: 200000, vence: 40000, pag: 12 }
  - { nome: Salários, valor: 90000, vence: 90000, pag: 12 }
---

Texto de exemplo.
