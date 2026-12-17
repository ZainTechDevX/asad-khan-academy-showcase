from django.contrib.auth import get_user_model
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from apps.enrollments.models import Enrollment
from apps.leads.models import Lead

User = get_user_model()


class RegisterSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=200)
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=8)
    phone = serializers.CharField(max_length=30, required=False, allow_blank=True)
    city = serializers.CharField(max_length=100, required=False, allow_blank=True)
    course_id = serializers.IntegerField(required=False, allow_null=True)

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return value

    def create(self, validated_data):
        course = validated_data.pop("course_id", None)
        password = validated_data.pop("password")
        phone = validated_data.pop("phone", "")
        city = validated_data.pop("city", "")
        full_name = validated_data.pop("full_name")
        email = validated_data.pop("email")

        first_name, _, last_name = full_name.partition(" ")
        user = User(email=email, first_name=first_name, last_name=last_name)
        user.set_password(password)
        user.save()

        Lead.objects.create(
            full_name=full_name,
            email=email,
            phone=phone,
            city=city,
            source="website_registration",
            interested_course_id=course,
        )

        if course:
            Enrollment.objects.get_or_create(user=user, course_id=course)

        return user


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token["role"] = user.role
        token["full_name"] = f"{user.first_name} {user.last_name}".strip()
        return token


class ProfileSerializer(serializers.ModelSerializer):
    """Used by both students and admin to view/update their own profile."""

    phone = serializers.CharField(max_length=30, required=False, allow_blank=True)
    city = serializers.CharField(max_length=100, required=False, allow_blank=True)

    class Meta:
        model = User
        fields = ["id", "email", "first_name", "last_name", "phone", "city", "role"]
        read_only_fields = ["id", "role"]

    def validate_email(self, value):
        user = self.instance
        if User.objects.filter(email__iexact=value).exclude(pk=user.pk).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return value


class ChangePasswordSerializer(serializers.Serializer):
    current_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(write_only=True, min_length=8)

    def validate_current_password(self, value):
        user = self.context["request"].user
        if not user.check_password(value):
            raise serializers.ValidationError("Current password is incorrect.")
        return value

    def save(self, **kwargs):
        user = self.context["request"].user
        user.set_password(self.validated_data["new_password"])
        user.save(update_fields=["password"])
        return user