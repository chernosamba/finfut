import { camisa } from './camisas';
import type { Clube, Id } from './clubes';
import type { Balanco, Temporada } from './dados';
import { nf } from './numeros';

export const TINTA = '#15181B', AMARELO = '#FFCE1F', VERMELHO = '#C4161C', CINZA = '#C9CBC8', APOIO = '#55595E';
const T = (x: number, y: number, s: string | number, z = 15, w = 500, a: 'start' | 'middle' | 'end' = 'start', f = TINTA, extra = '') => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${z}" font-weight="${w}" text-anchor="${a}" fill="${f}"${extra}>${s}</text>`;
const L = (x1: number, y1: number, x2: number, y2: number, c = TINTA, w = 1, e = '') => `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${c}" stroke-width="${w}"${e}/>`;
const R = (x: number, y: number, w: number, h: number, f: string, e = '') => `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${Math.max(w, 0).toFixed(1)}" height="${Math.max(h, 0).toFixed(1)}" fill="${f}"${e}/>`;
const O = (x: number, y: number, r: number, f: string, e = '') => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${f}"${e}/>`;
const halo = (c: string) => ` stroke="${c}" stroke-width="4" stroke-linejoin="round" paint-order="stroke"`;
export const svg = (w: number, h: number, corpo: string, rotulo: string) => `<svg viewBox="0 0 ${w} ${Math.round(h)}" role="img" aria-label="${rotulo.replace(/"/g, '&quot;')}">${corpo}</svg>`;
const quebra = (s: string, n: number) => { const l: string[] = []; let c = ''; for (const q of s.split(' ')) { if ((c + ' ' + q).trim().length > n && c) { l.push(c); c = ''; } c = (c + ' ' + q).trim(); } return [...l, c]; };
/** Todo gráfico tem duas versões: larga (computador) e estreita (celular) */
export type Desenho = (w: number) => string;
export interface Ctx { c: Clube; t: Temporada[]; ano: number; todos: { c: Clube; t: Temporada }[]; fundo?: string }

export function cascata(b: Balanco, cor: string): Desenho {
  const s = (f: (v: any) => boolean) => b.receitas.filter(f).reduce((t, v) => t + (v.valor ?? 0), 0);
  const juntar = b.despesas.filter((d) => d.valor !== null).sort((p, q) => 0), menor = Math.abs(b.total_despesas.valor) * 0.035;
  const desp: [string, number][] = []; let resto = 0;
  for (const d of juntar) { if (Math.abs(d.valor) < menor || /^outros/i.test(d.nome!)) resto += d.valor; else desp.push([d.nome!, d.valor]); }
  if (resto) desp.splice(Math.max(desp.length - 2, 0), 0, ['Outras despesas', resto]);
  const p: [string, number, boolean?][] = [['Receita recorrente', s((v) => v.tipo === 'recorrente')], ['Venda de atletas', s((v) => v.tipo === 'venda_atletas')], ...b.receitas.filter((v) => v.tipo === 'nao_recorrente' && v.valor).map((v) => [v.nome!, v.valor, v.destaque] as [string, number, boolean?]), ...(b.deducoes?.valor ? [['Deduções', b.deducoes.valor] as [string, number]] : []), ...desp].map(([n, v, d]) => [n, (v as number) / 1000, d] as [string, number, boolean?]);
  const topo = b.total_receitas.valor / 1000, fim = b.resultado.valor / 1000, nome = fim >= 0 ? 'Superávit' : 'Déficit', cf = (v: number, d?: boolean) => (d ? AMARELO : v > 0 ? TINTA : cor);
  const min = Math.min(0, fim);
  return (w) => {
    let g = '', cur = 0;
    if (w < 500) {
      const x0 = 132, x = (v: number) => x0 + ((v - min) / (topo - min)) * (w - x0 - 2);
      p.forEach(([n, v, d], i) => { const a = cur; cur += v; const y = i * 34, e = x(Math.min(a, cur)), r = x(Math.max(a, cur)), t = (v > 0 ? '+' : '') + nf(v);
        g += (n.length > 21 ? quebra(n, 22).slice(0, 2).map((q, j) => T(0, y + 14 + j * 13, q, 13)).join('') : T(0, y + 20, n, 14.5)) + R(e, y + 5, Math.max(r - e, 1.5), 23, cf(v, d)) + (r + 46 > w && r - e > 60 ? T(r - 6, y + 22, t, 15, 700, 'end', '#fff') : e > x0 + 44 ? T(e - 5, y + 22, t, 15, 700, 'end') : T(r + 5, y + 22, t, 15, 700)) + L(x(cur), y + 28, x(cur), y + 39); });
      const y = p.length * 34; g += T(0, y + 24, nome, 18, 800) + R(x(Math.min(0, fim)), y + 5, x(Math.max(0, fim)) - x(Math.min(0, fim)), 27, fim >= 0 ? TINTA : cor) + T(x(Math.max(0, fim)) + 8, y + 29, nf(fim), 28, 800);
      return svg(w, y + 40, g, `Da receita ao ${nome.toLowerCase()}`);
    }
    const h = 540, n = p.length + 1, cw = w / n, y = (v: number) => 40 + ((topo - v) / (topo - min)) * (h - 140);
    g += L(0, y(0), w, y(0), TINTA, 2);
    p.forEach(([nm, v, d], i) => { const a = cur; cur += v; const t = Math.max(a, cur); g += R(i * cw + 4, y(t), cw - 8, Math.max(y(Math.min(a, cur)) - y(t), 1.5), cf(v, d), d ? ` stroke="${TINTA}" stroke-width="1.5"` : '') + L(i * cw + 4, y(cur), (i + 2) * cw - 8, y(cur)) + T(i * cw + cw / 2, y(t) - 8, (v > 0 ? '+' : '') + nf(v), 17, 700, 'middle') + quebra(nm, Math.floor(cw / 6.6)).map((q, j) => T(i * cw + cw / 2, h - 68 + j * 17, q, 15, 500, 'middle')).join(''); });
    const X = (n - 1) * cw; g += R(X + 4, y(Math.max(0, fim)), cw - 8, Math.abs(y(0) - y(fim)), fim >= 0 ? TINTA : cor) + T(X + cw / 2, y(Math.max(0, fim)) - 10, nf(fim), 34, 800, 'middle') + T(X + cw / 2, h - 68, nome, 16, 800, 'middle');
    return svg(w, h, g, `Da receita ao ${nome.toLowerCase()}`);
  };
}

export function fluxo(F: [string, number, number][], ano: number, destaque: string, campo: string): Desenho {
  return (w) => {
    const m = w < 500, f = F.filter(([, a, z]) => a > 0.5 || z > 0.5), A = f.reduce((s, x) => s + x[1], 0), Z = f.reduce((s, x) => s + x[2], 0), alto = m ? 470 : 560, folga = m ? 9 : 10, k = (alto - folga * f.length) / Math.max(A, Z);
    const x0 = m ? 64 : 250, x1 = m ? w - 158 : w - 300, mx = (x0 + x1) / 2, H = Math.max(A, Z) * k + folga * f.length + 34;
    let ya = 30 + ((Math.max(A, Z) - A) * k) / 2, yz = 30 + ((Math.max(A, Z) - Z) * k) / 2, g = T(x0 - 12, 14, ano - 1, m ? 15 : 18, 700, 'start', '#fff') + T(x1 + 12, 14, ano, m ? 15 : 18, 700, 'end', '#fff'), ultA = -99, ultZ = -99, corpo = '', rot = '';
    for (const [n, a, z] of f) {
      const ha = Math.max(a * k, 1), hz = Math.max(z * k, 1), hi = n === destaque, c = hi ? (campo === TINTA ? AMARELO : TINTA) : '#fff', grande = hz > (m ? 44 : 58);
      corpo += `<path d="M${x0} ${ya.toFixed(1)} C${mx} ${ya.toFixed(1)} ${mx} ${yz.toFixed(1)} ${x1} ${yz.toFixed(1)} L${x1} ${(yz + hz).toFixed(1)} C${mx} ${(yz + hz).toFixed(1)} ${mx} ${(ya + ha).toFixed(1)} ${x0} ${(ya + ha).toFixed(1)}Z" fill="${c}" opacity="${hi ? 1 : 0.34}"/>` + R(x0 - 10, ya, 10, ha, '#fff') + R(x1, yz, 10, hz, '#fff');
      const za = m ? 14 : 18, la = Math.max(ya + ha / 2 + 6, ultA + za + 1), lz = Math.max(yz + hz / 2 + 6, ultZ + za + 1); ultA = la; ultZ = grande ? lz + 8 : lz;
      rot += T(x0 - 20, la, m ? nf(a) : `${n}  ${nf(a)}`, za, 700, 'end', '#fff');
      if (grande && m) rot += T(x1 + 18, lz - 2, nf(z), 26, 800, 'start', '#fff') + T(x1 + 18, lz + 15, n, 14, 600, 'start', '#fff'), (ultZ = lz + 15);
      else if (grande) rot += T(x1 + 24, lz + 5, nf(z), 34, 800, 'start', '#fff') + T(x1 + (z >= 999.5 ? 116 : 92), lz, n, 18, 600, 'start', '#fff');
      else rot += T(x1 + (m ? 18 : 24), lz, nf(z), m ? 15 : 18, 800, 'start', '#fff') + T(x1 + (m ? 50 : 62), lz, n, m ? 13 : 18, 600, 'start', '#fff');
      ya += ha + folga; yz += hz + folga;
    }
    return svg(w, Math.max(H, ultA + 10, ultZ + 12), g + corpo + rot, `Fontes de receita em ${ano - 1} e em ${ano}`);
  };
}

export function trajetoria({ c, t, ano, fundo = TINTA }: Ctx, uniforme: 1 | 2): Desenho {
  const claro = fundo === '#fff', cor = claro ? TINTA : '#fff', P = t.filter((x) => x.ano <= ano);
  return (w) => {
    const m = w < 500, h = m ? 380 : 520, e = m ? 40 : 60, xs = t.map((x) => x.receita), ys = t.map((x) => x.divida), xm = Math.max(...xs), xn = Math.min(...xs), ym = Math.max(...ys);
    const passo = (v: number, n: number) => { const p = 10 ** Math.floor(Math.log10(v / n)); return [1, 2, 2.5, 5, 10].map((q) => q * p).find((q) => v / q <= n)!; };
    const sy = passo(ym, 5), yM = Math.ceil((ym * 1.08) / sy) * sy, sx = passo(xm - xn, m ? 3 : 6), a = xn - (xm - xn) * 0.1, z = xm + (xm - xn) * 0.1, X = (v: number) => e + ((v - a) / (z - a)) * (w - e - 10), Yy = (v: number) => h - 46 - (v / yM) * (h - 90);
    let g = '';
    for (let v = 0; v <= yM; v += sy) g += L(e, Yy(v), w, Yy(v), cor, 0.7, ' opacity=".3"') + T(e - 8, Yy(v) + 5, nf(v), m ? 13 : 15, 500, 'end', cor);
    for (let v = Math.ceil(a / sx) * sx; v < z; v += sx) if (X(v) > e + 14 && X(v) < w - 14) g += T(X(v), h - 22, nf(v), m ? 13 : 15, 500, 'middle', cor);
    const p = P.map((x) => [X(x.receita), Yy(x.divida)] as [number, number]), D = (u: number[], v: number[]) => Math.hypot(u[0] - v[0], u[1] - v[1]);
    let d = `M${p[0][0].toFixed(0)} ${p[0][1].toFixed(0)}`;
    for (let i = 0; i < p.length - 1; i++) { const q0 = p[Math.max(i - 1, 0)], q1 = p[i], q2 = p[i + 1], q3 = p[Math.min(i + 2, p.length - 1)], sl = D(q1, q2), tg = (u: number[], v: number[]) => { const k = Math.min(1, sl / 2 / (D(u, v) / 6 + 1) / 2.2) / 6; return [(v[0] - u[0]) * k, (v[1] - u[1]) * k]; }, s = tg(q0, q2), r = tg(q1, q3); d += ` C${(q1[0] + s[0]).toFixed(0)} ${(q1[1] + s[1]).toFixed(0)} ${(q2[0] - r[0]).toFixed(0)} ${(q2[1] - r[1]).toFixed(0)} ${q2[0].toFixed(0)} ${q2[1].toFixed(0)}`; }
    g += `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${m ? 4 : 5}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const tz = m ? 15 : 21, [fx, fy] = p[p.length - 1], tf = m ? 46 : 68, caixas: [number, number][] = [[Math.min(fx, w - 34), fy - tf * 0.53 - 8], [fx, fy]];
    P.forEach((x, i) => { const [px, py] = p[i], ult = i === P.length - 1;
      if (ult) return;
      const viz = [p[i - 1], p[i + 1]].filter(Boolean), dx = viz.reduce((s, v) => s + (v[0] - px) / (D(v, p[i]) || 1), 0), dy = viz.reduce((s, v) => s + (v[1] - py) / (D(v, p[i]) || 1), 0);
      const ops = [[0, -18], [30, 6], [-30, 6], [0, 30], [26, -14], [-26, -14], [26, 24], [-26, 24]].map(([ox, oy]) => { const lx = px + ox * (m ? 0.9 : 1.15), ly = py + oy; return { lx, ly, n: (ox * dx + oy * dy) / 30 + caixas.filter((k) => Math.abs(k[0] - lx) < tz * 2.3 && Math.abs(k[1] - ly) < tz).length * 9 + p.filter((q) => Math.abs(q[0] - lx) < tz * 1.3 && Math.abs(q[1] - (ly - 6)) < 16).length * 6 + (lx < e + 16 || lx > w - 18 || ly < 14 || ly > h - 48 ? 9 : 0) }; }).sort((u, v) => u.n - v.n)[0];
      caixas.push([ops.lx, ops.ly]); g += O(px, py, m ? 6 : 9, fundo, ` stroke="${cor}" stroke-width="${m ? 3 : 4}"`) + T(ops.lx, ops.ly, x.ano, tz, 800, 'middle', cor, halo(fundo)); });
    const [ux, uy] = p[p.length - 1], ts = m ? 46 : 68; g += camisa(c.id, ux - ts / 2, uy - ts * 0.53, ts, { uniforme, contorno: cor, traco: 2 }) + T(Math.min(ux, w - 34), uy - ts * 0.53 - 8 < 20 ? uy + ts * 0.5 + 24 : uy - ts * 0.53 - 8, ano, m ? 22 : 30, 800, 'middle', cor, halo(fundo));
    g += T(w, h - 2, 'Receita, R$ milhões', m ? 13 : 15, 600, 'end', cor) + T(0, 14, 'Dívida, R$ milhões', m ? 13 : 15, 600, 'start', cor);
    return svg(w, h, g, `Trajetória de receita e dívida do ${c.nome} até ${ano}`);
  };
}

export function posicao({ c, ano, todos }: Ctx, contas: [string, (id: Id) => number | null][], uniforme: 1 | 2): Desenho {
  return (w) => {
    const m = w < 500, rh = m ? 88 : 78, x0 = m ? 4 : 210, xf = m ? w - 28 : w - 78; let g = '';
    contas.forEach(([n, f], i) => {
      const d = todos.map(({ c: k }) => [k, f(k.id)] as [Clube, number]).filter(([, v]) => v !== null && Number.isFinite(v)), vs = d.map((q) => q[1]), mx = Math.max(...vs), mn = Math.min(0, ...vs), x = (v: number) => x0 + 14 + ((v - mn) / (mx - mn || 1)) * (xf - x0 - 14), y = (m ? 52 : 44) + i * rh, eu = d.find(([k]) => k.id === c.id)!; if (!eu) return;
      const lider = [...d].filter(([k]) => k.id !== c.id).sort((p, q) => q[1] - p[1])[0], xe = x(eu[1]), xl = x(lider[1]);
      g += T(0, m ? y - 28 : y + 7, n, m ? 17 : 20, 700) + L(x0, y, xf, y, CINZA, 2) + (mn < 0 ? L(x(0), y - 9, x(0), y + 9, TINTA, 1.5) : '');
      for (const [k, v] of d) if (k.id !== c.id) g += O(x(v), y, m ? 7 : 9, TINTA, ' opacity=".32"');
      g += T(Math.min(Math.max(xl, m ? 50 : 0), w - 60), y + (m ? 26 : 32), `${lider[0].nome} ${nf(lider[1])}`, m ? 13.5 : 15, 500, 'middle', APOIO);
      const ts = m ? 36 : 44; g += camisa(c.id, xe - ts / 2, y - ts * 0.55, ts, { uniforme }) + (xe > xf - 40 && !m ? T(xe + 27, y + 6, nf(eu[1]), 20, 800) : T(xe > w - 90 ? xe - ts / 2 - 4 : xe + ts / 2 + 4, y - 13, nf(eu[1]), m ? 18 : 20, 800, xe > w - 90 ? 'end' : 'start', TINTA, halo('#fff')));
    });
    return svg(w, contas.length * rh + (m ? 4 : 24), g, `Posição do ${c.nome} entre os clubes em ${ano}`);
  };
}

export function area({ c, t, ano }: Ctx): Desenho {
  return (w) => {
    const m = w < 500, h = m ? 330 : 420, dir = m ? 74 : 118, X = (i: number) => 4 + (i * (w - dir - 4)) / (t.length - 1), mx = Math.max(...t.map((x) => x.receita)), Yy = (v: number) => h - 36 - (v / mx) * (h - 84), pt = (f: (x: Temporada) => number, r = false) => { const l = t.map((x, i) => `${X(i).toFixed(0)},${Yy(f(x)).toFixed(0)}`); return (r ? l.reverse() : l).join(' '); }, u = t[t.length - 1], n = t.length - 1, vende = Math.max(u.receita - u.semVendas, 0), i = t.findIndex((x) => x.ano === ano);
    let g = `<polygon points="${pt((x) => x.semVendas)} ${X(n)},${Yy(0)} ${X(0)},${Yy(0)}" fill="${c.campo === TINTA ? '#8B9094' : c.campo}"/><polygon points="${pt((x) => x.receita)} ${pt((x) => x.semVendas, true)}" fill="${TINTA}" stroke="#fff" stroke-width="2"/>`;
    t.forEach((x, k) => { g += T(X(k), h - 12, m && k % 2 !== i % 2 ? '' : m && k ? `${x.ano}` : x.ano, m ? 13.5 : 15, x.ano === ano ? 800 : 500, k ? (k === n ? 'end' : 'middle') : 'start'); });
    const yt = Yy(u.semVendas + vende / 2), yb = Math.max(Yy(u.semVendas / 2), yt + 48); g += T(X(n) + 10, yt, 'Venda de', m ? 14 : 17, 700) + T(X(n) + 10, yt + 18, 'jogadores', m ? 14 : 17, 700) + T(X(n) + 10, yb, 'O resto', m ? 14 : 17, 700);
    const e = t[i]; g += L(X(i), Yy(e.receita), X(i), Yy(e.receita) - 12, TINTA, 2) + T(Math.max(X(i), 0), Yy(e.receita) - 18, nf(e.receita), m ? 24 : 30, 800, i === 0 ? 'start' : i === n ? 'end' : 'middle', TINTA, halo('#fff'));
    return svg(w, h, g, `Receita do ${c.nome} por ano, com e sem venda de jogadores`);
  };
}

export function resultado({ c, ano }: Ctx, r: [number, number][], cor: string): Desenho {
  return (w) => {
    const m = w < 500, h = m ? 340 : 420, cw = w / r.length, vs = r.map((x) => x[1]), hi = Math.max(0, ...vs), lo = Math.min(0, ...vs), rr = Math.min(m ? 19 : 27, cw / 2 - 1.5), k = (h - 44 - rr * 2 - 14) / (hi - lo), z = rr + 6 + hi * k; let g = L(0, z, w, z, TINTA, 2);
    r.forEach(([a, v], i) => { const x = cw * i + cw / 2, y = z - v * k, f = v >= 0 ? TINTA : cor, op = a === ano ? '' : ' opacity=".55"'; g += `<g${op}>` + L(x, z, x, y, f, m ? 4 : 5) + '</g>' + O(x, y, rr, '#fff') + O(x, y, rr, f, op) + T(x, y + (m ? 5 : 6), nf(v), m ? 14 : 18, 800, 'middle', '#fff') + T(x, h - 6, m ? String(a).slice(2) : a, m ? 14 : 16, a === ano ? 800 : 500, 'middle'); });
    return svg(w, h, g, `Resultado do ${c.nome} por ano`);
  };
}

export function bolas({ c, t, ano }: Ctx, cor: string): Desenho {
  const V = t.map((x) => Math.max(x.receita - x.semVendas, 0)), mx = Math.max(...V, 1);
  return (w) => {
    const m = w < 500, cols = m ? 4 : t.length, cw = w / cols, RM = Math.min(cw / 2 - 3, 86), rh = RM * 2 + 38, lin = Math.ceil(t.length / cols); let g = '';
    t.forEach((x, i) => { const cx = cw * (i % cols) + cw / 2, base = Math.floor(i / cols) * rh + RM * 2 + 2, r = Math.max(Math.sqrt(V[i] / mx) * RM, 3), f = x.ano === ano ? cor : TINTA, dentro = r > (m ? 17 : 24); g += O(cx, base - r, r, f) + (dentro ? T(cx, base - r + (m ? 6 : 9), nf(V[i]), Math.min(m ? 20 : 28, r * 0.72), 800, 'middle', '#fff') : T(cx, base - r * 2 - 7, nf(V[i]), m ? 16 : 20, 800, 'middle')) + T(cx, base + 24, x.ano, m ? 15 : 18, x.ano === ano ? 800 : 500, 'middle'); });
    return svg(w, lin * rh, g, `Venda de jogadores do ${c.nome} por ano`);
  };
}

/** 100 quadrados e o que passa disso (ou o que ficou dentro) */
export function quadrados(n: number, o: { base: string; extra: string; dentro?: string; texto: string; rotulos: [string, string] }): Desenho {
  return (w) => {
    const col = 20, s = w / col, q = Math.max(Math.round(n), 0), fora = o.dentro ? Math.max(q - 100, 0) : q, tot = 100 + fora; let g = '';
    for (let i = 0; i < tot; i++) { const cx = i % col, cy = Math.floor(i / col); g += R(cx * s + s * 0.06, cy * s + s * 0.06 + (cy > 4 ? s * 0.55 : 0), s * 0.88, s * 0.88, i >= 100 ? o.extra : o.dentro && i < q ? o.dentro : o.base); }
    const y = Math.ceil(tot / col) * s + s * 0.55 + (w < 500 ? 20 : 26), z = w < 500 ? 14.5 : 18; g += T(0, y, o.rotulos[0], z, 600, 'start', o.texto) + T(w, y, o.rotulos[1], z, 600, 'end', o.texto);
    return svg(w, y + 8, g, o.rotulos.join(', '));
  };
}

export function regua({ c, ano, todos }: Ctx, uniforme: 1 | 2, fundo: string, cor: string): Desenho {
  const O_ = [...todos].sort((p, q) => p.t.resultado - q.t.resultado);
  return (w) => {
    const vs = O_.map((x) => x.t.resultado), lo = Math.min(...vs, 0), hi = Math.max(...vs, 0);
    if (w < 500) {
      let g = ''; const x0 = 126, x = (v: number) => x0 + ((v - lo) / (hi - lo)) * (w - x0 - 6);
      [...O_].reverse().forEach(({ c: k, t }, i) => { const y = i * 36, eu = k.id === c.id, a = Math.min(x(0), x(t.resultado)), b = Math.max(x(0), x(t.resultado)); g += camisa(k.id, 0, y + 3, 27, { uniforme: eu ? uniforme : 1 }) + T(34, y + 22, k.nome, 15, eu ? 800 : 500) + R(a, y + 7, Math.max(b - a, 1.5), 20, t.resultado >= 0 ? TINTA : cor, eu ? '' : ' opacity=".5"') + (t.resultado < 0 && x(0) < w - 46 || b > w - 46 && t.resultado < 0 ? (a > x0 + 44 ? T(a - 5, y + 22, nf(t.resultado), 14, 700, 'end') : T(b + 5 > w - 30 ? w : b + 5, y + 22, nf(t.resultado), 14, 700, b + 5 > w - 30 ? 'end' : 'start', TINTA, halo(fundo))) : b > w - 44 ? T(a - 5, y + 22, nf(t.resultado), 14, 700, 'end') : T(b + 5, y + 22, nf(t.resultado), 14, 700)); });
      return svg(w, O_.length * 36, g + L(x(0), 0, x(0), O_.length * 36, TINTA, 1.5), `Resultado de ${ano} dos clubes`);
    }
    const pd = (hi - lo) * 0.05, x = (v: number) => ((v - lo + pd) / (hi - lo + pd * 2)) * w, ls: number[] = [], pos = O_.map(({ c: k, t }) => { let n = 0; while (n < ls.length && x(t.resultado) - ls[n] < 80) n++; ls[n] = x(t.resultado); return { k, v: t.resultado, n }; });
    const h = 118 + ls.length * 84, y0 = h - 60; let linhas = '', cam = '';
    for (const { k, v, n } of [...pos].sort((p, q) => q.n - p.n)) { const eu = k.id === c.id, ts = eu ? 62 : 46, yy = y0 - 44 - n * 84; linhas += L(x(v), yy, x(v), y0, '#9A9D9F', 1.5); cam += camisa(k.id, x(v) - ts / 2, yy - ts + 14, ts, { uniforme: eu ? uniforme : 1 }) + T(Math.min(Math.max(x(v), 30), w - 34), yy + 27, k.nome, 15, eu ? 800 : 600, 'middle', TINTA, halo(fundo)); }
    const p = [50, 100, 200, 250, 500].find((q) => (hi - lo) / q <= 7)!; let eixo = ''; for (let v = Math.ceil((lo - pd) / p) * p; v <= hi + pd; v += p) eixo += T(Math.min(Math.max(x(v), 16), w - 16), y0 + 34, nf(v), 17, 600, 'middle');
    return svg(w, h, linhas + R(0, y0, x(0), 6, cor) + R(x(0), y0, w - x(0), 6, TINTA) + cam + eixo, `Resultado de ${ano} dos clubes`);
  };
}

export function criterios(b: Balanco, anresf: [number, number], cor: string): Desenho {
  const cl: [number, number] = [b.divida_informada!.anterior! / 1000, b.divida_informada!.valor / 1000];
  return (w) => {
    const m = w < 500, h = m ? 320 : 420, x0 = m ? 56 : 150, x1 = w - (m ? 122 : 150), vs = [...cl, ...anresf], lo = Math.min(...vs), hi = Math.max(...vs), Yy = (v: number) => 40 + ((hi - v) / (hi - lo || 1)) * (h - 130), z = m ? 24 : 30;
    const afasta = (p: number, q: number) => (Math.abs(p - q) >= 50 ? [p, q] : p <= q ? [(p + q) / 2 - 25, (p + q) / 2 + 25] : [(p + q) / 2 + 25, (p + q) / 2 - 25]), e = afasta(Yy(cl[0]), Yy(anresf[0])), d = afasta(Yy(cl[1]), Yy(anresf[1]));
    return svg(w, h, L(x0, Yy(cl[0]), x1, Yy(cl[1]), TINTA, 8, ' stroke-linecap="round"') + L(x0, Yy(anresf[0]), x1, Yy(anresf[1]), cor, 8, ' stroke-linecap="round"') + T(x0 - 14, e[0] + 9, nf(cl[0]), z, 800, 'end') + T(x0 - 14, e[1] + 9, nf(anresf[0]), z, 800, 'end') + T(x1 + 14, d[0] + 9, nf(cl[1]), z, 800) + T(x1 + 14, d[0] + 29, 'conta do clube', m ? 15 : 17, 600) + T(x1 + 14, d[1] + 9, nf(anresf[1]), z, 800) + T(x1 + 14, d[1] + 29, 'critério ANRESF', m ? 15 : 17, 600) + T(x0, h - 8, b.ano - 1, 18, 600, 'middle') + T(x1, h - 8, b.ano, 18, 600, 'middle'), 'Dívida por dois critérios');
  };
}

export function areas(a: NonNullable<Balanco['areas']>, cor: string): Desenho {
  const S = Object.entries(a.series).map(([n, v]) => ({ n, v: v.map((q) => (q / v[0]) * 100) })).sort((p, q) => q.v.at(-1)! - p.v.at(-1)!), cs = [cor, TINTA, '#8B8F92', '#C9A400'];
  return (w) => {
    const m = w < 500, h = m ? 340 : 420, dir = m ? 104 : 132, mx = Math.max(...S.flatMap((s) => s.v)), X = (i: number) => 36 + (i * (w - 36 - dir)) / (a.anos.length - 1), Yy = (v: number) => h - 40 - (v / mx) * (h - 64); let g = '', ult = -99;
    for (let v = 100; v <= mx; v += mx > 420 ? 200 : 100) g += L(36, Yy(v), w - dir, Yy(v), '#D3D5D2') + T(30, Yy(v) + 5, v, 15, 500, 'end', APOIO);
    a.anos.forEach((y, i) => { g += T(X(i), h - 14, i ? String(y).slice(2) : y, 15, 500, 'middle', APOIO); });
    S.forEach((s, k) => { const p = s.v.map((v, i) => `${X(i).toFixed(0)},${Yy(v).toFixed(0)}`), fx = X(s.v.length - 1), fy = Yy(s.v.at(-1)!), ly = Math.max(fy, ult + 44); ult = ly; g += `<polyline points="${p.join(' ')}" fill="none" stroke="${cs[k]}" stroke-width="${k ? 3.5 : 5}" stroke-linejoin="round"/>` + O(fx, fy, 6, cs[k]) + T(fx + 14, ly + 2, s.n, m ? 16 : 18, 800) + T(fx + 14, ly + 20, `${nf(s.v.at(-1)! / 100, 1)} vezes`, m ? 14 : 16, 500); });
    return svg(w, h, g, `Receita por área, com ${a.anos[0]} igual a 100`);
  };
}

export function credores(cs: NonNullable<Balanco['credores']>, cor: string): Desenho {
  const I = cs.filter((x) => x.valor > 0).map((x) => ({ n: x.nome!, v: x.valor / 1000, d: (x.vence ?? 0) / 1000 })).sort((p, q) => q.v - p.v);
  return (w) => {
    const m = w < 500, h = m ? 460 : 460, bl: [typeof I[0], number, number, number, number][] = [];
    const corta = (l: typeof I, x: number, y: number, W: number, H: number) => { if (!l.length) return; if (l.length === 1) return void bl.push([l[0], x, y, W, H]); const t = l.reduce((s, i) => s + i.v, 0); let ac = 0, n = 0; while (n < l.length - 1 && ac < t * 0.45) ac += l[n++].v; const f = ac / t; if (W >= H) { corta(l.slice(0, n), x, y, W * f, H); corta(l.slice(n), x + W * f, y, W * (1 - f), H); } else { corta(l.slice(0, n), x, y, W, H * f); corta(l.slice(n), x, y + H * f, W, H * (1 - f)); } };
    corta(I, 0, 0, w, h); let g = '';
    for (const [i, x, y, W, H] of bl) { const hv = ((H - 3) * i.d) / i.v, baixo = hv > 64, gr = W > 120 && H > 80, z = gr ? 34 : 20, tz = W > 110 ? 16 : 13, cabe = i.n.length * tz * 0.44 < W - 14 ? i.n : i.n.split(' ')[0], mg = W > 110 ? 11 : 6, yb = baixo ? y + H - 32 : y + z + 4;
      g += R(x + 1.5, y + 1.5, W - 3, H - 3, '#D9DBD8') + R(x + 1.5, y + 1.5 + (H - 3 - hv), W - 3, hv, cor);
      if (H > 44 && cabe.length * tz * 0.44 < W - 6) g += T(x + mg, yb, nf(i.v), z, 800, 'start', baixo ? '#fff' : TINTA) + T(x + mg, yb + 20, cabe, tz, 600, 'start', baixo ? '#fff' : TINTA); }
    return svg(w, h, g, 'Obrigações por credor, com a parte que vence no ano seguinte');
  };
}

export function setas(b: Balanco, cor: string): Desenho {
  const D = b.despesas.filter((d) => d.anterior && d.valor !== null && !/^outros/i.test(d.nome!)).map((d) => ({ n: d.nome!, a: -d.anterior! / 1000, z: -d.valor / 1000 })).sort((p, q) => Math.abs(q.z - q.a) - Math.abs(p.z - p.a)).slice(0, 8), mx = Math.max(...D.flatMap((d) => [d.a, d.z]));
  return (w) => {
    const m = w < 500, rh = m ? 62 : 50, x0 = m ? 34 : 250, x = (v: number) => x0 + (v / mx) * (w - x0 - 46); let g = '';
    D.forEach((d, i) => { const y = (m ? 38 : 26) + i * rh, up = d.z > d.a, f = up ? cor : TINTA, s = up ? 1 : -1, perto = Math.abs(x(d.z) - x(d.a)) < 24;
      g += (m ? T(0, y - 18, d.n, 16, 600) : T(x0 - 30, y + 6, d.n, 18, 600, 'end')) + (perto ? '' : L(x(d.a), y, x(d.z) - s * 8, y, f, 5)) + O(x(d.a), y, 7, '#fff', ` stroke="${f}" stroke-width="3"`) + `<path d="M${x(d.z).toFixed(0)} ${y} l${-s * 17} -11 v22Z" fill="${f}"/>` + T(x(d.a) - s * 14, y + 6, nf(d.a), 16, 500, up ? 'end' : 'start') + T(x(d.z) + s * 8, y + 6, nf(d.z), 18, 800, up ? 'start' : 'end'); });
    return svg(w, D.length * rh + 6, g, `Despesas de ${b.ano - 1} e de ${b.ano}`);
  };
}

export function corrida(dados: { c: Clube; r: number[] }[], anos: number[], fortes: Id[]): Desenho {
  return (w) => {
    const m = w < 500, N = dados.length, rh = m ? 34 : 43, x0 = m ? 42 : 150, x1 = w - (m ? 76 : 232), X = (i: number) => x0 + (i * (x1 - x0)) / (anos.length - 1), Yy = (p: number) => 26 + p * rh, h = 26 + N * rh + 16, pos = (id: Id, i: number) => [...dados].sort((p, q) => q.r[i] - p.r[i]).findIndex((d) => d.c.id === id), k = (X(1) - X(0)) * 0.46; let g = '';
    anos.forEach((a, i) => { if (!m || i % 2 === (anos.length - 1) % 2) g += T(X(i), h - 4, a, m ? 14 : 16, 600, 'middle'); });
    for (const d of [...dados].sort((p, q) => +fortes.includes(p.c.id) - +fortes.includes(q.c.id))) { const f = fortes.includes(d.c.id), p = anos.map((_, i) => [X(i), Yy(pos(d.c.id, i))]); let q = `M${p[0].join(' ')}`; for (let i = 1; i < p.length; i++) q += ` C${p[i - 1][0] + k} ${p[i - 1][1]} ${p[i][0] - k} ${p[i][1]} ${p[i][0]} ${p[i][1]}`; const u = p.at(-1)!, ts = m ? 28 : 38, wt = f ? 800 : 500; g += `<path d="${q}" fill="none" stroke="${f ? d.c.linha : '#D3D5D2'}" stroke-width="${f ? (m ? 5 : 7) : m ? 3 : 4}" stroke-linecap="round"/>` + T(x0 - 12, p[0][1] + 6, m ? d.c.sigla : d.c.nome, m ? 14 : 17, wt, 'end') + camisa(d.c.id, u[0] - (m ? 6 : 8), u[1] - ts / 2, ts) + T(u[0] + ts + (m ? 0 : 2), u[1] + 6, m ? d.c.sigla : `${pos(d.c.id, anos.length - 1) + 1}º  ${d.c.nome}`, m ? 14 : 17, wt); }
    return svg(w, h, g, `Posição em receita de ${anos[0]} a ${anos.at(-1)}`);
  };
}

export function bolso(l: { c: Clube; receita: number; tabela: number }[], ano: number): Desenho {
  const dif = [...l].sort((p, q) => Math.abs(q.receita - q.tabela) - Math.abs(p.receita - p.tabela)).slice(0, 4).map((x) => x.c.id);
  return (w) => {
    const m = w < 500, mx = Math.max(...l.flatMap((x) => [x.receita, x.tabela])), rh = m ? 29 : 37, Yy = (p: number) => 46 + (p - 1) * rh, xa = m ? 72 : 160, xb = w - (m ? 72 : 160), z = m ? 15 : 17; let g = T(xa - 10, 18, 'Receita', z + 1, 700, 'end') + T(xb + 10, 18, m ? 'Tabela' : `Brasileirão ${ano}`, z + 1, 700);
    for (const x of [...l].sort((p, q) => +dif.includes(p.c.id) - +dif.includes(q.c.id))) { const f = dif.includes(x.c.id), cor = f ? (x.tabela < x.receita ? '#1C4DB0' : VERMELHO) : CINZA, wt = f ? 800 : 500, n = m ? x.c.sigla : x.c.nome; g += L(xa, Yy(x.receita), xb, Yy(x.tabela), cor, f ? 6 : 3, ' stroke-linecap="round"') + T(xa - 12, Yy(x.receita) + 6, `${n}  ${x.receita}º`, z, wt, 'end') + T(xb + 12, Yy(x.tabela) + 6, `${x.tabela}º  ${n}`, z, wt); }
    return svg(w, Yy(mx) + 16, g, `Posição em receita e no Brasileirão de ${ano}`);
  };
}

/** Dispersão da página inicial: devolve a moldura e as posições de cada ano, para o botão trocar sem recarregar */
export function dispersao(w: number, dados: Record<number, { c: Clube; t: Temporada }[]>) {
  const m = w < 500, h = m ? 470 : 620, X0 = m ? 40 : 70, X1 = w - (m ? 8 : 20), Y0 = 24, Y1 = h - 56, todos = Object.values(dados).flat(), rx = Math.sqrt(Math.max(...todos.map((d) => d.t.receita)) * 1.1), rn = Math.sqrt(Math.min(...todos.map((d) => d.t.receita)) * 0.8), ry = Math.sqrt(Math.max(...todos.map((d) => d.t.divida)) * 1.08);
  const fx = (v: number) => X0 + ((Math.sqrt(v) - rn) / (rx - rn)) * (X1 - X0), fy = (v: number) => Y1 - (Math.sqrt(Math.max(v, 0)) / ry) * (Y1 - Y0), lim = Math.min(rx, ry) ** 2, ini = rn ** 2, reta = (x: number) => fy(ini) + ((x - fx(ini)) / (fx(lim) - fx(ini))) * (fy(lim) - fy(ini)), ts = m ? 27 : 40, larg = (c: Clube) => (m ? 30 : 24 + c.nome.length * 7.2), alt = m ? 42 : 64;
  let g = `<path d="M${X0} ${fy(ini).toFixed(0)} L${fx(lim).toFixed(0)} ${fy(lim).toFixed(0)} L${fx(lim).toFixed(0)} ${Y0} L${X0} ${Y0}Z" fill="${VERMELHO}" opacity=".13"/>`;
  for (const v of m ? [500, 1000, 2000, 3000] : [250, 500, 1000, 1500, 2000, 2500, 3000]) if (v < rx ** 2) g += L(fx(v), Y0, fx(v), Y1, TINTA, 0.6, ' opacity=".25"') + T(fx(v), Y1 + 20, nf(v), m ? 13 : 15, 500, 'middle');
  for (const v of m ? [100, 500, 1000, 2000, 3000] : [100, 400, 800, 1200, 1600, 2000, 2500, 3000]) if (v < ry ** 2) g += L(X0, fy(v), X1, fy(v), TINTA, 0.6, ' opacity=".25"') + T(X0 - 7, fy(v) + 5, nf(v), m ? 13 : 15, 500, 'end');
  g += L(X0, fy(ini), fx(lim), fy(lim), TINTA, 2.5) + (m ? T(X0 + 6, Y0 + 18, 'Deve mais', 16, 800) + T(X0 + 6, Y0 + 35, 'do que fatura', 16, 800) : T(X0 + 14, Y0 + 28, 'Deve mais do que fatura', 24, 800)) + T(X1 - 6, Y1 - 12, 'Fatura mais do que deve', m ? 16 : 24, 800, 'end') + T(X1, h - 8, 'Receita do ano, R$ milhões', m ? 13 : 15, 600, 'end') + T(0, 12, 'Dívida, R$ milhões', m ? 13 : 15, 600);
  const quadros: Record<number, Record<string, number[]>> = {};
  for (const [a, ds] of Object.entries(dados)) {
    const P = ds.map(({ c, t }) => { const ax = fx(t.receita), ay = fy(t.divida); return { c, ax, ay, x: ax, y: ay, acima: t.divida > t.receita }; });
    for (let it = 0; it < 900; it++) {
      const forca = it < 700 ? 0.02 : 0;
      for (const p of P) { p.x += (p.ax - p.x) * forca; p.y += (p.ay - p.y) * forca; const r = reta(p.x); if (p.acima && p.y > r - alt * 0.56) { p.x -= 1; p.y -= 1; } if (!p.acima && p.y < r + ts * 0.62) { p.x += 1; p.y += 1; } }
      for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const p = P[i], q = P[j], ox = (larg(p.c) + larg(q.c)) / 2 - Math.abs(p.x - q.x), oy = alt - Math.abs(p.y - q.y); if (ox > 0 && oy > 0) { if (ox < oy) { const s = (ox / 4) * (p.x >= q.x ? 1 : -1); p.x += s; q.x -= s; } else { const s = (oy / 4) * (p.y >= q.y ? 1 : -1); p.y += s; q.y -= s; } } }
      for (const p of P) { p.x = Math.min(Math.max(p.x, X0 + larg(p.c) / 2), X1 - larg(p.c) / 2); p.y = Math.min(Math.max(p.y, Y0 + ts * 0.4), Y1 - alt * 0.6); }
    }
    quadros[+a] = Object.fromEntries(P.map((p) => [p.c.id, [p.ax, p.ay, p.x, p.y].map(Math.round)]));
  }
  return { w, h, moldura: g, quadros, ts, z: m ? 13 : 15, sigla: m, halo: halo(AMARELO) };
}
