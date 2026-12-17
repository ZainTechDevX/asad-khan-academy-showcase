from django.contrib.auth import get_user_model
from rest_framework import serializers as drf_serializers
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView

from apps.courses.models import Course
from apps.enrollments.models import Enrollment
from apps.leads.models import Lead

from .serializers import (
    RegisterSerializer,
    CustomTokenObtainPairSerializer,
    ProfileSerializer,
    ChangePasswordSerializer,
)

User = get_user_model()


class RegisterView(APIView):
    permission_classes = [AllowAny]
    throttle_scope = "register"

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response(
            {"message": "Registration successful.", "email": user.email},
            status=status.HTTP_201_CREATED,
        )


class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer


class ProfileView(APIView):
    """Logged-in user (student or admin) views/updates their own profile."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = ProfileSerializer(request.user)
        return Response(serializer.data)

    def patch(self, request):
        serializer = ProfileSerializer(request.user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class ChangePasswordView(APIView):
    """Logged-in user (student or admin) changes their own password."""

    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response({"message": "Password updated successfully."})


class AdminDashboardStatsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != "admin":
            return Response(
                {"detail": "Not authorized."}, status=status.HTTP_403_FORBIDDEN
            )

        data = {
            "total_users": User.objects.count(),
            "total_courses": Course.objects.count(),
            "total_enrollments": Enrollment.objects.count(),
            "total_leads": Lead.objects.count(),
        }
        return Response(data)


class AdminUserListSerializer(drf_serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "email", "first_name", "last_name", "phone", "city", "role", "date_joined", "is_active"]


class AdminUserListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != "admin":
            return Response(
                {"detail": "Not authorized."}, status=status.HTTP_403_FORBIDDEN
            )
        users = User.objects.all().order_by("-date_joined")
        serializer = AdminUserListSerializer(users, many=True)
        return Response(serializer.data)


class AdminUserDeleteView(APIView):
    """Admin: delete a single user account. Admin-only, cannot delete own account."""

    permission_classes = [IsAuthenticated]

    def delete(self, request, pk):
        if request.user.role != "admin":
            return Response(
                {"detail": "Not authorized."}, status=status.HTTP_403_FORBIDDEN
            )

        if request.user.pk == pk:
            return Response(
                {"detail": "You cannot delete your own account."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            user = User.objects.get(pk=pk)
        except User.DoesNotExist:
            return Response({"detail": "User not found."}, status=status.HTTP_404_NOT_FOUND)

        user.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class AdminUserBlockView(APIView):
    """Admin: block or unblock a user account by toggling is_active.
    A blocked (is_active=False) user cannot log in, and their email stays
    permanently reserved so it can never be used to register again.
    """

    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        if request.user.role != "admin":
            return Response(
                {"detail": "Not authorized."}, status=status.HTTP_403_FORBIDDEN
            )

        if request.user.pk == pk:
            return Response(
                {"detail": "You cannot block your own account."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            user = User.objects.get(pk=pk)
        except User.DoesNotExist:
            return Response({"detail": "User not found."}, status=status.HTTP_404_NOT_FOUND)

        user.is_active = not user.is_active
        user.save(update_fields=["is_active"])

        serializer = AdminUserListSerializer(user)
        return Response(serializer.data)


class AdminEnrollmentListSerializer(drf_serializers.ModelSerializer):
    user_email = drf_serializers.CharField(source="user.email", read_only=True)
    user_name = drf_serializers.SerializerMethodField()
    course_title = drf_serializers.CharField(source="course.title", read_only=True)

    class Meta:
        model = Enrollment
        fields = ["id", "user", "user_email", "user_name", "course", "course_title", "status", "enrolled_at"]

    def get_user_name(self, obj):
        return f"{obj.user.first_name} {obj.user.last_name}".strip()


class AdminEnrollmentListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != "admin":
            return Response(
                {"detail": "Not authorized."}, status=status.HTTP_403_FORBIDDEN
            )
        enrollments = Enrollment.objects.select_related("user", "course").all().order_by("-enrolled_at")
        serializer = AdminEnrollmentListSerializer(enrollments, many=True)
        return Response(serializer.data)


class AdminLeadListSerializer(drf_serializers.ModelSerializer):
    class Meta:
        model = Lead
        fields = ["id", "full_name", "email", "phone", "city", "source", "interested_course", "created_at"]


class AdminLeadListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != "admin":
            return Response(
                {"detail": "Not authorized."}, status=status.HTTP_403_FORBIDDEN
            )
        leads = Lead.objects.all().order_by("-created_at")
        serializer = AdminLeadListSerializer(leads, many=True)
        return Response(serializer.data)


class AdminEnrollmentDetailView(APIView):
    """Admin: block/unblock or remove an enrollment."""

    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        if request.user.role != "admin":
            return Response({"detail": "Not authorized."}, status=status.HTTP_403_FORBIDDEN)
        try:
            enrollment = Enrollment.objects.get(pk=pk)
        except Enrollment.DoesNotExist:
            return Response({"detail": "Not found."}, status=status.HTTP_404_NOT_FOUND)
        if enrollment.status == Enrollment.Status.CANCELLED:
            enrollment.status = Enrollment.Status.ACTIVE
        else:
            enrollment.status = Enrollment.Status.CANCELLED
        enrollment.save()
        return Response(AdminEnrollmentListSerializer(enrollment).data)

    def delete(self, request, pk):
        if request.user.role != "admin":
            return Response({"detail": "Not authorized."}, status=status.HTTP_403_FORBIDDEN)
        try:
            enrollment = Enrollment.objects.get(pk=pk)
        except Enrollment.DoesNotExist:
            return Response({"detail": "Not found."}, status=status.HTTP_404_NOT_FOUND)
        enrollment.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class AdminLeadDeleteView(APIView):
    """Admin: delete a single lead."""

    permission_classes = [IsAuthenticated]

    def delete(self, request, pk):
        if request.user.role != "admin":
            return Response({"detail": "Not authorized."}, status=status.HTTP_403_FORBIDDEN)
        try:
            lead = Lead.objects.get(pk=pk)
        except Lead.DoesNotExist:
            return Response({"detail": "Not found."}, status=status.HTTP_404_NOT_FOUND)
        lead.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)