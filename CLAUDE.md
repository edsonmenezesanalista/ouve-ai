# Ouve Aí — tarefa única para o Claude Code

Você está na pasta do projeto **Ouve Aí**: site brasileiro de nostalgia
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
  `dados/fila-linkagem-prioritaria-1985-2018.csv` e
  `dados/fila-linkagem-2019-2025.csv` e continua de onde parou. Status: `linkado` (oficial), `revisar` (conferir à mão),
  `pendente`, `nao_encontrado`.
- Meta atual: fechar o lote de impacto (top 10/ano, 1985–2018 = 340).
  Depois vem o top 10 de 2019–2025
  e, por fim, o restante das filas.

## Depois de cada lote
1. Rode `node gerar_site.mjs`: atualiza os dados de `docs/index.html`; as
   músicas com `status_link=linkado` passam a tocar dentro da página.
   Para aprovar uma `revisar`, troque o status para `linkado` na fila.
   Origem (nacional/internacional) de cada música do site:
   `dados/classificacao-nacional-internacional.csv` (vale o artista principal).
2. Commit com mensagem `linkagem: lote <data> (<n> músicas)` e push.
3. Relate: quantas linkaram, quantas foram para revisar, quantas faltam.

## Publicar no GitHub (uma vez)
1. Dono cria conta gratuita em github.com e repositório público `ouve-ai`
   (sem README, sem .gitignore — já existem aqui).
2. Nesta pasta:
   ```bash
   git init && git add . && git commit -m "Ouve Aí: base, protótipo e linkagem inicial"
   git branch -M main
   git remote add origin https://github.com/SEU-USUARIO/ouve-ai.git
   git push -u origin main
   ```
3. No GitHub: Settings → Pages → Source: branch `main`, pasta `/docs`
   (o GitHub Pages só aceita a raiz ou `/docs`).
   Site nasce em `https://SEU-USUARIO.github.io/ouve-ai/`.

## Regras do projeto (não quebrar)
- Nada explícito sobre "juventude"/algoritmo na interface. Idade é campo
  neutro; o impacto acontece sem explicação.
- Anúncio do YouTube não se remove; player oficial limpo.
- Base tem nível de confiança por música (MEDIDO/RECONSTRUIDO/ESTIMATIVA)
  — não apagar essa informação.
- Chave de API nunca em chat, print, commit ou arquivo versionado.
