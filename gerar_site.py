#!/usr/bin/env python3
"""
Atualiza os dados de docs/index.html a partir da fila de linkagem.

    python gerar_site.py

Entram as 20 primeiras de cada ano. Só músicas com status "linkado" levam o
vídeo (campo y); as outras continuam com o link de busca no YouTube.
Artistas em dados/artistas-internacionais.txt recebem i=1; o resto é nacional.
"""
import csv
import json
import re
from pathlib import Path

RAIZ = Path(__file__).parent
FILA = RAIZ / "dados" / "fila-linkagem-prioritaria-1985-2018.csv"
INTERNACIONAIS = RAIZ / "dados" / "artistas-internacionais.txt"
PAGINA = RAIZ / "docs" / "index.html"
POR_ANO = 20


def main() -> None:
    internacionais = set(INTERNACIONAIS.read_text(encoding="utf-8").splitlines())
    with open(FILA, encoding="utf-8", newline="") as f:
        linhas = [l for l in csv.DictReader(f) if int(l["posicao"]) <= POR_ANO]
    linhas.sort(key=lambda l: (int(l["ano"]), int(l["posicao"])))

    musicas = []
    for l in linhas:
        m = {"a": int(l["ano"]), "p": int(l["posicao"]), "t": l["titulo"], "ar": l["artista"]}
        if l["artista"] in internacionais:
            m["i"] = 1
        if l["status_link"] == "linkado" and l["youtube_id"]:
            m["y"] = l["youtube_id"]
        musicas.append(m)

    dados = json.dumps(musicas, ensure_ascii=False).replace("</", "<\\/")
    pagina = PAGINA.read_text(encoding="utf-8")
    nova, trocas = re.subn(r"const D=\[.*?\];let T", lambda _: f"const D={dados};let T", pagina, flags=re.S)
    if trocas != 1:
        raise SystemExit("Não achei o bloco de dados (const D=[...]) em docs/index.html.")
    PAGINA.write_text(nova, encoding="utf-8", newline="\n")
    tocaveis = sum("y" in m for m in musicas)
    print(f"Site atualizado: {len(musicas)} músicas, {tocaveis} tocam na página.")


if __name__ == "__main__":
    main()
