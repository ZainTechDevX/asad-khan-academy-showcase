from django.contrib import admin

from .models import Course, Lesson, Module


class LessonInline(admin.TabularInline):
    model = Lesson
    extra = 0
    ordering = ["position"]


@admin.register(Module)
class ModuleAdmin(admin.ModelAdmin):
    list_display = ["title", "course", "position", "created_at"]
    list_filter = ["course"]
    search_fields = ["title", "course__title"]
    ordering = ["course", "position"]
    inlines = [LessonInline]


class ModuleInline(admin.TabularInline):
    model = Module
    extra = 0
    ordering = ["position"]
    show_change_link = True


@admin.register(Course)
class CourseAdmin(admin.ModelAdmin):
    list_display = ["title", "slug", "is_published", "created_at", "updated_at"]
    list_filter = ["is_published", "created_at"]
    search_fields = ["title", "slug", "description"]
    prepopulated_fields = {"slug": ("title",)}
    ordering = ["title"]
    inlines = [ModuleInline]
