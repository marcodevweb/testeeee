@echo off
cd /d "%~dp0"
if not exist node_modules (
  echo Instalando dependencias pela primeira vez...
  call npm install
)
start "Aninha Delarosa — Painel local" cmd /c "npm run admin"
timeout /t 2 /nobreak >nul
start "" http://127.0.0.1:4178/#admin
