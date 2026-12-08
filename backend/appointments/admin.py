from django.contrib import admin
from .models import Appointment


@admin.register(Appointment)
class AppointmentAdmin(admin.ModelAdmin):

    list_display = (
        'mother',
        'pregnancy',
        'appointment_date',
        'appointment_time',
        'clinic_name',
        'status',
    )

    search_fields = (
        'mother__username',
        'clinic_name',
    )

    list_filter = (
        'status',
        'appointment_date',
    )

    ordering = (
        'appointment_date',
    )