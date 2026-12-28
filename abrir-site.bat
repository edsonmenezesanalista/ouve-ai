@echo off
rem Abre o site neste computador. O player do YouTube nao funciona abrindo o
rem index.html direto; precisa deste servidor local. Feche a janela para parar.
cd /d "%~dp0"
set "PY=python"
where uv >nul 2>nul && set "PY=uv run --no-project python"
start "" http://localhost:8000
%PY% -m http.server 8000 --bind 127.0.0.1 --directory docs
