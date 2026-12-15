@echo off
cd /d "%~dp0"
if not exist dist\index.html goto missing
if not exist node_modules\vite\bin\vite.js goto missing
node node_modules\vite\bin\vite.js preview --host 127.0.0.1 --port 4173 --strictPort
if errorlevel 1 pause
exit /b
:missing
echo Prepare this folder in advance with npm ci and npm run build.
pause
exit /b 1
