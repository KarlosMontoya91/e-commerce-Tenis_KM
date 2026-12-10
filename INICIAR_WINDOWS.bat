@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Instala Node.js 22 o posterior. & pause & exit /b 1)
if not exist node_modules call npm install
if errorlevel 1 (pause & exit /b 1)
echo Abre http://localhost:4173
call npm start
pause
