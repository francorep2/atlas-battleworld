@echo off
rem Instala lo necesario y levanta el atlas en Windows.
cd /d "%~dp0"
set "PATH=%ProgramFiles%\nodejs;%PATH%"
call :version_ok
if not errorlevel 1 goto instalar

echo Instalando Node.js LTS...
where winget >nul 2>nul
if errorlevel 1 goto sin_node
winget install --id OpenJS.NodeJS.LTS -e
call :version_ok
if errorlevel 1 goto sin_node

:instalar
echo Instalando las dependencias del proyecto...
call npm ci
if errorlevel 1 goto error
echo.
echo Abriendo el atlas. Para cerrarlo, cerra esta ventana.
call npx vite --open
goto fin

:version_ok
node -e "const [a,b]=process.versions.node.split('.').map(Number);process.exit(a>22||(a==22&&b>=12)||(a==20&&b>=19)?0:1)" >nul 2>nul
exit /b %errorlevel%

:sin_node
echo No pude instalar Node.js. Instala la version LTS desde https://nodejs.org y volve a abrir este archivo.
goto fin

:error
echo Algo fallo. Copia el texto de arriba y pegalo en el chat.

:fin
pause
