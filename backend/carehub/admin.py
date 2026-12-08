
from django.contrib import admin
from .models import HealthFacility, HealthcareStaff


@admin.register(HealthFacility)
class HealthFacilityAdmin(admin.ModelAdmin):

    list_display = (
        'name',
        'facility_type',
        'county',
        'town',
        'phone_number',
        'is_active',
    )

    search_fields = (
        'name',
        'county',
        'town',
    )

    list_filter = (
        'facility_type',
        'county',
        'is_active',
    )

    ordering = ('name',)


@admin.register(HealthcareStaff)
class HealthcareStaffAdmin(admin.ModelAdmin):

    list_display = (
        'user',
        'facility',
        'staff_role',
        'registration_number',
        'is_active',
    )

    search_fields = (
        'user__username',
        'registration_number',
        'facility__name',
    )

    list_filter = (
        'staff_role',
        'facility',
        'is_active',
    )
