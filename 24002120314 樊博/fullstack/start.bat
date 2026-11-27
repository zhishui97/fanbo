@echo off
REM ============================================================
REM  Name: Fan Bo | Student ID: 24002120314
REM  Date: 2026-11-20 | Model: deepseek-flash
REM  File: start.bat - one-click start backend service
REM ============================================================
chcp 65001 >nul
title Tech News - Local Dev Server

REM Go to the backend folder, so double-click works from any location
cd /d "%~dp0backend"

REM Check Node.js
where node >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Node.js not found. Install Node.js 24+ and select "Add to PATH".
    pause
    exit /b 1
)

REM Install dependencies on first run
if not exist "node_modules" (
    echo [INFO] node_modules not found. Installing dependencies...
    call npm install
    if errorlevel 1 (
        echo [ERROR] Dependency installation failed. Check your network and retry.
        pause
        exit /b 1
    )
)

echo.
echo Starting backend server. Keep this window open; closing it stops the server.
echo Home:     http://localhost:8314/
echo News:     http://localhost:8314/news.html
echo Gallery:  http://localhost:8314/gallery.html
echo Chat:     http://localhost:8314/chat.html
echo Service:  http://localhost:8314/service.html
echo Knowledge: http://localhost:8314/knowledge.html
echo RAG QA:    http://localhost:8314/rag.html
echo Vision:    http://localhost:8314/vision.html
echo Speech:    http://localhost:8314/speech.html
echo Guide:     http://localhost:8314/guide.html
echo Database: http://localhost:8314/database.html
echo Health:   http://localhost:8314/api/health
echo.
echo The browser will open automatically in 2 seconds. If it does not, open the Home URL above.
echo.

REM Open the default browser after 2 seconds; set FB_NO_BROWSER=1 to skip
if not defined FB_NO_BROWSER (
    start "" powershell -NoProfile -WindowStyle Hidden -Command "Start-Sleep -Seconds 2; Start-Process 'http://localhost:8314/'"
)

REM Keep consistent with the dev script in package.json
call npm run dev

REM Keep the window open after the server stops so errors remain visible
pause
