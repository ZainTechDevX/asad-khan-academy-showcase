import django.core.validators
from django.db import migrations, models


def fix_indexes(apps, schema_editor):
    connection = schema_editor.connection
    renames = [
        ("leads_lead", "leads_lead_email_6e9f4c_idx", "leads_lead_email_f663dc_idx", ["email"]),
        ("leads_lead", "leads_lead_created_4d20a7_idx", "leads_lead_created_302c6d_idx", ["created_at"]),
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
        ('leads', '0001_initial'),
    ]

    operations = [
        migrations.RunPython(fix_indexes, reverse_fix_indexes),
        migrations.AlterField(
            model_name='lead',
            name='phone',
            field=models.CharField(blank=True, max_length=30, validators=[django.core.validators.RegexValidator('^[0-9+() .-]*$', 'Enter a valid phone number.')]),
        ),
    ]