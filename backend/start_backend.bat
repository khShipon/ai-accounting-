@echo off
echo 🚀 Starting AI Accounting Backend Server...
echo 📍 Server will run on: http://localhost:5000
echo 🔗 Frontend should connect from: http://localhost:3000
echo ================================================

cd /d "%~dp0"
python app.py

pause
