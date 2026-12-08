from django.contrib import admin
from .models import Pregnancy


@admin.register(Pregnancy)
class PregnancyAdmin(admin.ModelAdmin):

    list_display = (
        'mother',
        'last_menstrual_period',
        'due_date',
        'created_at',
    )

    search_fields = (
        'mother__username',
        'mother__email',
    )

    list_filter = (
        'due_date',
        'created_at',
    )