@echo off
cd /d "%~dp0"
start "" "http://127.0.0.1:8770/"
call npx.cmd vite preview --host 127.0.0.1 --port 8770
