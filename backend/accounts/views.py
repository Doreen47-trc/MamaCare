
import secrets

from django.db import transaction
from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from carehub.models import FacilityRegistration, HealthcareStaff
from clinical.models import AntenatalVisit
from notifications.models import Notification
from profiles.models import MotherProfile

from .serializers import (
    UserRegistrationSerializer,
    UserLoginSerializer,
)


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
