@echo off
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0tools\preview-server.ps1" -Root "%~dp0." -Dev "%~dp0tools"
pause
