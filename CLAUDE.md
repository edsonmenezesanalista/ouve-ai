# Parada Retrô — tarefa única para o Claude Code

Você está na pasta do projeto **Parada Retrô**: site brasileiro de nostalgia
musical (estilo The Nostalgia Machine), público 30–50 anos, hospedagem
grátis no GitHub Pages. Leia `PROJETO.md` para as decisões do dono.

## Um comando para continuar a linkagem
```bash
node linkar.mjs 100
node gerar_site.mjs
```
No Windows, `continuar.bat` faz os dois. O robô é em Node, sem dependências;
`linkar_youtube.py` fica só como referência.

Robô diário: `.github/workflows/linkagem.yml` roda ~05:10 (São Paulo), salva o
progresso e republica o site. Precisa do secret `YOUTUBE_API_KEY` em
Settings → Secrets and variables → Actions (só o dono cola a chave lá).
Antes de mexer nos arquivos no PC, rode `git pull`.
- A chave fica SÓ na máquina do dono, em variável de ambiente
  `YOUTUBE_API_KEY` ou arquivo `.env` local (nunca commitar: já está no
  `.gitignore`). Se a variável não existir, peça ao dono para definir —
  nunca peça a chave em chat, print ou arquivo versionado.
- Cota gratuita: ~100 buscas/dia. O script salva progresso em
  `dados/fila-linkagem-prioritaria-1985-2018.csv`,
  `dados/fila-linkagem-2019-2025.csv`,
  `dados/fila-linkagem-funk-1985-2013.csv`,
  `dados/fila-linkagem-freestyle-1985-1995.csv`,
  `dados/fila-linkagem-samba-anos80.csv` e
  `dados/fila-linkagem-1965-1984.csv` (sempre por último) e continua de onde parou. Status: `linkado` (oficial), `revisar` (conferir à mão),
  `pendente`, `nao_encontrado`.
- Meta atual: fechar o lote de impacto (top 10/ano, 1985–2018 = 340).
  Depois vem o top 10 de 2019–2025
  e, por fim, o restante das filas.

## Depois de cada lote
1. Rode `node gerar_site.mjs`: atualiza os dados de `docs/index.html`; as
   músicas com `status_link=linkado` passam a tocar dentro da página.
   As `revisar` o dono decide em `docs/revisar.html` (página sem link no site):
   o envio abre um aviso no GitHub e `.github/workflows/revisao.yml` aplica com
   `revisar.mjs`, só se o aviso for da conta dona. Recusada vira `nao_encontrado`.
   Origem (nacional/internacional, vale o artista principal) e gênero de cada
   música do site: `dados/classificacao-generos.csv`.
2. Commit com mensagem `linkagem: lote <data> (<n> músicas)` e push.
3. Relate: quantas linkaram, quantas foram para revisar, quantas faltam.

## Publicar no GitHub (uma vez)
1. Dono cria conta gratuita em github.com e repositório público `parada-retro`
   (sem README, sem .gitignore — já existem aqui).
2. Nesta pasta:
   ```bash
   git init && git add . && git commit -m "Parada Retrô: base, protótipo e linkagem inicial"
   git branch -M main
   git remote add origin https://github.com/SEU-USUARIO/parada-retro.git
   git push -u origin main
   ```
3. No GitHub: Settings → Pages → Source: branch `main`, pasta `/docs`
   (o GitHub Pages só aceita a raiz ou `/docs`).
   Site nasce em `https://SEU-USUARIO.github.io/parada-retro/`.

## Regras do projeto (não quebrar)
- Nada explícito sobre "juventude"/algoritmo na interface. Idade é campo
  neutro; o impacto acontece sem explicação.
- Anúncio do YouTube não se remove; player oficial limpo.
- Base tem nível de confiança por música (MEDIDO/RECONSTRUIDO/ESTIMATIVA)
  — não apagar essa informação.
- Chave de API nunca em chat, print, commit ou arquivo versionado.

## Regra do dono (28/12/2026): nada regredir
Layout e regras já implementados estão aprovados. Daqui pra frente só
ajustes finos pedidos pelo dono; nenhuma alteração anterior deve ser
modificada ou removida. O robô do GitHub segue linkando sozinho.

## Critérios de busca (28/12/2026)
- Artista: busca em TODA a base (1965–2025, 50 por ano), nunca só na playlist
  sugerida; maiores sucessos ano a ano (ex.: Ivete Sangalo).
- Nacional e internacional sempre separados, também em "Tanto faz".
- Ano + gênero: as 20 mais tocadas do gênero no ano.
  Gênero sem ano: até 5 maiores sucessos de cada ano, ano a ano.
- Gênero existe para as 20 primeiras de cada ano desde 1985 e para os funks
  (`dados/classificacao-generos.csv`).
- Funk ampliado: `dados/funk-1985-2013.csv` (lista do dono) entra só nas
  buscas; as repetidas ficam com a versão da base. Inclui pop-funk 2012+
  (Anitta, Ludmilla).
- Freestyle (internacional, Miami bass dos bailes 1985–1995):
  `dados/freestyle-miami-bass-1985-1995.csv`, só nas buscas, igual ao hip hop.
- Samba de raiz dos anos 80: `dados/samba-raiz-anos80.csv`, só nas buscas.
  "Ex-Amor" vale só em 1981; a de 1974 saiu da base a pedido do dono.
- Catálogo completo 1965–2025 (3.050 músicas): a lista sugerida usa 1985 em
  diante; a busca alcança tudo. Linkagem: top 10 primeiro, top 20 depois; fora
  deles, busca específica. Fonte 2018+ = Pro-Música Top 50 Streaming.
- Lista sugerida: internacional só pop, romântico, rock e eletrônica. Hip hop
  internacional aparece na busca, nunca na lista sugerida.
- Favoritos: coração em cada música, salvo no aparelho.
- Playlist inicial: 12–25 anos, 3 por ano; "Tanto faz" intercala nacional e
  internacional. Explorar um ano = 15 músicas.
- Compartilhar leva um link que abre direto na playlist (`?nasc=1983&tipo=tudo`)
  ou no ano explorado (`?ano=1995&tipo=nacional`), sem mexer na "Minha lista" de
  quem recebe. Cartão do WhatsApp: `docs/cartao-2.jpg` + metas `og:` no topo.
- Músicas em dúvida resolvidas em 31/12/2026 (46 de 48). Ficam em `revisar` por
  falta de versão oficial: "All for Love" (Michael Bolton, 2002) e "Famosinha"
  (2025).
- Celular: tela das músicas compacta (atalhos em 3 colunas, player com título e
  símbolos numa linha). O clipe não pode ter menos de 200 px (regra do YouTube).
- Vigia (`vigia.mjs`): roda no robô diário, antes da linkagem. Vídeo caído volta
  para `pendente`; bloqueado no Brasil ou só para maiores vai para `revisar`.
- `docs/privacidade.html` descreve o que o site guarda: se mudar o que é guardado
  ou entrar contador de visitas, atualizar a página junto. Aplicativo:
  `docs/app.webmanifest`. Mapa para o Google: `docs/sitemap.xml`.
- Repositório renomeado de `ouve-ai` para `parada-retro` em 31/12/2026 (pelo dono).
  Site: `https://edsonmenezesanalista.github.io/parada-retro/`. As chaves
  `ouveai-*` guardadas no aparelho continuam com o nome antigo de propósito:
  trocar apagaria a lista e os favoritos de quem já usa.
