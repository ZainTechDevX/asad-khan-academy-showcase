from django.urls import path

from .views import (
    CourseListView,
    CourseDetailView,
    AdminCourseListCreateView,
    AdminCourseDetailView,
    AdminLessonDetailView,
    AdminModuleCreateView,
    AdminModuleDetailView,
    AdminLessonCreateView,
    AdminModuleDetailView,
)

urlpatterns = [
    path("", CourseListView.as_view(), name="course_list"),
    path("<int:pk>/", CourseDetailView.as_view(), name="course_detail"),
    path("admin/", AdminCourseListCreateView.as_view(), name="admin_course_list_create"),
    path("admin/<int:pk>/", AdminCourseDetailView.as_view(), name="admin_course_detail"),
    path("admin/lessons/<int:pk>/", AdminLessonDetailView.as_view(), name="admin_lesson_detail"),
    path("admin/<int:course_id>/modules/", AdminModuleCreateView.as_view(), name="admin_module_create"),
    path("admin/modules/<int:pk>/", AdminModuleDetailView.as_view(), name="admin_module_detail"),
    path("admin/modules/<int:module_id>/lessons/", AdminLessonCreateView.as_view(), name="admin_lesson_create"),
<<<<<<< HEAD
    path("admin/modules/<int:pk>/", AdminModuleDetailView.as_view(), name="admin_module_detail"),

]
=======
]
>>>>>>> dcab0faa0b035e5daeb5d27201af45a64c421eb3
