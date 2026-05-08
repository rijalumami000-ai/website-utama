@echo off
REM Quick Setup Script for Windows
REM Runs the PowerShell setup script

echo.
echo ============================================
echo   PostgreSQL Database Setup
echo   Portal Al-Hamid
echo ============================================
echo.

powershell -ExecutionPolicy Bypass -File "%~dp0setup-database.ps1"

pause
