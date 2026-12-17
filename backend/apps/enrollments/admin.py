from django.contrib import admin

from .models import Enrollment, Progress


@admin.register(Enrollment)
class EnrollmentAdmin(admin.ModelAdmin):
    list_display = ["user", "course", "status", "enrolled_at", "updated_at"]
    list_filter = ["status", "course", "enrolled_at"]
    search_fields = ["user__email", "course__title"]
    ordering = ["-enrolled_at"]


@admin.register(Progress)
class ProgressAdmin(admin.ModelAdmin):
    list_display = ["user", "lesson", "is_completed", "watched_seconds", "updated_at"]
    list_filter = ["is_completed", "lesson__module__course", "updated_at"]
    search_fields = ["user__email", "lesson__title", "lesson__module__title"]
    ordering = ["-updated_at"]
