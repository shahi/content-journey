@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Content Journey - close this window to stop
python -X utf8 server.py
if errorlevel 1 (
  echo.
  echo Could not start. Is Python installed? https://www.python.org/downloads/
  pause
)
