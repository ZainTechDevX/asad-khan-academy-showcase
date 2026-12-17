from django.test import TestCase

from apps.courses.models import Course
from apps.enrollments.models import Enrollment, Progress
from apps.users.models import User


class CourseSeedTests(TestCase):
    def test_seed_course_has_required_structure(self):
        course = Course.objects.get(slug="social-media-marketing-meta-ads")
        modules = list(course.modules.all())

        self.assertEqual(len(modules), 12)
        self.assertEqual([module.position for module in modules], list(range(1, 13)))
        self.assertTrue(all(module.lessons.count() == 1 for module in modules))
        self.assertTrue(all(not module.lessons.get().video_url for module in modules))

    def test_enrollment_and_progress_are_unique(self):
        user = User.objects.create_user(email="student@example.com", password="correct horse battery staple")
        course = Course.objects.first()
        lesson = course.modules.first().lessons.first()
        Enrollment.objects.create(user=user, course=course)
        Progress.objects.create(user=user, lesson=lesson)

        with self.assertRaises(Exception):
            Enrollment.objects.create(user=user, course=course)
        with self.assertRaises(Exception):
            Progress.objects.create(user=user, lesson=lesson)
