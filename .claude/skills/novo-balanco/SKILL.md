---
name: novo-balanco
description: Lê o balanço em PDF de um clube e cria o arquivo de dados do FinFut. Use quando o dono anexar um balanço ou pedir "novo balanço <clube> <ano>".
---

# Novo balanço

Entrada: clube, ano, PDF anexado e link oficial. Se faltar o link, peça. Clube com SAF: confirme se o documento é da SAF ou da associação. Use o da SAF nas comparações, porque é onde fica o futebol.

1. Leia o parecer do auditor, o balanço patrimonial, a demonstração de resultado e as notas de receita, despesa, dívida e eventos subsequentes. PDF escaneado: leia as páginas como imagem.
2. Copie `testes/modelo.md` para `dados/balancos/<clube>/<ano>.md` e preencha. Use `dados/balancos/sao-paulo/2025.md` como exemplo completo. `pag` é a página contada pelo leitor de PDF.
3. Classifique as receitas: `venda_atletas`, `recorrente` ou `nao_recorrente` (desconto de impostos, reversão de provisão, luvas, venda de direitos futuros). Marque com `destaque: true` o item único que muda a leitura do resultado.
   Muitas SAFs lançam a venda de atletas fora da receita operacional, em "outras receitas". Some à receita e explique num comentário. Mecanismo de solidariedade entra como `venda_atletas`.
4. Releia o PDF do zero e compare valor por valor. Divergiu? Volte à página e resolva.
5. Rode `npm run validar`. Se um total não fechar, procure o erro na leitura. Se o próprio clube publicou uma soma errada, pare e conte ao dono.
6. Compare `anterior` com o balanço do ano passado, se existir. Valor reapresentado pelo clube deve ser citado no resumo.
7. Escreva no corpo do arquivo duas ou três frases sobre o que explica o ano. Se tiver um título melhor que o automático, coloque em `dados/historias.yml`.
8. Rode `npm test` e `npm run build`, olhe a página do clube em computador e celular e abra um pull request com esta tabela: conta, valor, ano anterior, página. Coloque no topo o que o auditor ressalvou e o que ficou sem divulgar.
9. Peça ao dono para conferir receita total, resultado, passivos e venda de atletas. Só troque `status` para `revisado` depois da resposta dele.
