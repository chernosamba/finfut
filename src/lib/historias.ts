import { CLUBES, type Clube, type Id } from './clubes';
import { balanco, dividaAnresf, fontes, HISTORIAS, RESULTADOS, TEMPORADAS, comDados, temporada, BALANCOS, type Temporada } from './dados';
import { extenso, maiuscula, nf, reais } from './numeros';
import * as G from './graficos';

export interface Secao { tipo: string; titulo: string; texto?: string; nota?: string; desenho?: G.Desenho; largo?: boolean; fundo: 'branco' | 'cinza' | 'campo' | 'tinta'; paginas?: number[] }
const pct = (a: number, b: number) => Math.round((a / b - 1) * 100);
const posicao = (ano: number, id: Id, f: (t: Temporada) => number) => comDados(ano).map((c) => temporada(c.id, ano)!).sort((a, b) => f(b) - f(a)).findIndex((t) => t === temporada(id, ano)) + 1;

/** Escolhe o assunto da temporada quando ninguém escreveu um título em dados/historias.yml */
function assunto(c: Clube, ano: number): { titulo: string; grafico: string } {
  const T = TEMPORADAS[c.id], i = T.findIndex((t) => t.ano === ano), t = T[i], p = T[i - 1], venda = t.receita - t.semVendas;
  if (t.resultado < 0 && -t.resultado / t.receita >= 0.25) return { titulo: `Perdeu R$ ${nf((-t.resultado / t.receita) * 100)} para cada R$ 100 que faturou`, grafico: 'quadrados' };
  if (p) {
    const pv = p.receita - p.semVendas, dd = pct(t.divida, p.divida), dr = pct(t.receita, p.receita);
    if (venda > 2.5 * Math.max(pv, 1) && venda / t.receita > 0.22) return { titulo: `A venda de jogadores foi de ${nf(pv)} para ${nf(venda)} milhões de reais`, grafico: 'bolas' };
    if (dd >= 40 && i >= 2) return { titulo: dd >= 95 && dd <= 115 ? 'A dívida dobrou em um ano' : dd >= 185 && dd <= 230 ? 'A dívida triplicou em um ano' : `A dívida cresceu ${dd}% em um ano`, grafico: 'trajetoria' };
    if (dd <= -25 && i >= 2) return { titulo: `A dívida caiu ${-dd}% em um ano`, grafico: 'trajetoria' };
    if (dr >= 30) return { titulo: `A receita cresceu ${dr}% em um ano`, grafico: 'area' };
    if (dr <= -15) return { titulo: `A receita encolheu ${-dr}%`, grafico: 'area' };
  }
  if (t.resultado / t.receita >= 0.12) return { titulo: `Sobraram R$ ${nf((t.resultado / t.receita) * 100)} de cada R$ 100`, grafico: 'resultado' };
  if (Math.abs(t.resultado) < 12) return { titulo: 'Fechou o ano perto do zero', grafico: 'regua' };
  return { titulo: `Fechou com ${t.resultado > 0 ? 'superávit' : 'déficit'} de ${reais(t.resultado)}`, grafico: 'regua' };
}

export function pagina(c: Clube, ano: number) {
  const T = TEMPORADAS[c.id], t = temporada(c.id, ano)!, u: 1 | 2 = ano % 2 ? 1 : 2, b = balanco(c.id, ano), h = HISTORIAS[c.id]?.[ano] ?? {}, aut = assunto(c, ano);
  const cor = c.tom === 'vermelho' ? c.campo : G.VERMELHO, ctx: G.Ctx = { c, t: T, ano, todos: comDados(ano).map((k) => ({ c: k, t: temporada(k.id, ano)! })) };
  const F = fontes(c.id, ano), N = ctx.todos.length, i = T.indexOf(t), venda = Math.max(t.receita - t.semVendas, 0), prim = T[0];
  const cons: Record<string, () => Secao | null> = {
    cascata: () => b ? { tipo: 'cascata', titulo: `${t.resultado >= 0 ? 'Sobraram' : 'Faltaram'} ${reais(b.resultado.valor / 1000)} depois de pagar tudo`, texto: b.texto, desenho: G.cascata(b, cor), largo: true, fundo: 'branco', paginas: [b.total_receitas.pag!, b.despesas[0].pag!, b.resultado.pag!], nota: 'Em R$ milhões.' } : null,
    fluxo: () => {
      if (F.length < 3) return null;
      const l = F.filter((x) => x[0] !== 'Outras').sort((p, q) => q[2] - q[1] - (p[2] - p[1])), subiu = F.reduce((x, f) => x + f[2] - f[1], 0) >= 0 && l[0][2] > l[0][1], g = subiu ? l[0] : l.at(-1)!;
      const nome = subiu ? ({ TV: 'O dinheiro da TV', Marketing: 'O marketing', 'Venda de jogadores': 'A venda de jogadores', Estádio: 'O estádio', 'Sócio-torcedor': 'O sócio-torcedor' } as Record<string, string>)[g[0]] ?? g[0] : ({ TV: 'na TV', Marketing: 'no marketing', 'Venda de jogadores': 'na venda de jogadores', Estádio: 'no estádio', 'Sócio-torcedor': 'no sócio-torcedor' } as Record<string, string>)[g[0]] ?? `em ${g[0].toLowerCase()}`;
      return { tipo: 'fluxo', titulo: subiu ? `${nome} puxou o crescimento` : `A maior queda foi ${nome}`, nota: `Fontes de receita em ${ano - 1} e em ${ano}, em R$ milhões.`, desenho: G.fluxo(F, ano, h.destaque ?? g[0], c.campo), largo: true, fundo: 'campo' };
    },
    trajetoria: () => { if (i < 2) return null; const rr = t.receita / prim.receita, rd = t.divida / prim.divida; return { tipo: 'trajetoria', titulo: rd < 0.95 && rr > 1.05 ? `Fatura mais e deve menos do que em ${prim.ano}` : rd > rr * 1.05 ? `Desde ${prim.ano}, a dívida cresceu mais do que a receita` : rd < rr / 1.05 ? `Desde ${prim.ano}, a receita cresceu mais do que a dívida` : `Receita e dívida cresceram juntas desde ${prim.ano}`, texto: 'A linha liga as temporadas. Ir para a direita é faturar mais, e descer é dever menos.', desenho: G.trajetoria({ ...ctx, fundo: G.TINTA }, u), largo: true, fundo: 'tinta' }; },
    posicao: () => { const pr = posicao(ano, c.id, (x) => x.receita), pd = posicao(ano, c.id, (x) => x.divida), g = (f: (x: Temporada) => number | null) => (id: Id) => { const x = temporada(id, ano); return x ? f(x) : null; }; const contas: [string, (id: Id) => number | null][] = [['Receita', g((x) => x.receita)], ['Sem vender jogador', g((x) => x.semVendas)], ['Venda de jogadores', g((x) => Math.max(x.receita - x.semVendas, 0))], ['Custo do futebol', g((x) => x.custo)], ['Dívida', g((x) => x.divida)]]; if (ctx.todos.every((x) => x.t.folha)) contas.splice(4, 0, ['Folha do futebol', g((x) => x.folha)]);
      return N < 6 ? null : { tipo: 'posicao', titulo: pr === 1 && pd === N ? `A maior receita e a menor dívida entre os ${N}` : `${pr}º em receita, ${pd}º em dívida entre os ${N}`, nota: `Cada ponto cinza é um dos outros clubes. Valores de ${ano}, em R$ milhões.`, desenho: G.posicao(ctx, contas, u), largo: true, fundo: 'branco' }; },
    area: () => ({ tipo: 'area', titulo: venda / t.receita < 0.03 ? 'Quase nada veio da venda de jogadores' : `De cada R$ 100, R$ ${nf((venda / t.receita) * 100)} vieram da venda de jogadores`, nota: 'Receita por ano em R$ milhões, sem corrigir a inflação.', desenho: G.area(ctx), fundo: 'branco' }),
    resultado: () => { const R = RESULTADOS[c.id].filter(([a]) => a <= ano), az = R.filter(([, v]) => v >= 0).length, vm = R.length - az; return { tipo: 'resultado', titulo: vm === 0 ? `Nunca fechou no vermelho desde ${R[0][0]}` : az === 0 ? `Nunca fechou no azul desde ${R[0][0]}` : `${maiuscula(extenso(az))} ${az === 1 ? 'ano' : 'anos'} no azul, ${extenso(vm)} no vermelho`, nota: 'Resultado de cada ano em R$ milhões.', desenho: G.resultado(ctx, RESULTADOS[c.id], cor), fundo: 'branco' }; },
    bolas: () => ({ tipo: 'bolas', titulo: venda < 5 ? 'Quase não vendeu jogador' : venda === Math.max(...T.map((x) => x.receita - x.semVendas)) ? 'Nunca vendeu tanto jogador' : venda === Math.min(...T.map((x) => x.receita - x.semVendas)) ? 'Foi o ano em que menos vendeu jogador' : `Vendeu ${reais(venda)} em jogadores`, nota: `Venda de jogadores por ano, em R$ milhões, de ${prim.ano} a ${T.at(-1)!.ano}. A área de cada bola acompanha o valor.`, desenho: G.bolas(ctx, cor), largo: true, fundo: 'branco' }),
    custo: () => { const q = Math.round((t.custo / t.receita) * 100); return { tipo: 'custo', titulo: q === 100 ? 'O futebol gastou tudo o que entrou' : q > 100 ? `O futebol custou R$ ${nf(q)} para cada R$ 100 que entraram` : `De cada R$ 100, R$ ${nf(q)} foram para o futebol`, texto: 'Salários, direitos de imagem, amortização de contratos, jogos e demais gastos do departamento de futebol.', desenho: G.quadrados(q, { base: '#fff', dentro: G.TINTA, extra: G.AMARELO, texto: G.TINTA, rotulos: q > 100 ? ['100 quadrados: a receita', `${nf(q - 100)} amarelos: acima dela`] : ['Preto: gasto com futebol', q === 100 ? '' : 'Branco: todo o resto'] }), fundo: 'cinza' }; },
    quadrados: () => { const q = h.quadrados ?? (-t.resultado / t.receita) * 100; return t.resultado >= 0 ? null : { tipo: 'quadrados', titulo: `Déficit de ${reais(t.resultado)}`, texto: h.texto ?? `Para cada R$ 100 de receita, o clube terminou o ano com R$ ${nf(q)} de prejuízo.`, desenho: G.quadrados(q, { base: '#fff', extra: G.AMARELO, texto: '#fff', rotulos: ['100 brancos: o que entrou', `${nf(q)} amarelos: o que faltou`] }), fundo: 'campo' }; },
    regua: () => { const p = posicao(ano, c.id, (x) => x.resultado); return N < 4 ? null : { tipo: 'regua', titulo: p === 1 ? `O melhor resultado dos ${N} em ${ano}` : p === N ? `O pior resultado dos ${N} em ${ano}` : p > N / 2 ? N - p === 1 ? `Só um clube teve resultado pior em ${ano}` : `${N - p < 4 ? 'Só ' + extenso(N - p) : maiuscula(extenso(N - p))} clubes tiveram resultado pior em ${ano}` : `O ${p}º melhor resultado entre os ${N}`, nota: `Resultado de ${ano} em R$ milhões.`, desenho: G.regua(ctx, u, '#F1F1EE', cor), largo: true, fundo: 'cinza' }; },
    criterios: () => { if (!b?.divida_informada?.anterior || !b.balanco.passivo_circulante.anterior) return null; const a: [number, number] = [dividaAnresf(b, 'anterior'), dividaAnresf(b)], d = b.divida_informada, ca = d.valor < d.anterior!, an = a[1] < a[0]; return { tipo: 'criterios', titulo: ca !== an ? `O clube diz que a dívida ${ca ? 'caiu' : 'subiu'}. A ANRESF diz que ${an ? 'caiu' : 'subiu'}.` : `A dívida ${ca ? 'caiu' : 'subiu'} nas duas contas`, texto: 'O clube abate da dívida o que tem a receber. A agência do fair play da CBF conta só o que há a pagar.', desenho: G.criterios(b, a, cor), fundo: 'cinza', paginas: [d.pag!, b.balanco.passivo_circulante.pag!] }; },
    areas: () => { if (!b?.areas) return null; const s = Object.entries(b.areas.series).map(([n, v]) => [n, v.at(-1)! / v[0]] as [string, number]).sort((p, q) => q[1] - p[1])[0]; return { tipo: 'areas', titulo: `${s[0]}: ${nf(s[1], 1)} vezes a receita de ${b.areas.anos[0]}`, nota: `Receita de cada área, com ${b.areas.anos[0]} igual a 100.`, desenho: G.areas(b.areas, cor), fundo: 'cinza', paginas: [b.areas.pag] }; },
    credores: () => { if (!b?.credores) return null; const s = b.credores.reduce((x, y) => x + y.valor, 0), v = b.credores.reduce((x, y) => x + (y.vence ?? 0), 0); return { tipo: 'credores', titulo: `De cada R$ 10 a pagar, R$ ${nf((v / s) * 10)} vencem em ${ano + 1}`, nota: `Cada bloco é um tipo de credor, em R$ milhões no fim de ${ano}. A parte colorida vence em ${ano + 1}.`, desenho: G.credores(b.credores, c.linha), largo: true, fundo: 'branco', paginas: [b.credores[0].pag!] }; },
    setas: () => { if (!b) return null; const d = b.despesas.filter((x) => x.anterior && x.valor !== null && !/^outros/i.test(x.nome!)).map((x) => [x.nome!, x.anterior! - x.valor] as [string, number]).sort((p, q) => q[1] - p[1]); return d.length < 3 ? null : { tipo: 'setas', titulo: d[0][1] > 0 ? `O gasto que mais subiu: ${d[0][0].toLowerCase()}` : 'Todas as despesas caíram', nota: `De ${ano - 1} (círculo) para ${ano} (seta), em R$ milhões. Vermelho é aumento.`, desenho: G.setas(b, cor), largo: true, fundo: 'branco', paginas: [b.despesas[0].pag!] }; },
  };
  const quer = h.grafico ?? (b ? 'cascata' : aut.grafico), abre = cons[quer]?.() ?? cons[aut.grafico]?.() ?? cons.area()!;
  const giro = T.length - 1 - i, base = [...new Set([...(b ? ['criterios', 'areas', 'credores', 'fluxo', 'setas'].filter((x) => !c.roteiro.includes(x) || x === 'fluxo' && c.id !== 'sao-paulo') : []), ...c.roteiro])].filter((x) => x !== abre.tipo), rot = giro ? [...base.slice(giro % base.length), ...base.slice(0, giro % base.length)] : base;
  const resto: Secao[] = []; const max = b ? 6 : giro ? 3 : 4;
  for (const x of giro && abre.tipo !== 'regua' ? ['regua', ...rot] : rot) { if (resto.length >= max) break; const s = cons[x]?.(); if (s && s.tipo !== abre.tipo) resto.push(s); }
  if (h.texto && abre.tipo !== 'quadrados') abre.texto = h.texto;
  const junto = (s: string) => s.replace(/R\$ /g, 'R$\u00a0').replace(/(\d) (milh|bilh)/g, '$1\u00a0$2');
  for (const s of [abre, ...resto]) { s.titulo = junto(s.titulo); if (s.texto) s.texto = junto(s.texto); }
  return { c, ano, t, u, b, titulo: junto(h.titulo ?? aut.titulo), secoes: [abre, ...resto], anos: T.map((x) => x.ano), resultados: RESULTADOS[c.id] };
}
export const todasAsPaginas = () => CLUBES.flatMap((c) => TEMPORADAS[c.id].map((t) => ({ c, ano: t.ano })));
export const recebido = (id: Id, ano: number) => BALANCOS.find((b) => b.clube === id && b.ano === ano);
