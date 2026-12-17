from rest_framework import generics, permissions, status
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db.models import Max

from apps.enrollments.models import Enrollment
from .models import Course, Module, Lesson
from .serializers import (
    CourseListSerializer,
    CourseDetailSerializer,
    AdminCourseSerializer,
    AdminLessonSerializer,
    AdminModuleCreateSerializer,
    AdminLessonCreateSerializer,
)


class CourseListView(generics.ListAPIView):
    """Public: anyone can see the list of published courses (no lesson content)."""

    queryset = Course.objects.filter(is_published=True)
    serializer_class = CourseListSerializer
    permission_classes = [permissions.AllowAny]


class CourseDetailView(APIView):
    """
    Anyone can see basic course info, but full modules/lessons content
    is only returned if the logged-in user is enrolled in this course.
    """

    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, pk):
        try:
            course = Course.objects.get(pk=pk, is_published=True)
        except Course.DoesNotExist:
            raise PermissionDenied("Course not found.")

        is_enrolled = Enrollment.objects.filter(
            user=request.user, course=course, status=Enrollment.Status.ACTIVE
        ).exists()

        if not is_enrolled:
            raise PermissionDenied("You must be enrolled in this course to view its content.")

        serializer = CourseDetailSerializer(course)
        return Response(serializer.data)


def _require_admin(request):
    if request.user.role != "admin":
        return Response({"detail": "Not authorized."}, status=status.HTTP_403_FORBIDDEN)
    return None


class AdminCourseListCreateView(APIView):
    """Admin: list ALL courses (published or not), or create a new course."""

    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        denied = _require_admin(request)
        if denied:
            return denied
        courses = Course.objects.all()
        return Response(AdminCourseSerializer(courses, many=True).data)

    def post(self, request):
        denied = _require_admin(request)
        if denied:
            return denied
        serializer = AdminCourseSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class AdminCourseDetailView(APIView):
    """Admin: view, update, or delete a single course."""

    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, pk):
        denied = _require_admin(request)
        if denied:
            return denied
        try:
            course = Course.objects.get(pk=pk)
        except Course.DoesNotExist:
            return Response({"detail": "Course not found."}, status=status.HTTP_404_NOT_FOUND)
        return Response(AdminCourseSerializer(course).data)

    def patch(self, request, pk):
        denied = _require_admin(request)
        if denied:
            return denied
        try:
            course = Course.objects.get(pk=pk)
        except Course.DoesNotExist:
            return Response({"detail": "Course not found."}, status=status.HTTP_404_NOT_FOUND)
        serializer = AdminCourseSerializer(course, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    def delete(self, request, pk):
        denied = _require_admin(request)
        if denied:
            return denied
        try:
            course = Course.objects.get(pk=pk)
        except Course.DoesNotExist:
            return Response({"detail": "Course not found."}, status=status.HTTP_404_NOT_FOUND)
        course.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class AdminLessonDetailView(APIView):
    """Admin: update a single lesson (e.g. set its video_url)."""

    permission_classes = [permissions.IsAuthenticated]

    def patch(self, request, pk):
        denied = _require_admin(request)
        if denied:
            return denied
        try:
            lesson = Lesson.objects.get(pk=pk)
        except Lesson.DoesNotExist:
            return Response({"detail": "Lesson not found."}, status=status.HTTP_404_NOT_FOUND)
        serializer = AdminLessonSerializer(lesson, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class AdminModuleCreateView(APIView):
    """Admin: create a new module inside a course. Position is auto-calculated."""

    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, course_id):
        denied = _require_admin(request)
        if denied:
            return denied
        try:
            course = Course.objects.get(pk=course_id)
        except Course.DoesNotExist:
            return Response({"detail": "Course not found."}, status=status.HTTP_404_NOT_FOUND)
        serializer = AdminModuleCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        next_position = (Module.objects.filter(course=course).aggregate(m=Max("position"))["m"] or 0) + 1
        serializer.save(course=course, position=next_position)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class AdminModuleDetailView(APIView):
    """Admin: update or delete a single module."""

    permission_classes = [permissions.IsAuthenticated]

    def patch(self, request, pk):
        denied = _require_admin(request)
        if denied:
            return denied
        try:
            module = Module.objects.get(pk=pk)
        except Module.DoesNotExist:
            return Response({"detail": "Module not found."}, status=status.HTTP_404_NOT_FOUND)
        serializer = AdminModuleCreateSerializer(module, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    def delete(self, request, pk):
        denied = _require_admin(request)
        if denied:
            return denied
        try:
            module = Module.objects.get(pk=pk)
        except Module.DoesNotExist:
            return Response({"detail": "Module not found."}, status=status.HTTP_404_NOT_FOUND)
        module.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class AdminLessonCreateView(APIView):
    """Admin: create a new lesson inside a module. Position is auto-calculated."""

    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, module_id):
        denied = _require_admin(request)
        if denied:
            return denied
        try:
            module = Module.objects.get(pk=module_id)
        except Module.DoesNotExist:
            return Response({"detail": "Module not found."}, status=status.HTTP_404_NOT_FOUND)
        serializer = AdminLessonCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        next_position = (Lesson.objects.filter(module=module).aggregate(m=Max("position"))["m"] or 0) + 1        
        serializer.save(module=module, position=next_position)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
<<<<<<< HEAD



class AdminModuleDetailView(APIView):
    """Admin: update or delete a single module."""

    permission_classes = [permissions.IsAuthenticated]

    def patch(self, request, pk):
        denied = _require_admin(request)
        if denied:
            return denied
        try:
            module = Module.objects.get(pk=pk)
        except Module.DoesNotExist:
            return Response({"detail": "Module not found."}, status=status.HTTP_404_NOT_FOUND)
        serializer = AdminModuleCreateSerializer(module, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    def delete(self, request, pk):
        denied = _require_admin(request)
        if denied:
            return denied
        try:
            module = Module.objects.get(pk=pk)
        except Module.DoesNotExist:
            return Response({"detail": "Module not found."}, status=status.HTTP_404_NOT_FOUND)
        module.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
=======
>>>>>>> dcab0faa0b035e5daeb5d27201af45a64c421eb3
