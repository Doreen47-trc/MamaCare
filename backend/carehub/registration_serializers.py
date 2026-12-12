
from rest_framework import serializers

from accounts.models import User
from .models import FacilityRegistration


class FacilityRegistrationSerializer(serializers.ModelSerializer):

    mother_name = serializers.CharField(
        source='mother.username',
        read_only=True
    )

    facility_name = serializers.CharField(
        source='facility.name',
        read_only=True
    )

    registered_by_name = serializers.CharField(
        source='registered_by.user.username',
        read_only=True,
        allow_null=True
    )

    class Meta:
        model = FacilityRegistration

        fields = [
            'id',
            'mother',
            'mother_name',
            'facility',
            'facility_name',
            'registered_by',
            'registered_by_name',
            'registration_date',
            'is_active',
            'notes',
        ]

        read_only_fields = [
            'id',
            'facility',
            'registered_by',
            'registration_date',
        ]

    def validate_mother(self, value):
        if value.role != 'mother':
            raise serializers.ValidationError(
                'You can only register an existing mother account.'
            )

        return value
