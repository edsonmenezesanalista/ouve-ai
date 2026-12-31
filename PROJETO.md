# Parada Retrô — projeto (nome escolhido em 31/12/2026; antes, "Ouve Aí")

Site brasileiro estilo The Nostalgia Machine, público principal 30–50 anos.
Primeiro projeto conjunto Edson + Muse. Decisões do Edson (26/12/2026):

- Recorte inicial de linkagem: **1985 em diante**, priorizando o que o
  público mais jovem ouve. Não linkar as 2.700 músicas de início.
- **Nada explícito sobre "juventude" na interface** — sem texto explicando
  o algoritmo. O site oferece a nostalgia automaticamente; no máximo um
  botão/opção "nostalgia". O impacto vem da experiência, não da explicação.
- Fluxo: usuário pode deixar por conta do site (algoritmo entrega as
  músicas certas para a idade dele) ou explorar: pensar num ano da vida,
  escolher ano e gênero, ver listagem e tocar.
- Antes: escolher nacional/internacional; idade informada alimenta o
  algoritmo silenciosamente; 3 primeiras músicas = mais famosas da
  janela de juventude (impacto), depois aleatório ponderado.
- Playlists do usuário (festa, jantar, treino) ou sugestão do algoritmo.
- Hospedagem grátis no GitHub Pages; domínio próprio só depois, se vingar.
- Nome "Ouve Aí" (ideia do Edson) tem colisão: app Ouve Aí FM e domínio
  ouveai.com.br em uso por streaming de rádios. Complemento a decidir:
  Nostalgia / Juventude / slogan "as músicas da sua juventude".

## Base de dados
- `dados/musicas-1965-2018.csv` — 2.700 músicas, 50/ano, nível de
  confiança (MEDIDO/RECONSTRUIDO/ESTIMATIVA) e fonte por linha.
- `dados/fila-linkagem-prioritaria-1985-2018.csv` — fila de linkagem
  YouTube, top 10/ano = 340 músicas (lote de impacto).
- `linkar_youtube.py` + `COMO-LIGAR-CHAVE-YOUTUBE.md` — robô de linkagem
  via API oficial (cota ~100 buscas/dia; lote de impacto ~4 dias).
- Pendente na base: campos nacional/internacional e gênero por música.

## Regras honestas
- Anúncio do YouTube não se remove legitimamente; player oficial limpo.
- Selo de confiança por ano como diferencial (a decidir exibição).
- Chave da API criada pelo Edson na conta Google dele; senha nunca no chat.
