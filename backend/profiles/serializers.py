
from rest_framework import serializers
from django.db import transaction

from .models import MotherProfile


class MotherProfileSerializer(serializers.ModelSerializer):

    class Meta:
        model = MotherProfile

        fields = [
            'id',
            'user',
            'full_name',
            'date_of_birth',
            'county',
            'town',
            'emergency_contact_name',
            'emergency_contact_phone',
            'created_at',
            'updated_at',
        ]

        read_only_fields = [
            'id',
            'user',
            'created_at',
            'updated_at',
        ]

    @transaction.atomic
    def update(self, instance, validated_data):
        profile = super().update(instance, validated_data)

        if 'full_name' in validated_data:
            name_parts = profile.full_name.split(maxsplit=1)
            profile.user.first_name = name_parts[0] if name_parts else ''
            profile.user.last_name = name_parts[1] if len(name_parts) > 1 else ''
            profile.user.save(update_fields=['first_name', 'last_name'])

        return profile
