@echo off
echo ========================================
echo Expense & Loans Tracker
echo ========================================
echo.
echo Starting Expo development server...
echo.
cd /d "%~dp0"
call npm install
call npx expo start
pause
