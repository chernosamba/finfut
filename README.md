# FinFut

As contas dos 12 grandes clubes do Brasil, ano a ano. Site estático em Astro, sem banco de dados e sem custo de servidor.

## Subir um balanço novo

1. Baixe o PDF no site do clube e copie o link.
2. Abra uma sessão do Claude Code neste repositório e anexe o PDF.
3. Escreva `/novo-balanco São Paulo 2026` e cole o link.
4. Compare os números do resumo com as páginas indicadas do PDF.
5. Está certo? Peça para marcar como revisado e aprove o pull request. O site se atualiza sozinho em poucos minutos.

Se um total não fechar, a publicação é barrada e o site continua como estava.

## Onde fica cada coisa

| Arquivo | O que é |
|---|---|
| `dados/balancos/<clube>/<ano>.md` | Um balanço lido, com a página do PDF de cada valor |
| `dados/historias.yml` | Título e gráfico de abertura de cada temporada (opcional: sem isso o site escreve sozinho) |
| `dados/levantamento.csv` | Série de 2018 a 2025 dos 12 clubes, da Sports Value |
| `dados/fontes-de-receita.csv` | Receita por fonte em 2024 e 2025, da Sports Value |
| `dados/brasileirao.csv` | Posição em receita e no Brasileirão, da EY |
| `dados/correcoes.yml` | Correções que aparecem em "Como fazemos" |
| `testes/modelo.md` | Modelo de balanço para copiar |
| `docs/` | Pesquisa de referências e arquitetura |

## Rodar no computador

```bash
npm install
```

```bash
npm run dev
```

`npm run validar` confere os dados e `npm test` testa as regras de conferência.
