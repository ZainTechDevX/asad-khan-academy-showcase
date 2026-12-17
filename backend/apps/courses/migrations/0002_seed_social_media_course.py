from decimal import Decimal

from django.db import migrations
from django.utils import timezone


MODULE_TITLES = [
    "Introduction of Course",
    "Business Page Basic Setting",
    "Business Manager",
    "Event Manager",
    "Custom Audience",
    "Lookalike Audience",
    "Commerce Manager",
    "All Campaign Objectives Explained",
    "Creating Practical Campaign",
    "Strategies and Roadmap",
    "Messenger and Instagram Automation",
    "Ad Creative and Ad Copy Creation and Strategy",
]


def repair_position_columns(apps, schema_editor):
    connection = schema_editor.connection
    cursor = connection.cursor()
    for table in ("courses_module", "courses_lesson"):
        columns = {
            column.name
            for column in connection.introspection.get_table_description(cursor, table)
        }
        table_name = schema_editor.quote_name(table)

        if "position" not in columns:
            schema_editor.execute(f"ALTER TABLE {table_name} ADD COLUMN position integer")
            if "order_index" in columns:
                schema_editor.execute(
                    f"UPDATE {table_name} SET position = order_index WHERE position IS NULL"
                )
            schema_editor.execute(f"UPDATE {table_name} SET position = 1 WHERE position IS NULL")
            schema_editor.execute(f"ALTER TABLE {table_name} ALTER COLUMN position SET DEFAULT 1")
            schema_editor.execute(f"ALTER TABLE {table_name} ALTER COLUMN position SET NOT NULL")

        if "order_index" in columns:
            schema_editor.execute(f"ALTER TABLE {table_name} ALTER COLUMN order_index DROP NOT NULL")

        if "duration_minutes" in columns:
            schema_editor.execute(f"ALTER TABLE {table_name} ALTER COLUMN duration_minutes DROP NOT NULL")

        if "description" not in columns:
            schema_editor.execute(f"ALTER TABLE {table_name} ADD COLUMN description text")
            schema_editor.execute(f"UPDATE {table_name} SET description = '' WHERE description IS NULL")
            schema_editor.execute(f"ALTER TABLE {table_name} ALTER COLUMN description SET DEFAULT ''")
            schema_editor.execute(f"ALTER TABLE {table_name} ALTER COLUMN description SET NOT NULL")

        for ts_column in ("created_at", "updated_at"):
            columns = {
                column.name
                for column in connection.introspection.get_table_description(cursor, table)
            }
            if ts_column not in columns:
                schema_editor.execute(
                    f"ALTER TABLE {table_name} ADD COLUMN {ts_column} timestamp with time zone"
                )
                schema_editor.execute(
                    f"UPDATE {table_name} SET {ts_column} = now() WHERE {ts_column} IS NULL"
                )
                schema_editor.execute(
                    f"ALTER TABLE {table_name} ALTER COLUMN {ts_column} SET DEFAULT now()"
                )
                schema_editor.execute(
                    f"ALTER TABLE {table_name} ALTER COLUMN {ts_column} SET NOT NULL"
                )


def preserve_position_columns(apps, schema_editor):
    pass


def seed_course(apps, schema_editor):
    Course = apps.get_model("courses", "Course")
    Module = apps.get_model("courses", "Module")
    Lesson = apps.get_model("courses", "Lesson")

    course = Course.objects.filter(slug="social-media-marketing-meta-ads").first()
    if course is None:
        course_columns = {
            column.name
            for column in schema_editor.connection.introspection.get_table_description(
                schema_editor.connection.cursor(),
                "courses_course",
            )
        }
        now = timezone.now()
        if "price" in course_columns:
            with schema_editor.connection.cursor() as cursor:
                cursor.execute(
                    """
                    INSERT INTO courses_course
                        (title, slug, description, price, is_published, created_at, updated_at)
                    VALUES (%s, %s, %s, %s, %s, %s, %s)
                    """,
                    [
                        "Social Media Marketing / Meta Ads Marketing (Facebook Ads & Instagram Ads)",
                        "social-media-marketing-meta-ads",
                        "A practical course covering Facebook Ads and Instagram Ads with Meta tools and campaign strategy.",
                        Decimal("0.00"),
                        False,
                        now,
                        now,
                    ],
                )
            course = Course.objects.get(slug="social-media-marketing-meta-ads")
        else:
            course = Course.objects.create(
                title="Social Media Marketing / Meta Ads Marketing (Facebook Ads & Instagram Ads)",
                slug="social-media-marketing-meta-ads",
                description="A practical course covering Facebook Ads and Instagram Ads with Meta tools and campaign strategy.",
                is_published=False,
            )

    for position, title in enumerate(MODULE_TITLES, start=1):
        module, _ = Module.objects.get_or_create(course=course, position=position, defaults={"title": title})
        Lesson.objects.get_or_create(
            module=module,
            position=1,
            defaults={"title": f"{title} Placeholder Lesson", "video_url": ""},
        )


def remove_course(apps, schema_editor):
    Course = apps.get_model("courses", "Course")
    Course.objects.filter(slug="social-media-marketing-meta-ads").delete()


class Migration(migrations.Migration):
    atomic = False
    dependencies = [("courses", "0001_initial")]
    operations = [
        migrations.RunPython(repair_position_columns, preserve_position_columns),
        migrations.RunPython(seed_course, remove_course),
    ]