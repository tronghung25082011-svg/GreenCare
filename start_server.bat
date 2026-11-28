@echo off
setlocal
title GreenCare Server

rem Move to the folder containing this file
cd /d "%~dp0"

echo ==========================================
echo          GREENCARE - LOCAL SERVER
echo ==========================================
echo.
echo Checking Windows PowerShell...

set "PS_EXE=%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe"

if not exist "%PS_EXE%" (
    echo ERROR: Windows PowerShell was not found at:
    echo "%PS_EXE%"
    echo.
    echo Please send a screenshot of this message.
    pause
    exit /b 1
)

echo Starting GreenCare backend...
echo Keep this window open while using the website.
echo.
echo When the server reports that it is running, open:
echo http://localhost:3000/
echo.

"%PS_EXE%" -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0server.ps1"

echo.
echo GreenCare server has stopped.
pause
endlocal
