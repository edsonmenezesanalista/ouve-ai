#!/usr/bin/env node
// Aplica nas filas as decisões da página docs/revisar.html (chegam pelo aviso no GitHub):
//   certa <fila>/<ordem> <vídeo>   aprova o vídeo que o robô achou
//   link <fila>/<ordem> <vídeo>    usa outro vídeo, escolhido pelo dono
//   errada <fila>/<ordem>          recusa; a música volta a abrir a busca do YouTube
// Só mexe em música que ainda está em "revisar" ou "nao_encontrado".
import { pathToFileURL } from 'node:url';
import { writeFileSync } from 'node:fs';
import { FILAS, ler, nomeFila, salvar } from './filas.mjs';

export function aplicar(texto, filas = FILAS) {
  const dados = new Map(filas.map(f => [nomeFila(f), { f, linhas: ler(f), mudou: false }]));
  const conta = { certa: 0, link: 0, errada: 0 }, ignoradas = [];
  for (const linha of texto.split(/\r?\n/)) {
    const m = linha.match(/^(certa|link|errada) ([a-z0-9-]+)\/(\d+)(?: ([\w-]{11}))?(?: \||$)/);
    if (!m) continue;
    const [, acao, fila, ordem, video] = m, alvo = dados.get(fila);
    const l = alvo?.linhas.find(x => x.ordem_fila === ordem);
    const vale = l && ['revisar', 'nao_encontrado'].includes(l.status_link)
      && (acao === 'errada' || video) && (acao !== 'certa' || l.youtube_id === video);
    if (!vale) { ignoradas.push(`${acao} ${fila}/${ordem}`); continue; }
    if (acao === 'errada') Object.assign(l, { youtube_id: '', canal: '', status_link: 'nao_encontrado' });
    else Object.assign(l, { youtube_id: video, status_link: 'linkado' }, acao === 'link' && { canal: 'escolhido pelo dono' });
    alvo.mudou = true; conta[acao]++;
  }
  for (const d of dados.values()) if (d.mudou) salvar(d.f, d.linhas);
  return { conta, ignoradas };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { conta, ignoradas } = aplicar(process.env.DECISOES || '');
  const resumo = `Pronto! Aprovadas: ${conta.certa}. Com outro link: ${conta.link}. Recusadas: ${conta.errada}.`
    + (ignoradas.length ? ` Já resolvidas ou inválidas, sem mudança: ${ignoradas.length}.` : '')
    + ' O site se atualiza em cerca de 2 minutos.';
  writeFileSync('resumo-revisao.txt', resumo); console.log(resumo, ignoradas);
}
