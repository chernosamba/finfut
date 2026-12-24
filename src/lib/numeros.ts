export const nf = (v: number, d = 0) => { const r = +Math.abs(v).toFixed(d); return (v < 0 && r !== 0 ? '−' : '') + r.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: 'always' as any }); };
/** R$ 288 milhões, R$ 1,1 bilhão */
export const reais = (v: number) => { const a = Math.abs(v); return a >= 999.5 ? `R$ ${nf(a / 1000, 1).replace(/,0$/, '')} ${a >= 1950 ? 'bilhões' : 'bilhão'}` : `R$ ${nf(a)} ${Math.round(a) === 1 || Math.round(a) === 0 ? 'milhão' : 'milhões'}`; };
const E = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze'];
export const extenso = (n: number) => E[n] ?? String(n);
export const maiuscula = (s: string) => s[0].toUpperCase() + s.slice(1);
