#!/usr/bin/env node
// Linka músicas das filas aos vídeos do YouTube (API oficial, zero dependências).
//   node linkar.mjs 100
// Chave: variável YOUTUBE_API_KEY, arquivo .env local ou secret do GitHub.
// Só busca o que está "pendente": o que já foi buscado não gasta cota de novo.
// Ordem: top 10 de cada ano, depois 11–20 (o que o site mostra), depois os
// funks, freestyles e sambas da busca por gênero, depois o resto e, por último, 1965–1984 (só aparecem na busca por artista); dentro de cada
// etapa, a ordem_fila das filas (2019–2025 entra junto com 1985–2018).
import { pathToFileURL } from 'node:url';
import { FILAS, ler, salvar } from './filas.mjs';

const normalizar = s => s.replace(/&#39;|’/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&')
  .normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase();
const compacto = s => normalizar(s).replace(/[^\p{L}\p{N}]/gu, '');
// "(Ao Vivo)", "(Heaven Came Down)" etc. não precisam aparecer no título do vídeo
const nucleo = titulo => compacto(titulo.replace(/\([^)]*\)/g, '')) || compacto(titulo);
const nomes = artista => [artista, ...artista.split(/,|&| e | feat\.? | part\.? /i)]
  .map(compacto).filter(n => n.length > 1);

function analisar(item, artista, titulo) {
  const canal = normalizar(item.snippet.channelTitle), nome = normalizar(item.snippet.title);
  const tem = texto => nomes(artista).some(n => compacto(texto).includes(n));
  const pedido = normalizar(titulo);
  return {
    titulo: compacto(nome).includes(nucleo(titulo)),
    artistaNoNome: tem(nome), artistaNoCanal: tem(canal),
    canalOficial: /vevo|official|oficial|- topic/.test(canal),
    clipe: /official|oficial|clipe|lyric/.test(nome),
    aoVivo: /ao vivo|\blive\b/.test(nome) && !/ao vivo|\blive\b/.test(pedido),
    versao: /cover|karaoke|remix/.test(nome) && !/cover|karaoke|remix/.test(pedido),
  };
}

export function pontuar(item, artista, titulo) {
  const a = analisar(item, artista, titulo);
  return 50 * a.canalOficial + 50 * a.artistaNoCanal + 30 * a.titulo + 20 * a.artistaNoNome
    + 10 * a.clipe - 40 * a.aoVivo - 80 * a.versao;
}

// "linkado" = música certa, artista certo e canal oficial; na dúvida, "revisar".
export function classificar(item, artista, titulo) {
  const a = analisar(item, artista, titulo);
  return a.titulo && !a.versao && (a.artistaNoNome || a.artistaNoCanal) && (a.canalOficial || a.artistaNoCanal)
    ? 'linkado' : 'revisar';
}

async function buscar(chave, artista, titulo) {
  const params = new URLSearchParams({ part: 'snippet', type: 'video', maxResults: '5',
    videoEmbeddable: 'true', videoSyndicated: 'true', q: `${artista} ${titulo} official` });
  const r = await fetch(`https://www.googleapis.com/youtube/v3/search?${params}`,
    { headers: { 'X-Goog-Api-Key': chave }, signal: AbortSignal.timeout(30000) });
  const corpo = await r.json();
  if (r.ok) return corpo.items || [];
  const motivo = corpo.error?.errors?.[0]?.reason || '';
  throw Object.assign(new Error(`HTTP ${r.status} ${motivo}`),
    { cota: r.status === 429 || /quota|rateLimit/i.test(motivo) });
}

// 0 = top 10, 1 = posições 11–20 (completam o site), 2 = funk, freestyle e samba das buscas, 3 = o resto, 4 = 1965–1984
const etapa = l => l.genero ? 2 : l.ano < 1985 ? 4 : l.posicao > 20 ? 3 : +(l.posicao > 10);

export async function rodar({ limite, chave, filas = FILAS, busca = buscar }) {
  const dados = filas.map(ler);
  const pendentes = dados.flatMap((linhas, f) => linhas.filter(l => l.status_link === 'pendente').map(l => ({ l, f })))
    .sort((a, b) => etapa(a.l) - etapa(b.l) || a.l.ordem_fila - b.l.ordem_fila);
  const total = {}; let erro = null;
  for (const [i, { l, f }] of pendentes.slice(0, limite).entries()) {
    let itens;
    try { itens = await busca(chave, l.artista, l.titulo); }
    catch (e) { erro = e; console.log(`Parando (${e.message}). Progresso salvo.`); break; }
    if (itens.length) {
      const melhor = itens.reduce((a, b) => pontuar(b, l.artista, l.titulo) > pontuar(a, l.artista, l.titulo) ? b : a);
      l.youtube_id = melhor.id.videoId;
      l.canal = melhor.snippet.channelTitle;
      l.status_link = classificar(melhor, l.artista, l.titulo);
    } else l.status_link = 'nao_encontrado';
    salvar(filas[f], dados[f]);
    total[l.status_link] = (total[l.status_link] || 0) + 1;
    console.log(`[${i + 1}] ${l.ano} ${l.artista} - ${l.titulo} -> ${l.status_link}`);
  }
  console.log('Resultado do lote:', JSON.stringify(total));
  return erro;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try { process.loadEnvFile(new URL('./.env', import.meta.url)); } catch { /* sem .env */ }
  const chave = process.env.YOUTUBE_API_KEY?.trim();
  if (!chave) { console.error('Defina YOUTUBE_API_KEY (veja COMO-LIGAR-CHAVE-YOUTUBE.md).'); process.exit(1); }
  const erro = await rodar({ limite: Number(process.argv[2] || 100), chave });
  if (erro && !erro.cota) process.exitCode = 1; // cota esgotada é normal; chave inválida ou rede, não
}
