@echo off
echo ===================================================
echo           Starting DengueShield Services
echo ===================================================

cd /d "%~dp0"

echo [0/3] Clearing previous processes on ports 5001, 8080, 5173...
call "%~dp0stop-all.bat"

timeout /t 1 /nobreak >nul

echo [1/3] Starting Python AI Microservice (Port 5001)...
start "DengueShield AI Service (Port 5001)" /D "%~dp0ai-service" cmd /k ".venv\Scripts\python.exe app.py"

timeout /t 2 /nobreak >nul

echo [2/3] Starting Spring Boot Backend (Port 8080)...
start "DengueShield Backend (Port 8080)" /D "%~dp0backend-java" cmd /k "mvnw.cmd spring-boot:run"

timeout /t 4 /nobreak >nul

echo [3/3] Starting Vite Frontend (Port 5173)...
start "DengueShield Frontend (Port 5173)" /D "%~dp0frontend" cmd /k "npm run dev -- --host 0.0.0.0"

timeout /t 3 /nobreak >nul

echo Opening DengueShield in your default browser...
start http://localhost:5173

echo ===================================================
echo All services launched!
echo Frontend: http://localhost:5173
echo Backend API: http://localhost:8080/api
echo AI Service: http://localhost:5001/api/ai
echo ===================================================
pause
