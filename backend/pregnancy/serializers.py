
from rest_framework import serializers
from .models import Pregnancy


class PregnancySerializer(serializers.ModelSerializer):

    class Meta:
        model = Pregnancy

        fields = [
            'id',
            'mother',
            'last_menstrual_period',
            'due_date',
            'created_at',
            'updated_at',
        ]

        read_only_fields = [
            'id',
            'mother',
            'due_date',
            'created_at',
            'updated_at',
        ]
