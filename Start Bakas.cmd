@echo off
setlocal
cd /d "%~dp0"

where node.exe >nul 2>&1
if errorlevel 1 goto missing_node
where npm.cmd >nul 2>&1
if errorlevel 1 goto missing_node

call npm.cmd ls --depth=0 --silent >nul 2>&1
if errorlevel 1 (
  echo Installing the website dependencies...
  call npm.cmd ci
  if errorlevel 1 goto failed
)

node scripts\build.mjs
if errorlevel 1 goto failed
echo Keep this window open while using Bakas.
node scripts\serve.mjs --open
if errorlevel 1 goto failed
exit /b 0

:missing_node
echo Bakas needs Node.js and npm. Install Node.js, then run this file again.
pause
exit /b 1

:failed
echo Bakas could not start. See the error above.
pause
exit /b 1
