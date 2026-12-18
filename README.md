# Asad Khan Academy (E-Learning Platform)

A full-stack e-learning website. Students register, enroll in courses and watch lessons module by module. Admins manage courses, modules, lessons, students, enrollments and leads from a custom admin panel.

## Tech Stack
- Backend: Python, Django 5.2, Django REST Framework, SimpleJWT, PostgreSQL
- Frontend: React, Vite, Tailwind CSS, Framer Motion, axios

## Requirements
Python 3.12, Node.js, PostgreSQL

## Backend Setup
1. Create a PostgreSQL database named `antigravity`
2. In the `backend` folder, copy `.env.example` to `.env` and put your own PostgreSQL password in `DB_PASSWORD`
3. Run these commands:

```
cd backend
pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

Backend runs at http://127.0.0.1:8000/

To make that user an admin in the app, run (replace the email):

```
python manage.py shell -c "from django.contrib.auth import get_user_model as g; u=g().objects.get(email='YOUR_EMAIL'); u.role='admin'; u.save()"
```

## Frontend Setup
In a second terminal:

```
cd frontend
npm install
copy .env.example .env
npm run dev
```

Frontend runs at http://localhost:5173/ (admin login: /admin/login)

## Admin Features
- Courses, modules and lessons: add, edit, delete, set video links
- Enrollments: block, unblock, remove
- Leads: view and delete
- Users: view, block, delete