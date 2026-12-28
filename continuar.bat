@echo off
rem Um comando para continuar a linkagem (chave so nesta maquina, no .env)
cd /d "%~dp0"
set "PY=python"
where uv >nul 2>nul && set "PY=uv run --no-project python"
if defined YOUTUBE_API_KEY goto rodar
if exist .env goto rodar
set /p CHAVE=Cole a chave do YouTube e aperte Enter:
if not defined CHAVE goto fim
>.env echo YOUTUBE_API_KEY=%CHAVE%
:rodar
%PY% linkar_youtube.py 100
%PY% gerar_site.py
:fim
pause
