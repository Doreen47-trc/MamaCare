
from rest_framework import serializers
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
