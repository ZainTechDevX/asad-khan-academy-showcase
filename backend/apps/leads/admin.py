import csv

from django.contrib import admin
from django.http import HttpResponse

from .models import Lead


@admin.action(description="Export selected leads as CSV")
def export_leads_csv(modeladmin, request, queryset):
    response = HttpResponse(content_type="text/csv")
    response["Content-Disposition"] = 'attachment; filename="leads.csv"'
    writer = csv.writer(response)
    writer.writerow(["Full name", "Email", "Phone", "City", "Source", "Interested course", "Created at"])
    for lead in queryset.select_related("interested_course"):
        writer.writerow([
            lead.full_name,
            lead.email,
            lead.phone,
            lead.city,
            lead.source,
            lead.interested_course.title if lead.interested_course else "",
            lead.created_at.isoformat(),
        ])
    return response


@admin.register(Lead)
class LeadAdmin(admin.ModelAdmin):
    list_display = ["full_name", "email", "phone", "city", "source", "interested_course", "created_at"]
    list_filter = ["source", "city", "interested_course", "created_at"]
    search_fields = ["full_name", "email", "phone", "city", "source"]
    ordering = ["-created_at"]
    actions = [export_leads_csv]
