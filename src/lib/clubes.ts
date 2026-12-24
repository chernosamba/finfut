// Ordem alfabética. campo: cor cheia da página; linha: cor em gráficos sobre branco; roteiro: ordem dos gráficos.
export type Id = 'atletico-mg' | 'botafogo' | 'corinthians' | 'cruzeiro' | 'flamengo' | 'fluminense' | 'gremio' | 'internacional' | 'palmeiras' | 'santos' | 'sao-paulo' | 'vasco';
export interface Clube { id: Id; nome: string; sigla: string; campo: string; linha: string; tom: 'preto' | 'vermelho' | 'azul' | 'verde'; roteiro: string[] }
const c = (id: Id, nome: string, sigla: string, campo: string, linha: string, tom: Clube['tom'], roteiro: string): Clube => ({ id, nome, sigla, campo, linha, tom, roteiro: roteiro.split(' ') });
export const CLUBES: Clube[] = [
  c('atletico-mg', 'Atlético-MG', 'CAM', '#15181B', '#15181B', 'preto', 'trajetoria fluxo custo posicao area resultado bolas'),
  c('botafogo', 'Botafogo', 'BOT', '#15181B', '#4A4F54', 'preto', 'custo trajetoria bolas posicao resultado area'),
  c('corinthians', 'Corinthians', 'COR', '#15181B', '#15181B', 'preto', 'fluxo resultado posicao custo bolas area'),
  c('cruzeiro', 'Cruzeiro', 'CRU', '#1C4DB0', '#1C4DB0', 'azul', 'area custo trajetoria posicao resultado bolas'),
  c('flamengo', 'Flamengo', 'FLA', '#C4161C', '#C4161C', 'vermelho', 'trajetoria posicao area resultado custo bolas'),
  c('fluminense', 'Fluminense', 'FLU', '#7B1338', '#7B1338', 'vermelho', 'posicao bolas resultado trajetoria custo area'),
  c('gremio', 'Grêmio', 'GRE', '#17699B', '#1F86C2', 'azul', 'area resultado custo trajetoria posicao bolas'),
  c('internacional', 'Internacional', 'INT', '#C81E2A', '#D51F2B', 'vermelho', 'fluxo trajetoria bolas posicao custo area'),
  c('palmeiras', 'Palmeiras', 'PAL', '#17703C', '#17703C', 'verde', 'fluxo resultado posicao trajetoria custo area'),
  c('santos', 'Santos', 'SAN', '#15181B', '#7C8286', 'preto', 'custo fluxo resultado posicao trajetoria bolas'),
  c('sao-paulo', 'São Paulo', 'SAO', '#D0021B', '#D0021B', 'vermelho', 'criterios areas credores setas posicao resultado trajetoria bolas custo area'),
  c('vasco', 'Vasco', 'VAS', '#15181B', '#15181B', 'preto', 'trajetoria posicao fluxo custo area bolas'),
];
export const clube = (id: string) => CLUBES.find((x) => x.id === id)!;
export const CLASSICOS: [string, Id, Id][] = [
  ['Choque-Rei', 'sao-paulo', 'palmeiras'], ['Dérbi Paulista', 'corinthians', 'palmeiras'], ['Majestoso', 'corinthians', 'sao-paulo'], ['Fla-Flu', 'flamengo', 'fluminense'],
  ['Clássico dos Milhões', 'flamengo', 'vasco'], ['Grenal', 'gremio', 'internacional'], ['Clássico Mineiro', 'atletico-mg', 'cruzeiro'], ['Clássico da Amizade', 'botafogo', 'vasco'],
];
