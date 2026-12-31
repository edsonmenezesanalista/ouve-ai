#!/usr/bin/env node
// Confere se os vídeos já ligados continuam tocando no site:  node vigia.mjs
// Saiu do ar, ficou privado ou proibiu tocar fora do YouTube: volta para "pendente",
// e o robô procura outro. Bloqueado no Brasil ou só para maiores: vai para "revisar",
// porque a busca do robô acharia o mesmo vídeo de novo.
// Gasta 1 ponto da cota a cada 50 vídeos (uma busca gasta bem mais).
import { pathToFileURL } from 'node:url';
import { FILAS, ler, salvar } from './filas.mjs';

async function consultar(chave, ids) {
  const params = new URLSearchParams({ part: 'status,contentDetails', maxResults: '50', id: ids.join(',') });
  const r = await fetch(`https://www.googleapis.com/youtube/v3/videos?${params}`,
    { headers: { 'X-Goog-Api-Key': chave }, signal: AbortSignal.timeout(30000) });
  const corpo = await r.json();
  if (!r.ok) throw new Error(`HTTP ${r.status} ${corpo.error?.errors?.[0]?.reason || ''}`);
  return corpo.items || [];
}

export function diagnosticar(v) {
  if (!v) return ['pendente', 'fora do ar'];
  if (v.status?.privacyStatus === 'private') return ['pendente', 'privado'];
  if (v.status?.embeddable === false) return ['pendente', 'não toca fora do YouTube'];
  const r = v.contentDetails?.regionRestriction;
  if (r?.blocked?.includes('BR') || (r?.allowed && !r.allowed.includes('BR'))) return ['revisar', 'bloqueado no Brasil'];
  if (v.contentDetails?.contentRating?.ytRating === 'ytAgeRestricted') return ['revisar', 'só para maiores'];
  return null;
}

export async function vigiar({ chave, filas = FILAS, consulta = consultar }) {
  const dados = filas.map(ler);
  const ligadas = dados.flat().filter(l => l.status_link === 'linkado' && l.youtube_id);
  const ids = [...new Set(ligadas.map(l => l.youtube_id))], achados = new Map();
  for (let i = 0; i < ids.length; i += 50) for (const v of await consulta(chave, ids.slice(i, i + 50))) achados.set(v.id, v);
  const ruins = ligadas.map(l => [l, diagnosticar(achados.get(l.youtube_id))]).filter(([, d]) => d);
  console.log(`Vigia: ${ligadas.length} músicas conferidas, ${ruins.length} com problema.`);
  // Muitas de uma vez é sinal de falha na consulta, não de vídeos caídos.
  if (ruins.length > Math.max(10, ligadas.length * 0.1)) {
    console.log('::warning::Vigia: problemas demais de uma vez; nada foi alterado.'); return 0;
  }
  for (const [l, [status, motivo]] of ruins) {
    console.log(`${l.ano} ${l.artista} - ${l.titulo}: ${motivo} -> ${status}`);
    l.status_link = status;
    if (status === 'pendente') { l.youtube_id = ''; l.canal = ''; }
  }
  filas.forEach((f, i) => { if (ruins.some(([l]) => dados[i].includes(l))) salvar(f, dados[i]); });
  return ruins.length;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try { process.loadEnvFile(new URL('./.env', import.meta.url)); } catch { /* sem .env */ }
  const chave = process.env.YOUTUBE_API_KEY?.trim();
  if (!chave) { console.error('Defina YOUTUBE_API_KEY.'); process.exit(1); }
  try { await vigiar({ chave }); }
  catch (e) { console.log(`::warning::Vigia não conferiu hoje (${e.message}). Nada foi alterado.`); }
}
