from django.conf import settings
from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):
    initial = True
    dependencies = [("courses", "0001_initial"), migrations.swappable_dependency(settings.AUTH_USER_MODEL)]
    operations = [
        migrations.CreateModel(
            name="Enrollment",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("status", models.CharField(choices=[("active", "Active"), ("completed", "Completed"), ("cancelled", "Cancelled")], default="active", max_length=20)),
                ("enrolled_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("course", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="enrollments", to="courses.course")),
                ("user", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="enrollments", to=settings.AUTH_USER_MODEL)),
            ],
            options={"ordering": ["-enrolled_at"]},
        ),
        migrations.CreateModel(
            name="Progress",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("is_completed", models.BooleanField(default=False)),
                ("watched_seconds", models.PositiveIntegerField(default=0)),
                ("completed_at", models.DateTimeField(blank=True, null=True)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("lesson", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="progress_records", to="courses.lesson")),
                ("user", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="lesson_progress", to=settings.AUTH_USER_MODEL)),
            ],
            options={"ordering": ["-updated_at"]},
        ),
        migrations.AddConstraint(model_name="enrollment", constraint=models.UniqueConstraint(fields=("user", "course"), name="unique_enrollment_per_user_course")),
        migrations.AddConstraint(model_name="progress", constraint=models.UniqueConstraint(fields=("user", "lesson"), name="unique_progress_per_user_lesson")),
        migrations.AddIndex(model_name="enrollment", index=models.Index(fields=["user", "status"], name="enrollments_user_id_2f4cf2_idx")),
        migrations.AddIndex(model_name="enrollment", index=models.Index(fields=["course", "status"], name="enrollments_course__4b3a7c_idx")),
        migrations.AddIndex(model_name="progress", index=models.Index(fields=["user", "is_completed"], name="enrollments_user_id_3ea9e6_idx")),
        migrations.AddIndex(model_name="progress", index=models.Index(fields=["lesson", "is_completed"], name="enrollments_lesson__f4a9ca_idx")),
    ]
