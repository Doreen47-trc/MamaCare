
from django.contrib import admin
from .models import MotherProfile


@admin.register(MotherProfile)
class MotherProfileAdmin(admin.ModelAdmin):

    list_display = (
        'full_name',
        'user',
        'county',
        'town',
        'created_at',
    )

    search_fields = (
        'full_name',
        'user__username',
        'county',
        'town',
    )

    list_filter = (
        'county',
        'created_at',
    )
