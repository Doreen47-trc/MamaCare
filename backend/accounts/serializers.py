
from rest_framework import serializers
from django.db import transaction
from django.contrib.auth import get_user_model
import re

from carehub.models import HealthFacility, FacilityRegistration

User = get_user_model()


class UserRegistrationSerializer(serializers.ModelSerializer):

    facility = serializers.PrimaryKeyRelatedField(
        queryset=HealthFacility.objects.filter(is_active=True),
        write_only=True
    )

    password = serializers.CharField(
        write_only=True,
        min_length=8
    )

    class Meta:
        model = User
        fields = [
            'id',
            'username',
            'email',
            'phone_number',
            'password',
            'facility',
        ]

    def validate_username(self, value):
        value = value.strip()

        if not re.fullmatch(r'[A-Za-z]+(?: [A-Za-z]+)?', value):
            raise serializers.ValidationError(
                'Enter one or two names using letters only.'
            )

        if User.objects.filter(username__iexact=value).exists():
            raise serializers.ValidationError(
                'This name is already registered. Please use another.'
            )

        return value

    @transaction.atomic
    def create(self, validated_data):

        facility = validated_data.pop('facility')
        password = validated_data.pop('password')

        user = User.objects.create_user(
            password=password,
            role='mother',
            **validated_data
        )

        FacilityRegistration.objects.create(
            mother=user,
            facility=facility
        )

        return user


class UserLoginSerializer(serializers.Serializer):

    username = serializers.CharField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):

        from django.contrib.auth import authenticate

        username = attrs.get('username')
        password = attrs.get('password')

        user = authenticate(
            username=username,
            password=password
        )

        if not user:
            raise serializers.ValidationError(
                'Invalid username or password.'
            )

        if not user.is_active:
            raise serializers.ValidationError(
                'This account is inactive.'
            )

        attrs['user'] = user

        return attrs
