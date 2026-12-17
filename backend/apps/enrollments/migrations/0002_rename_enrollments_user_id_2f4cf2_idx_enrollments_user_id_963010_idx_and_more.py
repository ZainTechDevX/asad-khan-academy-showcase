from django.db import migrations


def repair_enrollment_columns(apps, schema_editor):
    connection = schema_editor.connection
    cursor = connection.cursor()

    columns = {
        column.name
        for column in connection.introspection.get_table_description(cursor, "enrollments_enrollment")
    }
    table_name = schema_editor.quote_name("enrollments_enrollment")
    if "status" not in columns:
        schema_editor.execute(f"ALTER TABLE {table_name} ADD COLUMN status varchar(20)")
        schema_editor.execute(f"UPDATE {table_name} SET status = 'active' WHERE status IS NULL")
        schema_editor.execute(f"ALTER TABLE {table_name} ALTER COLUMN status SET DEFAULT 'active'")
        schema_editor.execute(f"ALTER TABLE {table_name} ALTER COLUMN status SET NOT NULL")
    if "updated_at" not in columns:
        schema_editor.execute(f"ALTER TABLE {table_name} ADD COLUMN updated_at timestamp with time zone")
        schema_editor.execute(f"UPDATE {table_name} SET updated_at = now() WHERE updated_at IS NULL")
        schema_editor.execute(f"ALTER TABLE {table_name} ALTER COLUMN updated_at SET DEFAULT now()")
        schema_editor.execute(f"ALTER TABLE {table_name} ALTER COLUMN updated_at SET NOT NULL")

    columns = {
        column.name
        for column in connection.introspection.get_table_description(cursor, "enrollments_progress")
    }
    table_name = schema_editor.quote_name("enrollments_progress")
    if "is_completed" not in columns:
        schema_editor.execute(f"ALTER TABLE {table_name} ADD COLUMN is_completed boolean")
        schema_editor.execute(f"UPDATE {table_name} SET is_completed = false WHERE is_completed IS NULL")
        schema_editor.execute(f"ALTER TABLE {table_name} ALTER COLUMN is_completed SET DEFAULT false")
        schema_editor.execute(f"ALTER TABLE {table_name} ALTER COLUMN is_completed SET NOT NULL")
    if "watched_seconds" not in columns:
        schema_editor.execute(f"ALTER TABLE {table_name} ADD COLUMN watched_seconds integer")
        schema_editor.execute(f"UPDATE {table_name} SET watched_seconds = 0 WHERE watched_seconds IS NULL")
        schema_editor.execute(f"ALTER TABLE {table_name} ALTER COLUMN watched_seconds SET DEFAULT 0")
        schema_editor.execute(f"ALTER TABLE {table_name} ALTER COLUMN watched_seconds SET NOT NULL")
    for ts_column in ("created_at", "updated_at"):
        columns = {
            column.name
            for column in connection.introspection.get_table_description(cursor, "enrollments_progress")
        }
        if ts_column not in columns:
            schema_editor.execute(f"ALTER TABLE {table_name} ADD COLUMN {ts_column} timestamp with time zone")
            schema_editor.execute(f"UPDATE {table_name} SET {ts_column} = now() WHERE {ts_column} IS NULL")
            schema_editor.execute(f"ALTER TABLE {table_name} ALTER COLUMN {ts_column} SET DEFAULT now()")
            schema_editor.execute(f"ALTER TABLE {table_name} ALTER COLUMN {ts_column} SET NOT NULL")


def reverse_repair_enrollment_columns(apps, schema_editor):
    pass


def fix_indexes(apps, schema_editor):
    connection = schema_editor.connection
    renames = [
        ("enrollments_enrollment", "enrollments_user_id_2f4cf2_idx", "enrollments_user_id_963010_idx", ["user_id", "status"]),
        ("enrollments_enrollment", "enrollments_course__4b3a7c_idx", "enrollments_course__f8877c_idx", ["course_id", "status"]),
        ("enrollments_progress", "enrollments_user_id_3ea9e6_idx", "enrollments_user_id_60c8b5_idx", ["user_id", "is_completed"]),
        ("enrollments_progress", "enrollments_lesson__f4a9ca_idx", "enrollments_lesson__f4c77a_idx", ["lesson_id", "is_completed"]),
    ]
    with connection.cursor() as cursor:
        for table, old_name, new_name, columns in renames:
            cursor.execute("SELECT to_regclass(%s)", [old_name])
            old_exists = cursor.fetchone()[0] is not None
            cursor.execute("SELECT to_regclass(%s)", [new_name])
            new_exists = cursor.fetchone()[0] is not None
            table_q = schema_editor.quote_name(table)
            if old_exists and not new_exists:
                schema_editor.execute(f'ALTER INDEX "{old_name}" RENAME TO "{new_name}"')
            elif not old_exists and not new_exists:
                cols = ", ".join(f'"{c}"' for c in columns)
                schema_editor.execute(f'CREATE INDEX "{new_name}" ON {table_q} ({cols})')


def reverse_fix_indexes(apps, schema_editor):
    pass


class Migration(migrations.Migration):
    atomic = False

    dependencies = [
        ('enrollments', '0001_initial'),
    ]

    operations = [
        migrations.RunPython(repair_enrollment_columns, reverse_repair_enrollment_columns),
        migrations.RunPython(fix_indexes, reverse_fix_indexes),
    ]