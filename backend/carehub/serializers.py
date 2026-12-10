
from django.contrib.auth import get_user_model
from django.db import transaction
from rest_framework import serializers

from .models import HealthFacility, HealthcareStaff

User = get_user_model()


class HealthFacilitySerializer(serializers.ModelSerializer):

    class Meta:
        model = HealthFacility
        fields = [
            'id', 'name', 'facility_type', 'county', 'town',
            'address', 'phone_number', 'email', 'is_active',
            'created_at',
        ]
        read_only_fields = ['id', 'created_at']


class HealthcareStaffSerializer(serializers.ModelSerializer):

    username = serializers.CharField(write_only=True, required=False)
    email = serializers.EmailField(
        write_only=True, required=False, allow_blank=True
    )
    phone_number = serializers.CharField(
        write_only=True, required=False, allow_blank=True
    )
    password = serializers.CharField(
        write_only=True, min_length=8, required=False
    )

    staff_name = serializers.CharField(
        source='user.username', read_only=True
    )
    staff_email = serializers.EmailField(
        source='user.email', read_only=True
    )
    staff_phone = serializers.CharField(
        source='user.phone_number', read_only=True
    )

    class Meta:
        model = HealthcareStaff
        fields = [
            'id', 'user', 'username', 'email', 'phone_number',
            'password', 'staff_name', 'staff_email', 'staff_phone',
            'facility', 'staff_role', 'registration_number',
            'is_active', 'created_at',
        ]
        read_only_fields = [
    'id',
    'user',
    'facility',
    'created_at',
    'staff_name',
    'staff_email',
    'staff_phone',
]

    def validate_username(self, value):
        queryset = User.objects.filter(username=value)

        if self.instance:
            queryset = queryset.exclude(pk=self.instance.user_id)

        if queryset.exists():
            raise serializers.ValidationError(
                'This username is already taken.'
            )

        return value

    def validate_registration_number(self, value):
        queryset = HealthcareStaff.objects.filter(
            registration_number=value
        )

        if self.instance:
            queryset = queryset.exclude(pk=self.instance.pk)

        if queryset.exists():
            raise serializers.ValidationError(
                'This registration number is already in use.'
            )

        return value

    @transaction.atomic
    def create(self, validated_data):
        username = validated_data.pop('username')
        email = validated_data.pop('email', '')
        phone_number = validated_data.pop('phone_number', '')
        password = validated_data.pop('password')

        staff_role = validated_data['staff_role']

        user = User.objects.create_user(
            username=username,
            email=email,
            phone_number=phone_number,
            password=password,
            role=staff_role,
        )

        return HealthcareStaff.objects.create(
            user=user,
            **validated_data
        )

    @transaction.atomic
    def update(self, instance, validated_data):
        user = instance.user

        username = validated_data.pop('username', None)
        email = validated_data.pop('email', None)
        phone_number = validated_data.pop('phone_number', None)
        password = validated_data.pop('password', None)

        if username is not None:
            user.username = username

        if email is not None:
            user.email = email

        if phone_number is not None:
            user.phone_number = phone_number

        if password:
            user.set_password(password)

        if 'staff_role' in validated_data:
            user.role = validated_data['staff_role']

        user.save()

        return super().update(instance, validated_data)
