import { CLUBES } from '../lib/clubes';
import { TEMPORADAS } from '../lib/dados';
export const GET = () => new Response(['clube,ano,receita_milhoes,receita_sem_venda_de_jogadores,custo_do_futebol,resultado,divida,origem', ...CLUBES.flatMap((c) => TEMPORADAS[c.id].map((t) => [c.nome, t.ano, t.receita, t.semVendas, t.custo, t.resultado, t.divida, t.origem].join(',')))].join('\n') + '\n', { headers: { 'Content-Type': 'text/csv; charset=utf-8' } });
