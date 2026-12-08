@echo off
echo ====================================================
echo Starting MentorMatch Full-Stack Development Servers
echo Backend:  http://127.0.0.1:8000
echo Frontend: http://localhost:5173
echo ====================================================

start "MentorMatch Backend (Django)" cmd /k "cd backend && python manage.py migrate && python manage.py runserver 8000"
start "MentorMatch Frontend (Vite)" cmd /k "cd frontend && npm run dev"

echo Both servers have been launched in separate terminal windows.
echo Open http://localhost:5173 in your browser.
pause
