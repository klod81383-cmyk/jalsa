@echo off
title Jalsa
cd /d "%~dp0"
if not exist jalsa.exe "%WINDIR%\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /codepage:65001 /optimize /out:jalsa.exe server.cs
"%~dp0jalsa.exe"
pause
