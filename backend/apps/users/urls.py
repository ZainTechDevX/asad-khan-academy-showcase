from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from .views import (
    RegisterView,
    CustomTokenObtainPairView,
    ProfileView,
    ChangePasswordView,
    AdminDashboardStatsView,
    AdminUserListView,
    AdminUserDeleteView,
    AdminUserBlockView,
    AdminEnrollmentListView,
    AdminLeadListView,
    AdminEnrollmentDetailView,
    AdminLeadDeleteView,
)

urlpatterns = [
    path("register/", RegisterView.as_view(), name="register"),
    path("login/", CustomTokenObtainPairView.as_view(), name="login"),
    path("login/refresh/", TokenRefreshView.as_view(), name="login_refresh"),
    path("profile/", ProfileView.as_view(), name="profile"),
    path("profile/change-password/", ChangePasswordView.as_view(), name="change_password"),
    path("admin/dashboard-stats/", AdminDashboardStatsView.as_view(), name="admin_dashboard_stats"),
    path("admin/users/", AdminUserListView.as_view(), name="admin_user_list"),
    path("admin/users/<int:pk>/", AdminUserDeleteView.as_view(), name="admin_user_delete"),
    path("admin/users/<int:pk>/block/", AdminUserBlockView.as_view(), name="admin_user_block"),
    path("admin/enrollments/", AdminEnrollmentListView.as_view(), name="admin_enrollment_list"),
    path("admin/enrollments/<int:pk>/", AdminEnrollmentDetailView.as_view(), name="admin_enrollment_detail"),
    path("admin/leads/", AdminLeadListView.as_view(), name="admin_lead_list"),
    path("admin/leads/<int:pk>/", AdminLeadDeleteView.as_view(), name="admin_lead_delete"),
]