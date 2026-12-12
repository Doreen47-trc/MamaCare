
from django.contrib.auth import get_user_model
from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.permissions import (
    AllowAny,
    IsAuthenticated,
)

from .models import (
    HealthFacility,
    HealthcareStaff,
    FacilityRegistration,
)

from .serializers import (
    HealthFacilitySerializer,
    HealthcareStaffSerializer,
)

from .registration_serializers import (
    FacilityRegistrationSerializer,
)

from .permissions import (
    IsClinicAdministrator,
    IsActiveHealthcareStaff,
)

from pregnancy.models import Pregnancy
from pregnancy.serializers import PregnancySerializer


User = get_user_model()


class PublicHealthFacilityListView(generics.ListAPIView):
    serializer_class = HealthFacilitySerializer
    permission_classes = [AllowAny]

    queryset = HealthFacility.objects.filter(
        is_active=True
    ).order_by('name')


class HealthFacilityListCreateView(generics.ListCreateAPIView):
    serializer_class = HealthFacilitySerializer

    permission_classes = [
        IsAuthenticated,
        IsClinicAdministrator,
    ]

    def get_queryset(self):
        return HealthFacility.objects.filter(
            staff_members__user=self.request.user
        ).distinct()


class HealthFacilityDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = HealthFacilitySerializer

    permission_classes = [
        IsAuthenticated,
        IsClinicAdministrator,
    ]

    def get_queryset(self):
        return HealthFacility.objects.filter(
            staff_members__user=self.request.user
        ).distinct()


class HealthcareStaffListCreateView(generics.ListCreateAPIView):
    serializer_class = HealthcareStaffSerializer

    permission_classes = [
        IsAuthenticated,
        IsClinicAdministrator,
    ]

    def get_queryset(self):
        return HealthcareStaff.objects.filter(
            facility=self.request.user.staff_profile.facility
        )


class HealthcareStaffDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = HealthcareStaffSerializer

    permission_classes = [
        IsAuthenticated,
        IsClinicAdministrator,
    ]

    def get_queryset(self):
        return HealthcareStaff.objects.filter(
            facility=self.request.user.staff_profile.facility
        )


class ClinicDashboardView(generics.GenericAPIView):

    permission_classes = [
        IsAuthenticated,
        IsActiveHealthcareStaff,
    ]

    def get(self, request):
        facility = request.user.staff_profile.facility

        registrations = FacilityRegistration.objects.filter(
            facility=facility,
            is_active=True,
        )

        total_staff = HealthcareStaff.objects.filter(
            facility=facility
        ).count()

        return Response({
            'facility': facility.name,
            'total_mothers': registrations.values(
                'mother'
            ).distinct().count(),
            'total_staff': total_staff,
        })


class ClinicMotherListView(generics.ListAPIView):

    permission_classes = [
        IsAuthenticated,
        IsActiveHealthcareStaff,
    ]

    def get_queryset(self):
        facility = self.request.user.staff_profile.facility

        return User.objects.filter(
            facility_registrations__facility=facility,
            facility_registrations__is_active=True,
            role='mother',
        ).distinct()

    def list(self, request, *args, **kwargs):
        mothers = self.get_queryset()

        data = [
            {
                'id': mother.id,
                'username': mother.username,
                'email': mother.email,
                'phone_number': mother.phone_number,
            }
            for mother in mothers
        ]

        return Response(data)


class AvailableMothersView(generics.ListAPIView):

    permission_classes = [
        IsAuthenticated,
        IsActiveHealthcareStaff,
    ]

    def get(self, request):
        facility = request.user.staff_profile.facility

        registered_ids = FacilityRegistration.objects.filter(
            facility=facility,
            is_active=True,
        ).values_list('mother_id', flat=True)

        mothers = User.objects.filter(
            role='mother',
        ).exclude(
            id__in=registered_ids
        )

        return Response([
            {
                'id': mother.id,
                'username': mother.username,
                'email': mother.email,
                'phone_number': mother.phone_number,
            }
            for mother in mothers
        ])


class ClinicMotherRegistrationView(generics.CreateAPIView):

    serializer_class = FacilityRegistrationSerializer

    permission_classes = [
        IsAuthenticated,
        IsActiveHealthcareStaff,
    ]

    def create(self, request, *args, **kwargs):
        facility = request.user.staff_profile.facility

        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        mother = serializer.validated_data['mother']

        registration, created = FacilityRegistration.objects.get_or_create(
            mother=mother,
            facility=facility,
            defaults={
                'registered_by': request.user.staff_profile,
            }
        )

        if not created and not registration.is_active:
            registration.is_active = True
            registration.registered_by = request.user.staff_profile
            registration.save()

        return Response(
            self.get_serializer(registration).data,
            status=status.HTTP_201_CREATED if created else status.HTTP_200_OK
        )


class ClinicMotherDetailView(generics.GenericAPIView):

    permission_classes = [
        IsAuthenticated,
        IsActiveHealthcareStaff,
    ]

    def get(self, request, pk):
        facility = request.user.staff_profile.facility

        registration = FacilityRegistration.objects.filter(
            mother_id=pk,
            facility=facility,
            is_active=True,
        ).select_related('mother').first()

        if not registration:
            return Response(
                {'error': 'Mother not found in this clinic.'},
                status=status.HTTP_404_NOT_FOUND
            )

        mother = registration.mother

        pregnancies = Pregnancy.objects.filter(
            mother=mother
        ).order_by('-created_at')

        return Response({
            'id': mother.id,
            'username': mother.username,
            'email': mother.email,
            'phone_number': mother.phone_number,
            'pregnancies': PregnancySerializer(
                pregnancies,
                many=True
            ).data,
        })


class FacilityRegistrationListCreateView(generics.ListCreateAPIView):

    serializer_class = FacilityRegistrationSerializer

    permission_classes = [
        IsAuthenticated,
        IsActiveHealthcareStaff,
    ]

    def get_queryset(self):
        return FacilityRegistration.objects.filter(
            facility=self.request.user.staff_profile.facility
        )

    def perform_create(self, serializer):
        serializer.save(
            facility=self.request.user.staff_profile.facility,
            registered_by=self.request.user.staff_profile,
        )


class FacilityRegistrationDetailView(generics.RetrieveUpdateDestroyAPIView):

    serializer_class = FacilityRegistrationSerializer

    permission_classes = [
        IsAuthenticated,
        IsClinicAdministrator,
    ]

    def get_queryset(self):
        return FacilityRegistration.objects.filter(
            facility=self.request.user.staff_profile.facility
        )
