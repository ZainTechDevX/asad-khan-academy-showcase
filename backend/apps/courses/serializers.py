from rest_framework import serializers
from .models import Course, Module, Lesson

class CourseListSerializer(serializers.ModelSerializer):
    """Public listing - no lesson content, just course info."""
    class Meta:
        model = Course
        fields = ["id", "title", "slug", "description", "is_published"]

class LessonSerializer(serializers.ModelSerializer):
    class Meta:
        model = Lesson
        fields = ["id", "title", "description", "position", "video_url"]

class ModuleSerializer(serializers.ModelSerializer):
    lessons = LessonSerializer(many=True, read_only=True)

    class Meta:
        model = Module
        fields = ["id", "title", "description", "position", "lessons"]

class CourseDetailSerializer(serializers.ModelSerializer):
    """Full content - only shown to enrolled users."""
    modules = ModuleSerializer(many=True, read_only=True)

    class Meta:
        model = Course
        fields = ["id", "title", "slug", "description", "is_published", "modules"]

class AdminLessonSerializer(serializers.ModelSerializer):
    class Meta:
        model = Lesson
        fields = ["id", "title", "description", "position", "video_url"]

class AdminModuleSerializer(serializers.ModelSerializer):
    lessons = AdminLessonSerializer(many=True, read_only=True)

    class Meta:
        model = Module
        fields = ["id", "title", "description", "position", "lessons"]

class AdminCourseSerializer(serializers.ModelSerializer):
    """Full read/write access for admin - shows ALL courses (even unpublished), full nested content."""
    modules = AdminModuleSerializer(many=True, read_only=True)

    class Meta:
        model = Course
        fields = ["id", "title", "slug", "description", "is_published", "modules"]


class AdminModuleCreateSerializer(serializers.ModelSerializer):
    """Used for creating a new module inside a course. Position is set automatically by the view."""
    class Meta:
        model = Module
        fields = ["id", "title", "description"]


class AdminLessonCreateSerializer(serializers.ModelSerializer):
    """Used for creating a new lesson inside a module. Position is set automatically by the view."""
    class Meta:
        model = Lesson
        fields = ["id", "title", "description", "video_url"]