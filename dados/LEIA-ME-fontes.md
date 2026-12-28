# Nostalgia Brasil — listagem 1965–2018: fontes, níveis e buracos

Base inicial para o site (embasamento, não verdade final): **2.700 músicas,
50 por ano, todos os 54 anos de 1965 a 2018 completos**, mistura nacional +
internacional como tocava no Brasil. Arquivos: `musicas-1965-2018.csv`,
`musicas-1965-2018.json` e as partes por década em `partes/` (CSV + notas
detalhadas ano a ano de cada faixa).

## Os 3 níveis de confiança (coluna `nivel_confianca`)

- **MEDIDO** — dado real de parada/monitoramento anual (Crowley rádio,
  Billboard Brasil, Pro-Música streaming). Posição vem da lista medida,
  salvo inserções curadas declaradas nas notas (ex.: funk que o rádio
  submedia, puxado para cima na ordem curada de 2013–2016).
- **RECONSTRUIDO** — fontes documentadas com conferência cruzada: nº 1 do
  ano Portal SUCESSO!/Crowley, Nopem (venda Rio/SP, só contexto), trilha de
  novela, nº 1 registrados, retrospectivas oficiais, ECAD. **Posição é
  ordenação aproximada.**
- **ESTIMATIVA** — memória coletiva/listas públicas de estimativa,
  conferidas e corrigidas. **Posição é aproximada: leia como "50 que
  tocavam", não ranking fino.** O maistocadas.mus.br foi usado só como
  pista de ordenação e **não é citado como fonte em nenhuma das 2.700
  linhas** (verificado por script).

## Distribuição por nível

| Faixa | MEDIDO | RECONSTRUIDO | ESTIMATIVA | Total |
|---|---|---|---|---|
| 1965–1979 | 0 | 225 | 525 | 750 |
| 1980–1989 | 0 | 200 | 300 | 500 |
| 1990–1999 | 59 | 274 | 167 | 500 |
| 2000–2009 | 105 | 251 | 144 | 500 |
| 2010–2018 | 262 | 118 | 70 | 450 |
| **Total** | **426 (16%)** | **1.068 (40%)** | **1.206 (45%)** | **2.700** |

## Fonte e nível por faixa de anos

- **1965–1979 — estimativa predominante.** Sem série pública de execução;
  Nopem é venda de álbum Rio/SP sem base online completa. Posição 1 de cada
  ano confere com Portal SUCESSO!/Crowley (Trem das Onze 1965 … O Bêbado e
  a Equilibrista 1979). Método: 15 reconstruídas + 35 estimativas por ano.
  MPB/festivais e rock/disco internacional sobrerrepresentados vs.
  brega/sertanejo/forró de rádio AM do interior, que as listas públicas
  preservam pior.
- **1980–1989 — reconstruído/estimativa.** Nenhum MEDIDO (parada nacional
  pública contínua não existe na faixa). Nº 1/ano SUCESSO!/Crowley;
  posições 2–20 reconstruídas, 21–50 estimativa. Achado: maistocadas ×
  Mofolândia × Bilesky são a **mesma base** ("Hot100 Brasil") e a Wikipédia
  reproduz posições dela — citação circular, não confirmação independente.
  Correções: a-ha (não "ha"), inversões título/artista, anacronismos fora,
  sucessos documentados ausentes da pista incluídos (Ilariê 1988 etc.).
- **1990–1998 — reconstruído/estimativa + nº 1 medido.** Sem lista anual
  pública completa de rádio; nº 1 SUCESSO!/Crowley bateu em todos os anos.
  **1999 — MEDIDO integral**: posições exatas do Top 100 Crowley/Sucesso!
  (dez capitais); só 3 internacionais no top 50, pagode/sertanejo
  dominando o rádio.
- **2000–2009 — medido parcial.** MEDIDO: Top 10 Crowley 2000/2002/2004,
  Top 20 2005, **2007 integral** (Top 100 Crowley), nº 1 SUCESSO!/Crowley
  dos demais anos. Correção do erro conhecido: "Choram as Rosas" — Bruno &
  Marrone, uma única vez, sem inversão/duplicata. Divergências entre fontes
  (nº 1 de 2002 e 2008) registradas nas notas da parte.
- **2010–2012 — anos fracos da faixa moderna.** Top 10 anual Crowley +
  retrospectivas (YouTube Brasil 2012 etc.); 61 das 70 estimativas da faixa
  estão aqui. **2013–2016 — medido predominante** (Top 100 anual Crowley
  rádio) + inserções de funk/pop/EDM que o rádio monitorado submedia.
  **2017 — quase tudo medido**: já existe Top 50 Streaming anual oficial
  Pro-Música/BMAT em 2017, combinado ao Top 30 rádio Crowley.
  **2018 — MEDIDO integral**: Top 200 Streaming anual oficial
  Pro-Música/BMAT, conferido com Top 100 Crowley rádio.

## Buracos e ressalvas honestas

1. **Antes de 1999 não há medição pública ano a ano.** 1965–1989 é
   reconstrução + estimativa declarada; a presença da música no ano é
   defensável, a posição fina não.
2. **Viés de rádio (jabá, capitais, perfil popular)** atravessa o MEDIDO de
   rádio: funk, forró de interior e baile são submedidos; sertanejo/pagode
   dominam. Streaming (2017–2018) mede outra coisa — não misturar sem
   rótulo na página.
3. **Repetições entre anos:** 82 músicas aparecem em mais de um ano (171
   linhas), concentradas em 1965–1979 (67). Parte é legítima (estouro em
   dois anos, disco 1977→1978, relançamentos), parte é bloco de álbum
   repetido em anos de coletânea/reedição (ex.: faixas do Chico Buarque de
   1971 reaparecendo em 1978/1979) e **precisa de revisão de curadoria**
   antes de publicar — decidir manter só no ano de pico e substituir.
4. **Sub-representação histórica:** sertanejo de interior, brega de rádio
   popular, forró, pagode e infantil aparecem menos nas listas públicas do
   que tocavam. Corrigido pontualmente, não resolvido.
5. Ano = **estouro no Brasil**, que pode diferir do lançamento original
   (internacional com atraso é comum até os anos 90).

## Decisões para o Edson

- Aceitar publicar 1965–1989 como **estimativa rotulada** (é o preço de
  cobrir a era) ou começar o site em 1990/1999 e expandir depois?
- Revisar as repetições entre anos de 1965–1979 (manter ano de pico +
  substituir) antes do lançamento?
- Na página, mostrar o selo de nível por ano (Medido/Reconstruído/
  Estimativa) — recomendado, é o diferencial contra o site coreano — ou
  só nos créditos/fontes?
- Ordem curada × ordem medida em 2013–2018: manter inserções de funk/pop
  acima da posição de rádio, declarando, ou seguir a lista medida pura?

Detalhe ano a ano: `partes/1965-1979-notas.md`, `1980-1989-notas.md`,
`1990-1999-notas.md`, `2000-2009-notas.md`, `2010-2018-notas.md`.
Pesquisa de fontes: `~/workspace/research_notes/nostalgia-machine-similares/`.
