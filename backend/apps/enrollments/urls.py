from django.urls import path

from .views import EnrollView, MyCoursesView, MarkLessonCompleteView

urlpatterns = [
    path("enroll/", EnrollView.as_view(), name="enroll"),
    path("my-courses/", MyCoursesView.as_view(), name="my_courses"),
    path("lessons/complete/", MarkLessonCompleteView.as_view(), name="mark_lesson_complete"),
]