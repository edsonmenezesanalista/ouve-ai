@echo off
rem Um comando para continuar a linkagem (chave so nesta maquina, no .env)
cd /d "%~dp0"
if defined YOUTUBE_API_KEY goto rodar
if exist .env goto rodar
set /p CHAVE=Cole a chave do YouTube e aperte Enter:
if not defined CHAVE goto fim
>.env echo YOUTUBE_API_KEY=%CHAVE%
:rodar
node linkar.mjs 100
node gerar_site.mjs
:fim
pause
