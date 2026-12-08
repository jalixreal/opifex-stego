@echo off
chcp 65001 >nul 2>&1
title OPİFEX STEGO
node "%~dp0opifex_stego.js" %*
pause
