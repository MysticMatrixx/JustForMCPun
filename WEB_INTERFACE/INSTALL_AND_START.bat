@echo off
echo.
echo ============================================
echo   MCP WEB CLIENT - Complete Setup
echo ============================================
echo.
echo This will:
echo  1. Install all dependencies
echo  2. Start the backend server (port 3001)
echo  3. Start the frontend app (port 3000)
echo  4. Open your browser
echo.
echo Ready to begin? Press any key...
pause > nul

echo.
echo [Step 1/3] Installing dependencies...
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Installation failed
    echo Try: npm cache clean --force
    pause
    exit /b 1
)

echo.
echo [Step 2/3] Starting backend server...
start "MCP Backend" cmd /k "npm run dev:backend"
timeout /t 3 > nul

echo.
echo [Step 3/3] Starting frontend...
start "MCP Frontend" cmd /k "npm run dev:frontend"
timeout /t 3 > nul

echo.
echo ============================================
echo   SUCCESS! Servers are starting...
echo ============================================
echo.
echo   Backend:  http://localhost:3001
echo   Frontend: http://localhost:3000
echo.
echo   Opening browser in 5 seconds...
echo.
timeout /t 5 > nul
start http://localhost:3000

echo.
echo ============================================
echo   Quick Guide:
echo ============================================
echo   1. Wait for "Connected to bridge server"
echo   2. Click "Connect to MCP Server"
echo   3. Select a tool and execute it!
echo.
echo   Close this window when done.
echo ============================================
echo.
pause
