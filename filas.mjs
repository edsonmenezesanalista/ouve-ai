// Leitura e gravação das filas de linkagem (CSV), usadas pelo robô e pelo site.
import { readFileSync, writeFileSync } from 'node:fs';

export const FILAS = ['fila-linkagem-prioritaria-1985-2018.csv', 'fila-linkagem-2019-2025.csv', 'fila-linkagem-funk-1985-2013.csv', 'fila-linkagem-freestyle-1985-1995.csv', 'fila-linkagem-samba-anos80.csv', 'fila-linkagem-1965-1984.csv']
  .map(nome => new URL(`./dados/${nome}`, import.meta.url));

// "prioritaria-1985-2018", "2019-2025"…: identifica a fila na página de revisão
export const nomeFila = f => f.pathname.split('/').pop().replace(/^fila-linkagem-|\.csv$/g, '');

function campos(linha) {
  const vals = []; let atual = '', aspas = false;
  for (let i = 0; i < linha.length; i++) {
    const c = linha[i];
    if (aspas && c === '"' && linha[i + 1] === '"') { atual += '"'; i++; }
    else if (c === '"') aspas = !aspas;
    else if (c === ',' && !aspas) { vals.push(atual); atual = ''; }
    else atual += c;
  }
  return [...vals, atual];
}

export function ler(arquivo) {
  const [cab, ...linhas] = readFileSync(arquivo, 'utf8').replace(/^\uFEFF/, '').trim().split(/\r?\n/).map(campos);
  return linhas.map(v => Object.fromEntries(cab.map((k, i) => [k, v[i] ?? ''])));
}

const esc = v => /[",\n]/.test(v) ? '"' + v.replaceAll('"', '""') + '"' : v;

export function salvar(arquivo, linhas) {
  const cab = Object.keys(linhas[0]);
  writeFileSync(arquivo, [cab, ...linhas.map(l => cab.map(k => l[k]))].map(v => v.map(esc).join(',')).join('\n') + '\n');
}
