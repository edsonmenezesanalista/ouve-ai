# Como ligar a chave do YouTube

A chave é gratuita e fica só neste computador, no arquivo `.env`
(o `.gitignore` impede que ele vá para o GitHub). Nunca cole a chave em
chat, print ou arquivo versionado.

1. Entre em https://console.cloud.google.com com a sua conta Google e crie
   um projeto (ex.: `ouve-ai`).
2. Em **APIs e serviços → Biblioteca**, procure **YouTube Data API v3** e
   clique em **Ativar**.
3. Em **APIs e serviços → Credenciais**, clique em **Criar credenciais →
   Chave de API** e copie a chave.
4. Recomendado: edite a chave e, em **Restrições de API**, permita somente
   a YouTube Data API v3.
5. Dê dois cliques em `continuar.bat` e cole a chave quando ele pedir. Ela
   é gravada no `.env` e não será pedida de novo.

Cota gratuita: cerca de 100 buscas por dia. Quando acabar, o robô salva e
para; rode `continuar.bat` de novo no dia seguinte.
