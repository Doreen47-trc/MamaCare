
from django.contrib import admin
from .models import MotherhoodResource


@admin.register(MotherhoodResource)
class MotherhoodResourceAdmin(admin.ModelAdmin):

    list_display = (
        'title',
        'category',
        'pregnancy_week',
        'is_medically_reviewed',
        'is_published',
        'created_at',
    )

    search_fields = (
        'title',
        'summary',
        'content',
    )

    list_filter = (
        'category',
        'is_medically_reviewed',
        'is_published',
    )

    ordering = ('category', 'pregnancy_week')
