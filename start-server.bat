@echo off
echo Starting World of Sea Battle Map with local server...
echo.
echo Checking for Python...

python --version >nul 2>&1
if %errorlevel% == 0 (
    echo Python found! Starting local web server...
    echo.
    echo Map will be available at: http://localhost:8000
    echo.
    echo Press Ctrl+C to stop the server
    echo.
    start http://localhost:8000
    python -m http.server 8000
) else (
    echo Python not found. Opening file directly instead...
    echo.
    start "" "index.html"
    echo.
    echo If you encounter issues, install Python and run this script again.
    echo.
    pause
)

