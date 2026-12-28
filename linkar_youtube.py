#!/usr/bin/env python3
"""
Linka as músicas da fila prioritária aos vídeos do YouTube (API oficial).

Pré-requisito: chave da YouTube Data API v3 (grátis, cota diária).
    export YOUTUBE_API_KEY="sua-chave"
    python3 linkar_youtube.py            # processa até acabar a cota do dia
    python3 linkar_youtube.py 50         # no máximo 50 músicas

Cota: cada busca custa 100 unidades; cota padrão = 10.000/dia (~100 buscas).
O script salva o progresso na própria fila (status_link) e pode ser rodado
de novo no dia seguinte — ele continua de onde parou, sem gastar cota à toa.

Pontuação do candidato (clipe/lyric oficial primeiro):
  +50 canal oficial/VEVO/Topic do artista   +30 título contém a música
  +20 título contém o artista               +10 "official"/"oficial"/"clipe"
  -40 show ao vivo, cover, karaokê, remix
Remix, ou vídeo cujo título não contém a música, vai sempre para "revisar".
Só aceita vídeo que permite incorporar (embeddable) no site.
"""
import csv
import html
import json
import os
import sys
import unicodedata
import urllib.parse
import urllib.request
from pathlib import Path

FILA = Path(__file__).parent / "dados" / "fila-linkagem-prioritaria-1985-2018.csv"
API = "https://www.googleapis.com/youtube/v3/search"


def ler_chave() -> str:
    """Variável de ambiente ou, se não houver, o arquivo .env local."""
    chave = os.environ.get("YOUTUBE_API_KEY", "").strip()
    env = Path(__file__).parent / ".env"
    if not chave and env.exists():
        for linha in env.read_text(encoding="utf-8-sig").splitlines():
            nome, _, valor = linha.partition("=")
            if nome.strip() == "YOUTUBE_API_KEY":
                chave = valor.strip().strip("\"'")
    return chave


def normalizar(texto: str) -> str:
    """Minúsculas, sem acento e com apóstrofo simples, para comparar títulos."""
    texto = unicodedata.normalize("NFKD", texto.replace("’", "'").lower())
    return "".join(c for c in texto if not unicodedata.combining(c))


def buscar(chave: str, artista: str, titulo: str) -> list[dict]:
    params = urllib.parse.urlencode({
        "key": chave, "part": "snippet", "type": "video",
        "maxResults": 5, "videoEmbeddable": "true",
        "q": f"{artista} {titulo} official",
    })
    with urllib.request.urlopen(f"{API}?{params}", timeout=30) as r:
        return json.load(r).get("items", [])


def pontuar(item: dict, artista: str, titulo: str) -> int:
    sn = item["snippet"]
    canal, nome = normalizar(sn["channelTitle"]), normalizar(html.unescape(sn["title"]))
    artista, titulo = normalizar(artista), normalizar(titulo)
    pontos = 0
    if any(x in canal for x in ("vevo", "official", "oficial", "- topic")):
        pontos += 50
    if artista in canal:
        pontos += 50
    if titulo in nome:
        pontos += 30
    if artista in nome:
        pontos += 20
    if any(x in nome for x in ("official", "oficial", "clipe", "lyric")):
        pontos += 10
    if any(x in nome for x in ("ao vivo", "live", "cover", "karaoke", "remix")):
        pontos -= 40
    return pontos


def classificar(item: dict, artista: str, titulo: str) -> str:
    nome = normalizar(html.unescape(item["snippet"]["title"]))
    certo = (normalizar(titulo) in nome and "remix" not in nome
             and pontuar(item, artista, titulo) >= 60)
    return "linkado" if certo else "revisar"


def salvar(linhas: list[dict]) -> None:
    with open(FILA, "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=list(linhas[0].keys()))
        w.writeheader()
        w.writerows(linhas)


def main() -> None:
    chave = ler_chave()
    if not chave:
        sys.exit("Defina YOUTUBE_API_KEY (veja COMO-LIGAR-CHAVE-YOUTUBE.md).")
    limite = int(sys.argv[1]) if len(sys.argv) > 1 else 100
    with open(FILA, encoding="utf-8", newline="") as f:
        linhas = list(csv.DictReader(f))
    feitas = 0
    for linha in linhas:
        if feitas >= limite:
            break
        if linha["status_link"] != "pendente":  # já buscada: não gasta cota de novo
            continue
        try:
            itens = buscar(chave, linha["artista"], linha["titulo"])
        except Exception as e:  # cota acabou ou rede caiu: salva e para
            print(f"Parando ({e}). Progresso salvo; rode de novo depois.")
            break
        if itens:
            melhor = max(itens, key=lambda i: pontuar(i, linha["artista"], linha["titulo"]))
            linha["youtube_id"] = melhor["id"]["videoId"]
            linha["canal"] = melhor["snippet"]["channelTitle"]
            linha["status_link"] = classificar(melhor, linha["artista"], linha["titulo"])
        else:
            linha["status_link"] = "nao_encontrado"
        feitas += 1
        salvar(linhas)
        print(f"[{feitas}] {linha['ano']} {linha['artista']} - {linha['titulo']} -> {linha['status_link']}")
    print(f"{feitas} músicas processadas. Fila atualizada em {FILA.name}")


if __name__ == "__main__":
    main()
