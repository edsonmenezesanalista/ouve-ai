#!/usr/bin/env node
// Atualiza os dados de docs/index.html a partir das filas:  node gerar_site.mjs
// Entram as 20 primeiras de cada ano. Só "linkado" leva o vídeo (campo y); as
// outras mantêm o link de busca. i=1: artista em dados/artistas-internacionais.txt.
import { readFileSync, writeFileSync } from 'node:fs';
import { FILAS, ler } from './filas.mjs';

const PAGINA = new URL('./docs/index.html', import.meta.url);
const internacionais = new Set(readFileSync(new URL('./dados/artistas-internacionais.txt', import.meta.url), 'utf8').split(/\r?\n/));

const musicas = FILAS.flatMap(ler).filter(l => +l.posicao <= 20)
  .sort((x, y) => x.ano - y.ano || x.posicao - y.posicao)
  .map(l => ({ a: +l.ano, p: +l.posicao, t: l.titulo, ar: l.artista,
    ...(internacionais.has(l.artista) && { i: 1 }),
    ...(l.status_link === 'linkado' && l.youtube_id && { y: l.youtube_id }) }));

const pagina = readFileSync(PAGINA, 'utf8');
const bloco = /const D=\[.*?\];let T/s;
if (!bloco.test(pagina)) throw new Error('Não achei o bloco de dados (const D=[...]) em docs/index.html.');
const dados = JSON.stringify(musicas).replaceAll('</', '<\\/');
writeFileSync(PAGINA, pagina.replace(bloco, () => `const D=${dados};let T`));
console.log(`Site atualizado: ${musicas.length} músicas, ${musicas.filter(m => m.y).length} tocam na página.`);
