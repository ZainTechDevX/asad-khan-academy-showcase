from django.utils import timezone
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.courses.models import Lesson
from .models import Enrollment, Progress
from .serializers import EnrollmentSerializer, LessonCompleteSerializer


class EnrollView(generics.CreateAPIView):
    serializer_class = EnrollmentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_serializer_context(self):
        context = super().get_serializer_context()
        return context


class MyCoursesView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        enrollments = Enrollment.objects.filter(user=request.user).select_related("course")
        data = EnrollmentSerializer(enrollments, many=True).data
        return Response(data)


class MarkLessonCompleteView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = LessonCompleteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        lesson = Lesson.objects.select_related("module__course").get(
            pk=serializer.validated_data["lesson_id"]
        )
        course = lesson.module.course

        is_enrolled = Enrollment.objects.filter(
            user=request.user, course=course, status=Enrollment.Status.ACTIVE
        ).exists()
        if not is_enrolled:
            return Response(
                {"detail": "You must be enrolled in this course to mark lessons complete."},
                status=status.HTTP_403_FORBIDDEN,
            )

        progress, _ = Progress.objects.update_or_create(
            user=request.user,
            lesson=lesson,
            defaults={"is_completed": True, "completed_at": timezone.now()},
        )
        return Response(
            {"message": "Lesson marked as complete.", "lesson_id": lesson.id},
            status=status.HTTP_200_OK,
        )