#!/usr/bin/env node
// Atualiza os dados de docs/index.html a partir das filas:  node gerar_site.mjs
// Entram as 20 primeiras de cada ano. Só "linkado" leva o vídeo (campo y); as
// outras mantêm o link de busca. i=1: internacional, conforme
// dados/classificacao-nacional-internacional.csv (uma linha por música do site).
import { readFileSync, writeFileSync } from 'node:fs';
import { FILAS, ler } from './filas.mjs';

const PAGINA = new URL('./docs/index.html', import.meta.url);
const chave = l => `${l.ano}|${l.titulo}|${l.artista}`;
const origem = new Map(ler(new URL('./dados/classificacao-nacional-internacional.csv', import.meta.url)).map(l => [chave(l), l.origem]));

const musicas = FILAS.flatMap(ler).filter(l => +l.posicao <= 20)
  .sort((x, y) => x.ano - y.ano || x.posicao - y.posicao)
  .map(l => ({ a: +l.ano, p: +l.posicao, t: l.titulo, ar: l.artista,
    ...(origem.get(chave(l)) === 'internacional' && { i: 1 }),
    ...(l.status_link === 'linkado' && l.youtube_id && { y: l.youtube_id }) }));

const semOrigem = FILAS.flatMap(ler).filter(l => +l.posicao <= 20 && !origem.has(chave(l)));
if (semOrigem.length) throw new Error(`Sem classificação: ${semOrigem.map(chave).join('; ')}`);

const pagina = readFileSync(PAGINA, 'utf8');
const bloco = /const D=\[.*?\];let T/s;
if (!bloco.test(pagina)) throw new Error('Não achei o bloco de dados (const D=[...]) em docs/index.html.');
const dados = JSON.stringify(musicas).replaceAll('</', '<\\/');
writeFileSync(PAGINA, pagina.replace(bloco, () => `const D=${dados};let T`));
console.log(`Site atualizado: ${musicas.length} músicas, ${musicas.filter(m => m.y).length} tocam na página.`);
