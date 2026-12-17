from rest_framework import serializers

from apps.courses.models import Course, Lesson
from .models import Enrollment, Progress


class EnrollmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Enrollment
        fields = ["id", "course", "status", "enrolled_at"]
        read_only_fields = ["id", "status", "enrolled_at"]

    def create(self, validated_data):
        user = self.context["request"].user
        course = validated_data["course"]
        enrollment, created = Enrollment.objects.get_or_create(
            user=user, course=course, defaults={"status": Enrollment.Status.ACTIVE}
        )
        if not created:
            raise serializers.ValidationError("You are already enrolled in this course.")
        return enrollment


class LessonCompleteSerializer(serializers.Serializer):
    lesson_id = serializers.IntegerField()

    def validate_lesson_id(self, value):
        if not Lesson.objects.filter(pk=value).exists():
            raise serializers.ValidationError("Lesson not found.")
        return value