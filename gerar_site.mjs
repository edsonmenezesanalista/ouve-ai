#!/usr/bin/env node
// Atualiza os dados de docs/index.html a partir das filas:  node gerar_site.mjs
// Entram as 20 primeiras de cada ano, de 1985 em diante. Só "linkado" leva o vídeo (campo y); as
// outras mantêm o link de busca. i=1: internacional; g: gênero, conforme
// dados/classificacao-generos.csv (uma linha por música do site).
// MAIS leva o resto da base (1965 em diante, 50 por ano) e os funks, freestyles e sambas das buscas
// (p acima de 100: fora da parada). Só as buscas usam, para não mudar as playlists;
// a de gênero mostra os que têm g.
import { readFileSync, writeFileSync } from 'node:fs';
import { FILAS, ler, nomeFila } from './filas.mjs';

const PAGINA = new URL('./docs/index.html', import.meta.url);
const chave = l => `${l.ano}|${l.titulo}|${l.artista}`;
const classe = new Map(ler(new URL('./dados/classificacao-generos.csv', import.meta.url)).map(l => [chave(l), l]));

const doSite = FILAS.flatMap(ler).filter(l => !l.genero && +l.ano >= 1985 && +l.posicao <= 20);
const semClasse = doSite.filter(l => !classe.get(chave(l))?.genero);
if (semClasse.length) throw new Error(`Sem classificação: ${semClasse.map(chave).join('; ')}`);

const musicas = doSite
  .sort((x, y) => x.ano - y.ano || x.posicao - y.posicao)
  .map(l => ({ a: +l.ano, p: +l.posicao, t: l.titulo, ar: l.artista,
    g: classe.get(chave(l)).genero,
    ...(classe.get(chave(l)).origem === 'internacional' && { i: 1 }),
    ...(l.status_link === 'linkado' && l.youtube_id && { y: l.youtube_id }) }));

const BASE = ['musicas-1965-2018.csv', 'musicas-2019-2025.csv'].map(n => new URL(`./dados/${n}`, import.meta.url));
const video = new Map(FILAS.flatMap(ler).filter(l => l.status_link === 'linkado' && l.youtube_id).map(l => [chave(l), l.youtube_id]));
const mais = [...BASE.flatMap(ler).filter(l => +l.ano < 1985 || +l.posicao > 20), ...FILAS.flatMap(ler).filter(l => l.genero)]
  .map(l => ({ l, g: l.genero || classe.get(chave(l))?.genero }))
  .map(({ l, g }) => ({ a: +l.ano, p: +l.posicao + (l.genero ? 100 : 0), t: l.titulo, ar: l.artista, ...(g && { g }), ...(l.origem === 'internacional' && { i: 1 }), ...(video.has(chave(l)) && { y: video.get(chave(l)) }) }));

const pagina = readFileSync(PAGINA, 'utf8');
const bloco = /const D=\[.*?\];let T/s;
if (!bloco.test(pagina)) throw new Error('Não achei o bloco de dados (const D=[...]) em docs/index.html.');
const json = l => JSON.stringify(l).replaceAll('</', '<\\/');
writeFileSync(PAGINA, pagina.replace(bloco, () => `const D=${json(musicas)},\nMAIS=${json(mais)};let T`));
console.log(`Site atualizado: ${musicas.length} músicas, ${musicas.filter(m => m.y).length} tocam na página; busca por artista em ${musicas.length + mais.length}.`);

// O que espera a decisão do dono em docs/revisar.html
const revisar = FILAS.flatMap(f => ler(f).filter(l => ['revisar', 'nao_encontrado'].includes(l.status_link))
  .map(l => ({ k: `${nomeFila(f)}/${l.ordem_fila}`, a: +l.ano, t: l.titulo, ar: l.artista,
    ...(l.status_link === 'revisar' && { y: l.youtube_id, c: l.canal }) })));
writeFileSync(new URL('./docs/revisar.json', import.meta.url), JSON.stringify(revisar) + '\n');
console.log(`Para revisar: ${revisar.filter(r => r.y).length}; sem vídeo: ${revisar.filter(r => !r.y).length}.`);
