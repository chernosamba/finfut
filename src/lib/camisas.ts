import type { Id } from './clubes';
export const TEE = 'M13 3.5 L5 7.5 L1 17 L7.5 20 L9.5 16.5 L9.5 37 L30.5 37 L30.5 16.5 L32.5 20 L39 17 L35 7.5 L27 3.5 Q20 9.5 13 3.5 Z';
const P = '#111', B = '#fff';
const gola = (c: string) => `<path d="M12.2 2.8 Q20 9.8 27.8 2.8" fill="none" stroke="${c}" stroke-width="4.4"/><path d="M.5 16.6 L8 20.2 M39.5 16.6 L32 20.2" stroke="${c}" stroke-width="4"/>`;
const listras = (cs: string[], w: number) => Array.from({ length: Math.round(21 / w) }, (_, k) => `<rect x="${(9.5 + k * w).toFixed(2)}" width="${w.toFixed(2)}" height="40" fill="${cs[k % cs.length]}"/>`).join('');
const faixas = (...fs: [string, number, number][]) => fs.map(([c, y, h]) => `<rect x="9.5" y="${y}" width="21" height="${h}" fill="${c}"/>`).join('');
const banda = (c: string) => `<path d="M7 2 L14 2 L34 34 L27 34Z" fill="${c}"/>`;
const aros = (c: string) => [3, 13, 23, 33].map((y) => `<rect y="${y}" width="40" height="5" fill="${c}"/>`).join('');
// [uniforme 1, uniforme 2], cada um com cor de base e desenho
const KIT: Record<Id, [[string, string], [string, string]]> = {
  'atletico-mg': [[P, listras([P, B], 3)], [B, gola(P)]],
  botafogo: [[B, listras([B, P], 2.1)], [P, gola(B)]],
  corinthians: [[B, gola(P)], [P, gola(B)]],
  cruzeiro: [['#1C4DB0', gola(B)], [B, gola('#1C4DB0')]],
  flamengo: [[P, aros('#C4161C')], [B, faixas(['#C4161C', 14, 4.5], [P, 18.5, 4.5]) + gola('#C4161C')]],
  fluminense: [['#7B1338', listras(['#7B1338', B, '#0B6B45', B], 1.75)], [B, faixas(['#7B1338', 14, 3.5], ['#0B6B45', 19, 3.5]) + gola('#7B1338')]],
  gremio: [['#3BA3DC', listras(['#3BA3DC', B, P, B], 1.75)], [B, faixas(['#3BA3DC', 14, 4], [P, 18, 1.6]) + gola('#3BA3DC')]],
  internacional: [['#D51F2B', gola(B)], [B, gola('#D51F2B')]],
  palmeiras: [['#17703C', gola(B)], [B, gola('#17703C')]],
  santos: [[B, ''], [P, listras([P, B], 2.33)]],
  'sao-paulo': [[B, faixas(['#D0021B', 14.5, 4], [P, 20, 4]) + '<path d="M12.2 2.8 Q20 9.8 27.8 2.8" fill="none" stroke="#D0021B" stroke-width="4.4"/>'], ['#D0021B', listras(['#D0021B', B, P, B], 2.33)]],
  vasco: [[P, banda(B)], [B, banda(P)]],
};
// O recorte (clipPath #tee) fica uma vez em cada página, em Base.astro
export function camisa(id: Id, x: number, y: number, t: number, o: { uniforme?: 1 | 2; contorno?: string; traco?: number } = {}) {
  const [base, desenho] = KIT[id][(o.uniforme ?? 1) - 1], k = t / 40;
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k.toFixed(3)})"><g clip-path="url(#tee)"><rect width="40" height="40" fill="${base}"/>${desenho}</g><path d="${TEE}" fill="none" stroke="${o.contorno ?? '#15181B'}" stroke-width="${((o.traco ?? 1.3) / k).toFixed(2)}" stroke-linejoin="round"/></g>`;
}
// Fundo do topo da página, no padrão da camisa. caixa: o título precisa de fundo próprio para ser lido.
export function fundo(id: Id, u: 1 | 2): { css: string; tinta: string; caixa?: string } {
  const v = (...p: [string, number][]) => { let s = 0; const partes = p.map(([c, w]) => { const t = `${c} ${s}px ${s + w}px`; s += w; return t; }); return `repeating-linear-gradient(90deg, ${partes.join(', ')})`; };
  const h = (...p: [string, number, number][]) => { const t: string[] = []; let u0 = 0; for (const [c, a, b] of p) { t.push(`#fff ${u0}% ${a}%`, `${c} ${a}% ${b}%`); u0 = b; } return `linear-gradient(${[...t, `#fff ${u0}%`].join(', ')})`; };
  const T = '#15181B', liso = (css: string, tinta = '#fff') => ({ css, tinta }), cx = (css: string) => ({ css, tinta: T, caixa: '#fff' });
  const F: Record<Id, [ReturnType<typeof fundo>, ReturnType<typeof fundo>]> = {
    'atletico-mg': [cx(v([T, 90], ['#fff', 90])), liso(`linear-gradient(#fff 0 92%, ${T} 92%)`, T)],
    botafogo: [cx(v([T, 34], ['#fff', 34])), liso(T)],
    corinthians: [liso(`linear-gradient(${T} 0 5%, #fff 5% 95%, ${T} 95%)`, T), liso(T)],
    cruzeiro: [liso('#1C4DB0'), cx(h(['#1C4DB0', 60, 86]))],
    flamengo: [liso('#C4161C'), cx(h(['#C4161C', 52, 68], [T, 68, 84]))],
    fluminense: [cx(v(['#7B1338', 58], ['#fff', 14], ['#0B6B45', 58], ['#fff', 14])), cx(h(['#7B1338', 56, 68], ['#0B6B45', 74, 86]))],
    gremio: [cx(v(['#3BA3DC', 58], ['#fff', 12], [T, 58], ['#fff', 12])), cx(h(['#3BA3DC', 54, 78], [T, 78, 86]))],
    internacional: [liso('#C81E2A'), liso('linear-gradient(#fff 0 90%, #C81E2A 90%)', T)],
    palmeiras: [liso('#17703C'), liso('linear-gradient(#fff 0 90%, #17703C 90%)', T)],
    santos: [liso('#fff', T), cx(v([T, 64], ['#fff', 64]))],
    'sao-paulo': [cx(h(['#D0021B', 58, 70], [T, 75, 87])), cx(v(['#D0021B', 64], ['#fff', 12], [T, 64], ['#fff', 12]))],
    vasco: [liso(`linear-gradient(115deg, ${T} 0 64%, #fff 64% 76%, ${T} 76%)`), liso(`linear-gradient(115deg, #fff 0 64%, ${T} 64% 76%, #fff 76%)`, T)],
  };
  return F[id][u - 1];
}
