# Asad Khan Academy Backend

Phase 1 provides the Django foundation, PostgreSQL-backed models, seed course content, and Django Admin. The frontend and all application APIs belong to later phases and are intentionally not implemented here.

## Structure

- `core/`: Django settings, URL configuration, and WSGI/ASGI entry points.
- `apps/users/`: Custom email-based `AbstractUser` model.
- `apps/courses/`: Reusable Course, Module, and Lesson models, admin inlines, and seed migration.
- `apps/enrollments/`: Enrollment and lesson Progress models.
- `apps/leads/`: Marketing Lead model and CSV export admin action.

## Setup

From `backend/` in PowerShell:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
```

Edit `.env` with a real secret and PostgreSQL password. The application does not configure SQLite; it always uses PostgreSQL through the `DB_*` variables:

```text
DB_NAME=antigravity
DB_USER=postgres
DB_PASSWORD=your-local-password
DB_HOST=localhost
DB_PORT=5432
```

Create the database in PostgreSQL if needed:

```sql
CREATE DATABASE antigravity;
```

Run migrations and create an administrator:

```powershell
python manage.py check
python manage.py makemigrations --check
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

Open `/admin/` and sign in with the superuser. Course editing includes Modules inline; Module editing includes Lessons inline. Leads can be searched, filtered, and exported using the `Export selected leads as CSV` action.

## Course architecture

A Course has many ordered Modules, and each Module has many ordered Lessons. Both relationships use cascade deletion and database uniqueness constraints for positions. Courses are independently publishable through `is_published`. Enrollment is unique per user/course, and Progress is unique per user/lesson, allowing course completion to be calculated later from completed lessons without adding another Phase 1 API.

The initial data migration creates exactly one course titled **Social Media Marketing / Meta Ads Marketing (Facebook Ads & Instagram Ads)**, with the 12 requested modules in order and exactly one placeholder lesson with an empty `video_url` in every module.
