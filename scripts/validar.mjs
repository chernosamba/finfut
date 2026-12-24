import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { parse } from 'yaml';
import { conferir, CLUBES } from './regras.mjs';

let falhas = 0;
const raiz = 'dados/balancos';
for (const pasta of readdirSync(raiz)) for (const arquivo of readdirSync(`${raiz}/${pasta}`).filter((f) => f.endsWith('.md'))) {
  const nome = `${raiz}/${pasta}/${arquivo}`, texto = readFileSync(nome, 'utf8');
  let b, erros = [], avisos = [];
  if (/^[^#\n]*(?:valor|anterior|vence):\s*-?\d{1,3}(?:\.\d{3})+\b/m.test(texto)) erros.push('há número com ponto de milhar. Escreva 1085035, sem ponto');
  try { b = parse(texto.split(/^---\s*$/m)[1] ?? ''); const r = conferir(b, { pasta, arquivo }); erros.push(...r.erros); avisos = r.avisos; }
  catch (x) { erros.push(`não consegui ler o cabeçalho: ${x.message.split('\n')[0]}`); }
  console.log(`\n${nome}: ${erros.length ? `${erros.length} erro(s)` : 'fecha'}`);
  erros.forEach((m) => console.log(`  ERRO  ${m}`)); avisos.forEach((m) => console.log(`  aviso ${m}`));
  falhas += erros.length;
}
for (const [arq, colunas] of [['levantamento', 8], ['fontes-de-receita', 4], ['brasileirao', 4]]) {
  readFileSync(`dados/${arq}.csv`, 'utf8').trim().split('\n').slice(1).forEach((l, i) => {
    const c = l.split(',');
    if (c.length !== colunas || !CLUBES.includes(c[0]) || c.slice(arq === 'fontes-de-receita' ? 3 : 1).some((v) => v !== '' && Number.isNaN(+v))) { console.log(`  ERRO  dados/${arq}.csv, linha ${i + 2}: "${l}"`); falhas++; }
  });
}
for (const arq of ['historias', 'correcoes']) if (existsSync(`dados/${arq}.yml`)) try { parse(readFileSync(`dados/${arq}.yml`, 'utf8')); } catch (x) { console.log(`  ERRO  dados/${arq}.yml: ${x.message.split('\n')[0]}`); falhas++; }
console.log(falhas ? `\n${falhas} erro(s). O site não será publicado até corrigir.` : '\nTudo certo com os dados.');
process.exit(falhas ? 1 : 0);
