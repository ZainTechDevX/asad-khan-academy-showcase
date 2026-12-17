from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):
    initial = True
    dependencies = [("courses", "0001_initial")]
    operations = [
        migrations.CreateModel(
            name="Lead",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("full_name", models.CharField(max_length=200)),
                ("email", models.EmailField(max_length=254)),
                ("phone", models.CharField(blank=True, max_length=30)),
                ("city", models.CharField(blank=True, max_length=100)),
                ("source", models.CharField(blank=True, max_length=100)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("interested_course", models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name="leads", to="courses.course")),
            ],
            options={"ordering": ["-created_at"]},
        ),
        migrations.AddIndex(model_name="lead", index=models.Index(fields=["email"], name="leads_lead_email_6e9f4c_idx")),
        migrations.AddIndex(model_name="lead", index=models.Index(fields=["created_at"], name="leads_lead_created_4d20a7_idx")),
    ]
