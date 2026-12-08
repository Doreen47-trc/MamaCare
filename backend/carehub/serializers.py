
from rest_framework import serializers
from .models import HealthFacility, HealthcareStaff


class HealthFacilitySerializer(serializers.ModelSerializer):

    class Meta:
        model = HealthFacility

        fields = [
            'id',
            'name',
            'facility_type',
            'county',
            'town',
            'address',
            'phone_number',
            'email',
            'is_active',
            'created_at',
        ]

        read_only_fields = [
            'id',
            'created_at',
        ]


class HealthcareStaffSerializer(serializers.ModelSerializer):

    class Meta:
        model = HealthcareStaff

        fields = [
            'id',
            'user',
            'facility',
            'staff_role',
            'registration_number',
            'is_active',
            'created_at',
        ]

        read_only_fields = [
            'id',
            'created_at',
        ]
