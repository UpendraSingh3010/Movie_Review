@echo off
echo 🎬 Starting Movie Review Platform...
echo.

echo 📡 Starting Backend Server...
start "Backend Server" cmd /k "cd backend && npm start"

echo ⏳ Waiting for backend to start...
timeout /t 5 /nobreak > nul

echo 🌐 Starting Frontend Server...
start "Frontend Server" cmd /k "cd frontend && npm start"

echo.
echo ✅ Both servers should now be starting...
echo.
echo 📍 Backend: http://localhost:5000
echo 🌐 Frontend: http://localhost:3000
echo.
echo 🔍 Check the debug component (🐛 button) on the frontend
echo 📋 Run 'node test-api.js' in backend folder to test API
echo.
pause
