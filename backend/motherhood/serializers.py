
from rest_framework import serializers
from .models import MotherhoodResource


class MotherhoodResourceSerializer(serializers.ModelSerializer):

    class Meta:
        model = MotherhoodResource

        fields = [
            'id',
            'title',
            'category',
            'pregnancy_week',
            'summary',
            'content',
            'is_medically_reviewed',
            'is_published',
            'created_at',
            'updated_at',
        ]

        read_only_fields = [
            'id',
            'created_at',
            'updated_at',
        ]
