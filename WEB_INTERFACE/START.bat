@echo off
echo ========================================
echo   MCP Web Client - Quick Start
echo ========================================
echo.

echo [1/3] Installing dependencies...
call npm install

if %errorlevel% neq 0 (
    echo ERROR: npm install failed
    pause
    exit /b 1
)

echo.
echo [2/3] Dependencies installed!
echo.
echo [3/3] Starting servers...
echo   - Backend: http://localhost:3001
echo   - Frontend: http://localhost:3000
echo.
echo Press Ctrl+C to stop servers
echo.

call npm run dev
