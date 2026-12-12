
import secrets

from django.conf import settings
from django.contrib.auth import get_user_model
from django.contrib.auth.tokens import default_token_generator
from django.core.mail import send_mail
from django.db import transaction
from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from django.utils.encoding import force_bytes
from django.utils.http import urlsafe_base64_encode

from carehub.models import FacilityRegistration, HealthcareStaff
from clinical.models import AntenatalVisit
from notifications.models import Notification
from profiles.models import MotherProfile

from .serializers import (
    UserRegistrationSerializer,
    UserLoginSerializer,
    PasswordResetRequestSerializer,
    PasswordResetConfirmSerializer,
)

User = get_user_model()


class UserRegistrationView(generics.CreateAPIView):
    serializer_class = UserRegistrationSerializer
    permission_classes = [AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        return Response(
            {
                'message': 'Mama Care account created successfully!',
                'user': {
                    'id': user.id,
                    'username': user.username,
                    'email': user.email,
                    'role': user.role,
                }
            },
            status=status.HTTP_201_CREATED
        )


class UserLoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = UserLoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        user = serializer.validated_data['user']
        refresh = RefreshToken.for_user(user)

        return Response({
            'message': 'Login successful!',
            'access': str(refresh.access_token),
            'refresh': str(refresh),
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'role': user.role,
            }
        }, status=status.HTTP_200_OK)


class PasswordResetRequestView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = PasswordResetRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        email = serializer.validated_data['email']
        matching_users = User.objects.filter(
            email__iexact=email,
            is_active=True,
        )

        if matching_users.count() == 1:
            user = matching_users.get()
            uid = urlsafe_base64_encode(force_bytes(user.pk))
            token = default_token_generator.make_token(user)
            reset_url = (
                f"{settings.FRONTEND_URL}/reset-password/{uid}/{token}"
            )

            send_mail(
                subject='Reset your Mama Care password',
                message=(
                    'Use the link below to reset your Mama Care password. '
                    'If you did not request a reset, you can ignore this '
                    'email.\n\n'
                    f'{reset_url}'
                ),
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[user.email],
                fail_silently=False,
            )

        return Response({
            'message': (
                'If an active account uses that email, a password reset '
                'link has been sent.'
            )
        }, status=status.HTTP_200_OK)


class PasswordResetConfirmView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = PasswordResetConfirmSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()

        return Response({
            'message': 'Your password has been reset. You can now sign in.'
        }, status=status.HTTP_200_OK)


class CurrentUserView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user

        return Response({
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'phone_number': user.phone_number,
            'role': user.role,
        })

    @transaction.atomic
    def delete(self, request):
        user = request.user

        MotherProfile.objects.filter(user=user).update(
            full_name='Deleted user',
            date_of_birth=None,
            county='',
            town='',
            emergency_contact_name='',
            emergency_contact_phone='',
        )
        AntenatalVisit.objects.filter(mother=user).update(
            symptoms='',
            clinical_observations='',
            test_results='',
            treatment_plan='',
        )
        FacilityRegistration.objects.filter(mother=user).update(
            is_active=False,
            notes='',
        )
        user.appointments.update(notes='')
        Notification.objects.filter(user=user).delete()

        staff_profile = getattr(user, 'staff_profile', None)
        if staff_profile:
            staff_profile.is_active = False
            staff_profile.registration_number = (
                f"DELETED-{staff_profile.id}-{secrets.token_hex(4)}"
            )
            staff_profile.save(update_fields=[
                'is_active',
                'registration_number',
            ])

        user.username = f"deleted-user-{user.id}-{secrets.token_hex(4)}"
        user.first_name = ''
        user.last_name = ''
        user.email = ''
        user.phone_number = ''
        user.is_active = False
        user.set_unusable_password()
        user.save(update_fields=[
            'username',
            'first_name',
            'last_name',
            'email',
            'phone_number',
            'is_active',
            'password',
        ])

        return Response({
            'message': 'Your account has been deleted and personal details anonymized.'
        }, status=status.HTTP_200_OK)
