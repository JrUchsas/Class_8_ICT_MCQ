@echo off
cd /d "%~dp0"
echo Starting Class 8 ICT Quiz App at http://localhost:8081 ...
start "" "http://localhost:8081"
python -m http.server 8081
