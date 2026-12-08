@echo off
echo ====================================================
echo Seeding MentorMatch Database
echo ====================================================

cd backend
python manage.py makemigrations
python manage.py migrate
python manage.py seed_demo_data

echo.
echo Database setup & demo seeding complete!
pause
