from django.contrib import admin
from django.urls import include, path, re_path
from django.views.generic import TemplateView

urlpatterns = [
    path("django-admin/", admin.site.urls),
    path("api/auth/", include("apps.users.urls")),
    path("api/enrollments/", include("apps.enrollments.urls")),
    path("api/courses/", include("apps.courses.urls")),
    re_path(r"^(?!api/|django-admin/|django-admin$).*$", TemplateView.as_view(template_name="index.html")),
]
