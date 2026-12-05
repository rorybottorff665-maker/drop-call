@echo off
setlocal EnableExtensions
cd /d "%~dp0"

set "PAGE=%~dp0index.html"
if not exist "%PAGE%" (
  echo Hajin Coach could not find index.html next to this file.
  pause
  exit /b 1
)

set "EDGE=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if not exist "%EDGE%" set "EDGE=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
if not exist "%EDGE%" set "EDGE=%LocalAppData%\Microsoft\Edge\Application\msedge.exe"

if not exist "%EDGE%" (
  echo Microsoft Edge was not found. Opening the coach in your browser.
  start "" "%PAGE%"
  exit /b 0
)

for /f "usebackq delims=" %%U in (`powershell -NoProfile -Command "[Uri]::new('%PAGE%').AbsoluteUri"`) do set "URL=%%U"

set "PROFILE=%LocalAppData%\HajinCoach\edge"
start "" "%EDGE%" --user-data-dir="%PROFILE%" --no-first-run --no-default-browser-check --app="%URL%" --window-size=1200,860
endlocal
