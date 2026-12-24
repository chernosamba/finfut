// Regras de conferência de um balanço. Devolve { erros, avisos }: erro impede a publicação, aviso não.
export const CLUBES = ['atletico-mg', 'botafogo', 'corinthians', 'cruzeiro', 'flamengo', 'fluminense', 'gremio', 'internacional', 'palmeiras', 'santos', 'sao-paulo', 'vasco'];
const TIPOS = ['recorrente', 'venda_atletas', 'nao_recorrente'];
const GRUPOS = ['futebol', 'outros', 'financeiro'];
const OPINIOES = ['sem_ressalva', 'com_ressalva', 'adversa', 'abstencao'];
const soma = (l, c = 'valor') => l.reduce((t, x) => t + (x[c] ?? 0), 0);

export function conferir(b, { pasta, arquivo } = {}) {
  const erros = [], avisos = [], e = (m) => erros.push(m), a = (m) => avisos.push(m);
  if (!b || typeof b !== 'object') return { erros: ['O arquivo não tem o cabeçalho de dados entre as linhas ---'], avisos };
  if (!CLUBES.includes(b.clube)) e(`clube "${b.clube}" não existe. Use um destes: ${CLUBES.join(', ')}`);
  if (!Number.isInteger(b.ano)) e('ano precisa ser um número, por exemplo 2026');
  if (pasta && pasta !== b.clube) e(`o arquivo está na pasta ${pasta}, mas o clube é ${b.clube}`);
  if (arquivo && arquivo !== `${b.ano}.md`) e(`o arquivo se chama ${arquivo}, mas o ano é ${b.ano}`);
  if (!['associacao', 'saf'].includes(b.entidade)) e('entidade precisa ser associacao ou saf');
  if (!['rascunho', 'revisado'].includes(b.status)) e('status precisa ser rascunho ou revisado');
  if (!/^https?:\/\//.test(b.fonte?.url ?? '')) e('fonte.url precisa ter o link do balanço');
  if (!OPINIOES.includes(b.auditoria?.opiniao)) e(`auditoria.opiniao precisa ser uma destas: ${OPINIOES.join(', ')}`);

  const paginas = b.fonte?.paginas;
  const numero = (nome, x, vazio = false) => {
    if (!x) return e(`falta ${nome}`), false;
    if (x.valor === null && x.situacao) return vazio || e(`${nome} é um total e precisa de valor`), false;
    if (!Number.isInteger(x.valor)) return e(`${nome}: valor precisa ser inteiro, em milhares de reais e sem ponto (veio "${x.valor}"). Se o clube não divulgou, use valor: null e situacao: nao_divulgado`), false;
    if (x.anterior !== undefined && !Number.isInteger(x.anterior)) e(`${nome}: anterior precisa ser inteiro, em milhares de reais`);
    if (!Number.isInteger(x.pag)) e(`${nome}: falta a página do PDF (pag)`);
    else if (paginas && (x.pag < 1 || x.pag > paginas)) e(`${nome}: página ${x.pag} não existe, o PDF tem ${paginas}`);
    return true;
  };
  const fecha = (nome, calculado, publicado, parcelas) => {
    const dif = calculado - publicado;
    if (Math.abs(dif) > Math.max(2, parcelas)) e(`${nome} não fecha: a soma dá ${calculado} e o total publicado é ${publicado} (diferença de ${dif})`);
  };
  const lista = (nome, l, campo, opcoes) => {
    if (!Array.isArray(l) || !l.length) return e(`falta a lista de ${nome}`), false;
    let ok = true;
    for (const x of l) {
      if (!x.nome) e(`${nome}: há um item sem nome`);
      if (opcoes && !opcoes.includes(x[campo])) e(`${nome}, ${x.nome}: ${campo} precisa ser um destes: ${opcoes.join(', ')}`);
      if (!numero(`${nome}, ${x.nome}`, x, true) && x.valor !== null) ok = false;
    }
    return ok;
  };

  const rec = lista('receitas', b.receitas, 'tipo', TIPOS), desp = lista('despesas', b.despesas, 'grupo', GRUPOS);
  const tr = numero('total_receitas', b.total_receitas), td = numero('total_despesas', b.total_despesas), res = numero('resultado', b.resultado);
  const ded = b.deducoes ? numero('deducoes', b.deducoes) && b.deducoes.valor : 0;
  if (rec && tr) fecha('A soma das receitas', soma(b.receitas), b.total_receitas.valor, b.receitas.length);
  if (desp && td) fecha('A soma das despesas', soma(b.despesas), b.total_despesas.valor, b.despesas.length);
  if (tr && td && res) fecha('Receitas menos despesas', b.total_receitas.valor + (ded || 0) + b.total_despesas.valor, b.resultado.valor, 3);
  for (const x of b.despesas ?? []) if (x.valor > 0) a(`despesas, ${x.nome}: valor positivo. Despesa costuma ser negativa`);
  for (const x of b.receitas ?? []) if (x.valor < 0) a(`receitas, ${x.nome}: valor negativo`);

  const P = b.balanco ?? {}, contas = ['ativo_circulante', 'ativo_nao_circulante', 'passivo_circulante', 'passivo_nao_circulante', 'patrimonio_liquido', 'receitas_a_apropriar', 'adiantamentos_de_contratos', 'caixa_e_aplicacoes'];
  if (contas.map((c) => numero(`balanco.${c}`, P[c])).every(Boolean)) {
    for (const [c, quando] of [['valor', 'no ano'], ['anterior', 'no ano anterior']]) {
      if (contas.slice(0, 5).some((k) => P[k][c] === undefined)) continue;
      fecha(`Ativo = passivo + patrimônio líquido, ${quando}`, P.passivo_circulante[c] + P.passivo_nao_circulante[c] + P.patrimonio_liquido[c], P.ativo_circulante[c] + P.ativo_nao_circulante[c], 5);
    }
  }
  if (b.credores && lista('credores', b.credores)) for (const c of b.credores) if (!(c.vence >= 0 && c.vence <= c.valor)) e(`credores, ${c.nome}: vence precisa ficar entre 0 e ${c.valor}`);

  if (tr && b.total_receitas.valor < 20000) a(`receita total de R$ ${b.total_receitas.valor} mil parece baixa. Confira se os valores estão em milhares`);
  if (tr && b.total_receitas.valor > 9e6) a('receita total acima de R$ 9 bilhões. Confira se os valores estão em milhares');
  const vigiar = [['receitas', b.receitas], ['despesas', b.despesas]].flatMap(([n, l]) => (l ?? []).map((x) => [`${n}, ${x.nome}`, x]));
  for (const [n, x] of vigiar) if (x.anterior && Math.abs(x.valor - x.anterior) > 10000 && Math.abs(x.valor / x.anterior - 1) > 0.5) a(`${n}: mudou de ${x.anterior} para ${x.valor}. Confira na página ${x.pag}`);
  if (b.auditoria?.opiniao && b.auditoria.opiniao !== 'sem_ressalva') a(`auditoria: ${b.auditoria.opiniao.replace('_', ' ')}`);
  if (b.status === 'rascunho') a('ainda é rascunho: falta alguém conferir com o PDF');
  return { erros, avisos };
}
