@echo off
setlocal
set "PATH=C:\Program Files\nodejs;%LOCALAPPDATA%\Programs\nodejs;%PATH%"
cd /d "%~dp0platform"
echo ========================================================================
echo   Claude Cert Mastery - Multi-Exam Prep, Decision Matrices & Code Studio
echo ========================================================================
echo.
echo Starting local server on http://localhost:5173 ...
start "" "http://localhost:5173"
call npm.cmd run dev
pause
