from django.db import migrations


def fix_indexes(apps, schema_editor):
    connection = schema_editor.connection
    renames = [
        ("courses_course", "courses_cour_is_publ_6aa1f3_idx", "courses_cou_is_publ_f523ef_idx", ["is_published", "title"]),
        ("courses_lesson", "courses_lesso_module__a6e8b3_idx", "courses_les_module__f2077a_idx", ["module_id", "position"]),
        ("courses_module", "courses_modul_course__9d9f96_idx", "courses_mod_course__973772_idx", ["course_id", "position"]),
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

    dependencies = [
        ('courses', '0002_seed_social_media_course'),
    ]

    operations = [
        migrations.RunPython(fix_indexes, reverse_fix_indexes),
    ]