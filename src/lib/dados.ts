import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { parse } from 'yaml';
import { CLUBES, type Id } from './clubes';

export interface Valor { valor: number; anterior?: number; pag?: number; nome?: string; tipo?: string; grupo?: string; vence?: number; destaque?: boolean }
export interface Balanco { clube: Id; ano: number; entidade: string; status: string; fonte: { titulo: string; url: string; paginas: number }; auditoria: { opiniao: string; resumo?: string; pag?: number }; receitas: Valor[]; total_receitas: Valor; deducoes?: Valor; despesas: Valor[]; total_despesas: Valor; resultado: Valor; balanco: Record<string, Valor>; divida_informada?: Valor; credores?: Valor[]; areas?: { anos: number[]; pag: number; series: Record<string, number[]> }; observacoes?: { titulo: string; texto: string }[]; texto: string }
/** Uma temporada, em R$ milhões */
export interface Temporada { ano: number; receita: number; semVendas: number; custo: number; resultado: number; divida: number; folha: number | null; origem: 'levantamento' | 'balanco' }

const csv = (f: string) => { const [cab, ...ls] = readFileSync(`dados/${f}.csv`, 'utf8').trim().split('\n').map((l) => l.trim().split(',')); return ls.map((l) => Object.fromEntries(cab.map((c, i) => [c, l[i]]))); };
const yml = (f: string) => (existsSync(`dados/${f}.yml`) ? parse(readFileSync(`dados/${f}.yml`, 'utf8')) : null);

export const BALANCOS: Balanco[] = readdirSync('dados/balancos').flatMap((p) => readdirSync(`dados/balancos/${p}`).filter((f) => f.endsWith('.md')).map((f) => {
  const [, cab, ...resto] = readFileSync(`dados/balancos/${p}/${f}`, 'utf8').split(/^---\s*$/m);
  return { ...parse(cab), texto: resto.join('---').trim() } as Balanco;
}));
export const balanco = (id: string, ano: number) => BALANCOS.find((b) => b.clube === id && b.ano === ano);
const total = (l: Valor[], f: (v: Valor) => boolean) => l.filter(f).reduce((s, v) => s + (v.valor ?? 0), 0);
export const dividaAnresf = (b: Balanco, c: 'valor' | 'anterior' = 'valor') => { const p = b.balanco; return ((p.passivo_circulante[c] ?? 0) + (p.passivo_nao_circulante[c] ?? 0) - (p.receitas_a_apropriar[c] ?? 0) - (p.adiantamentos_de_contratos[c] ?? 0)) / 1000; };

const lev = csv('levantamento');
const doBalanco = (b: Balanco): Temporada => ({
  ano: b.ano, receita: b.total_receitas.valor / 1000, semVendas: (b.total_receitas.valor - total(b.receitas, (v) => v.tipo === 'venda_atletas')) / 1000,
  custo: -total(b.despesas, (v) => v.grupo === 'futebol') / 1000, resultado: b.resultado.valor / 1000, divida: dividaAnresf(b), folha: null, origem: 'balanco',
});
/** Temporadas de cada clube. O levantamento vale onde existe, para os 12 usarem o mesmo critério. Depois dele, vale o balanço. */
export const TEMPORADAS = Object.fromEntries(CLUBES.map(({ id }) => {
  const t: Temporada[] = lev.filter((l) => l.clube === id && l.receita).map((l) => ({ ano: +l.ano, receita: +l.receita, semVendas: +l.receita_sem_vendas, custo: +l.custo_futebol, resultado: +l.resultado, divida: +l.divida, folha: l.folha ? +l.folha : null, origem: 'levantamento' }));
  for (const b of BALANCOS) if (b.clube === id && !t.some((x) => x.ano === b.ano)) t.push(doBalanco(b));
  return [id, t.sort((a, b) => a.ano - b.ano)];
})) as Record<Id, Temporada[]>;
export const RESULTADOS = Object.fromEntries(CLUBES.map(({ id }) => {
  const r = new Map<number, number>(lev.filter((l) => l.clube === id && l.resultado).map((l) => [+l.ano, +l.resultado]));
  for (const t of TEMPORADAS[id]) r.set(t.ano, t.resultado);
  return [id, [...r].sort((a, b) => a[0] - b[0])];
})) as Record<Id, [number, number][]>;
export const temporada = (id: Id, ano: number) => TEMPORADAS[id].find((t) => t.ano === ano);
export const ANOS = [...new Set(Object.values(TEMPORADAS).flat().map((t) => t.ano))].sort();
/** Último ano em que os 12 têm dados: base das comparações */
export const ANO_COMPLETO = [...ANOS].reverse().find((a) => CLUBES.every(({ id }) => temporada(id, a)))!;
export const comDados = (ano: number) => CLUBES.filter(({ id }) => temporada(id, ano));

export function fontes(id: Id, ano: number): [string, number, number][] {
  const l = csv('fontes-de-receita').filter((x) => x.clube === id), b = balanco(id, ano);
  const de = (a: number) => new Map(l.filter((x) => +x.ano === a).map((x) => [x.fonte, +x.valor]));
  let z = de(ano), a = de(ano - 1);
  if (!z.size && b) { const com = b.receitas.filter((r) => r.anterior !== undefined && r.valor !== null); z = new Map(com.map((r) => [r.nome!, r.valor / 1000])); a = new Map(com.map((r) => [r.nome!, r.anterior! / 1000])); }
  if (!z.size || !a.size) return [];
  return [...new Set([...z.keys(), ...a.keys()])].map((n) => [n, a.get(n) ?? 0, z.get(n) ?? 0] as [string, number, number]).sort((p, q) => (p[0] === 'Outras' ? 1 : q[0] === 'Outras' ? -1 : q[2] - p[2]));
}
const F5 = ['TV', 'Marketing', 'Venda de jogadores', 'Estádio', 'Sócios e clube'];
/** Cinco fontes comparáveis entre os 12, no ano do levantamento por fonte mais recente */
export const ANO_FONTES = Math.max(...csv('fontes-de-receita').map((l) => +l.ano));
export const fontesComparaveis = (id: Id) => { const m = new Map(fontes(id, ANO_FONTES).map(([n, , z]) => [n, z])); const g = (...n: string[]) => n.reduce((s, k) => s + (m.get(k) ?? 0), 0); return [g('TV'), g('Marketing'), g('Venda de jogadores'), g('Estádio', 'Bilheteria'), g('Sócio-torcedor', 'Clube social')]; };
export const NOMES_FONTES = F5;
export const BRASILEIRAO = csv('brasileirao').map((l) => ({ clube: l.clube as Id, ano: +l.ano, receita: +l.posicao_receita, tabela: +l.posicao_brasileirao }));
export const HISTORIAS: Record<string, Record<number, { titulo?: string; grafico?: string; texto?: string; quadrados?: number; destaque?: string }>> = yml('historias') ?? {};
export const CORRECOES: { data: string; clube: string; ano: number; o_que: string; de: number; para: number; motivo: string }[] = yml('correcoes') ?? [];
export const FOLHAS_OK = CLUBES.every(({ id }) => temporada(id, ANO_COMPLETO)?.folha);
