
from rest_framework import serializers
from django.db import transaction
from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.contrib.auth.tokens import default_token_generator
from django.core.exceptions import ValidationError as DjangoValidationError
from django.utils.encoding import force_str
from django.utils.http import urlsafe_base64_decode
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

        if (
            not user
            and '@' in username
            and not User.objects.filter(username=username).exists()
        ):
            matching_users = User.objects.filter(
                email__iexact=username
            )
            if matching_users.count() == 1:
                user = authenticate(
                    username=matching_users.get().get_username(),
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


class PasswordResetRequestSerializer(serializers.Serializer):
    email = serializers.EmailField()


class PasswordResetConfirmSerializer(serializers.Serializer):
    uid = serializers.CharField()
    token = serializers.CharField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        try:
            user_id = force_str(urlsafe_base64_decode(attrs['uid']))
        except (TypeError, ValueError, OverflowError, UnicodeDecodeError):
            raise serializers.ValidationError({
                'token': 'This password reset link is invalid or expired.'
            })

        user = User.objects.filter(
            pk=user_id,
            is_active=True,
        ).first()

        if not user or not default_token_generator.check_token(
            user,
            attrs['token'],
        ):
            raise serializers.ValidationError({
                'token': 'This password reset link is invalid or expired.'
            })

        try:
            validate_password(attrs['password'], user)
        except DjangoValidationError as error:
            raise serializers.ValidationError({
                'password': error.messages
            })

        attrs['user'] = user
        return attrs

    def save(self):
        user = self.validated_data['user']
        user.set_password(self.validated_data['password'])
        user.save(update_fields=['password'])
        return user


