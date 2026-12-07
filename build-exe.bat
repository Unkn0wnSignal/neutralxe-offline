@echo off
REM build-exe.bat - builds ONE portable program: release\neutralxe.exe (LEVEL + SIGN inside).
REM Start it with:  neutralxe.exe -level   |   neutralxe.exe -sign   |   neutralxe.exe (menu)
cd /d "%~dp0"

REM 1. Tell which games are complete (a game with missing big files is greyed out in the menu).
if not exist "games\level\Web.wasm"             echo WARNING LEVEL: games\level\Web.wasm missing
if not exist "games\level\Web.data"             echo WARNING LEVEL: games\level\Web.data missing
if not exist "games\sign\Web.wasm.code.unityweb" echo WARNING SIGN: games\sign\Web.wasm.code.unityweb missing
if not exist "games\sign\Web.data.unityweb"      echo WARNING SIGN: games\sign\Web.data.unityweb missing

REM 2. Node.js is needed only for building, not for playing the finished exe.
where npm >nul 2>nul
if errorlevel 1 (
  echo Node.js not found. Installing it with winget...
  winget install -e --id OpenJS.NodeJS.LTS
  echo Close this window and run build-exe.bat again so Node.js is picked up.
  pause & exit /b 1
)

REM 3. Skip code signing: its toolkit needs symlink rights (error 'Cannot create symbolic link').
set CSC_IDENTITY_AUTO_DISCOVERY=false

call npm install || ( echo npm install failed & pause & exit /b 1 )
call npm run build:win || ( echo build failed & pause & exit /b 1 )

if not exist release mkdir release
copy /y "dist\neutralxe.exe" "release\" >nul
echo.
echo Done. Your program is release\neutralxe.exe  (portable, no install needed).
explorer release
pause
