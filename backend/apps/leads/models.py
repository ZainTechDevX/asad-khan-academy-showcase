from django.core.validators import RegexValidator
from django.db import models

from apps.courses.models import Course


class Lead(models.Model):
    full_name = models.CharField(max_length=200)
    email = models.EmailField()
    phone = models.CharField(
        max_length=30,
        blank=True,
        validators=[RegexValidator(r"^[0-9+() .-]*$", "Enter a valid phone number.")],
    )
    city = models.CharField(max_length=100, blank=True)
    source = models.CharField(max_length=100, blank=True, db_column="hear_about_us")
    interested_course = models.ForeignKey(
        Course, on_delete=models.SET_NULL, null=True, blank=True, related_name="leads"
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["email"]), models.Index(fields=["created_at"])]

    def __str__(self):
        return f"{self.full_name} ({self.email})"
