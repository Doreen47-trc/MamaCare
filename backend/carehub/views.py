
from django.utils import timezone
from django.db import transaction
from django.db.models import Q

from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.exceptions import PermissionDenied

from accounts.models import User
from accounts.serializers import UserRegistrationSerializer

from appointments.models import Appointment
from appointments.serializers import AppointmentSerializer

from profiles.models import MotherProfile
from profiles.serializers import MotherProfileSerializer

from pregnancy.models import Pregnancy
from pregnancy.utils import calculate_pregnancy_progress

from .models import HealthFacility, HealthcareStaff, FacilityRegistration
from .serializers import (
    HealthFacilitySerializer,
    HealthcareStaffSerializer,
)
from .registration_serializers import FacilityRegistrationSerializer
from .permissions import (
    IsActiveHealthcareStaff,
    IsClinicAdministrator,
    IsClinicalStaff,
)


# =====================================================
# HEALTH FACILITY MANAGEMENT
# ADMINISTRATORS ONLY
# =====================================================

class HealthFacilityListCreateView(generics.ListCreateAPIView):
    serializer_class = HealthFacilitySerializer
    permission_classes = [IsAuthenticated, IsClinicAdministrator]

    def get_queryset(self):
        staff = self.request.user.staff_profile
        return HealthFacility.objects.filter(id=staff.facility_id)


class HealthFacilityDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = HealthFacilitySerializer
    permission_classes = [IsAuthenticated, IsClinicAdministrator]

    def get_queryset(self):
        staff = self.request.user.staff_profile
        return HealthFacility.objects.filter(id=staff.facility_id)


# =====================================================
# HEALTHCARE STAFF MANAGEMENT
# ADMINISTRATORS ONLY
# =====================================================

class HealthcareStaffListCreateView(generics.ListCreateAPIView):
    serializer_class = HealthcareStaffSerializer
    permission_classes = [IsAuthenticated, IsClinicAdministrator]

    def get_queryset(self):
        staff = self.request.user.staff_profile
        return HealthcareStaff.objects.filter(
            facility=staff.facility
        ).select_related('user', 'facility')

    def perform_create(self, serializer):
        staff = self.request.user.staff_profile
        serializer.save(facility=staff.facility)


class HealthcareStaffDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = HealthcareStaffSerializer
    permission_classes = [IsAuthenticated, IsClinicAdministrator]

    def get_queryset(self):
        staff = self.request.user.staff_profile
        return HealthcareStaff.objects.filter(
            facility=staff.facility
        ).select_related('user', 'facility')


# =====================================================
# CLINIC DASHBOARD
# ALL ACTIVE HEALTHCARE STAFF
# =====================================================

class ClinicDashboardView(APIView):
    permission_classes = [IsAuthenticated, IsActiveHealthcareStaff]

    def get(self, request):
        staff = request.user.staff_profile
        facility = staff.facility
        today = timezone.localdate()

        appointments = Appointment.objects.filter(
            clinic_name=facility.name
        )

        return Response({
            'facility': facility.name,
            'total_staff': HealthcareStaff.objects.filter(
                facility=facility,
                is_active=True
            ).count(),
            'total_mothers': appointments.values(
                'mother'
            ).distinct().count(),
            'total_appointments': appointments.count(),
            'todays_appointments': appointments.filter(
                appointment_date=today,
                status='scheduled'
            ).count(),
            'upcoming_appointments': appointments.filter(
                appointment_date__gt=today,
                status='scheduled'
            ).count(),
            'completed_appointments': appointments.filter(
                status='completed'
            ).count(),
            'cancelled_appointments': appointments.filter(
                status='cancelled'
            ).count(),
            'scheduled_appointments': appointments.filter(
                status='scheduled'
            ).count(),
        })


# =====================================================
# CLINIC MOTHER LIST
# ALL ACTIVE HEALTHCARE STAFF
# =====================================================

class ClinicMotherListView(APIView):
    permission_classes = [IsAuthenticated, IsActiveHealthcareStaff]

    def get(self, request):
        staff = request.user.staff_profile
        facility = staff.facility

        mother_ids = FacilityRegistration.objects.filter(
            facility=facility,
            is_active=True
        ).values_list('mother_id', flat=True).distinct()

        mothers = User.objects.filter(
            id__in=mother_ids,
            role='mother'
        ).values(
            'id',
            'username',
            'email',
            'phone_number'
        )

        return Response({
            'facility': facility.name,
            'total_mothers': mothers.count(),
            'mothers': list(mothers)
        })


# =====================================================
# AVAILABLE MOTHERS
# ALL ACTIVE HEALTHCARE STAFF
# =====================================================

class AvailableMothersView(APIView):
    permission_classes = [
        IsAuthenticated,
        IsActiveHealthcareStaff,
    ]

    def get(self, request):
        staff = request.user.staff_profile
        search = request.query_params.get('search', '').strip()

        registered_ids = FacilityRegistration.objects.filter(
            facility=staff.facility,
            is_active=True
        ).values_list('mother_id', flat=True)

        mothers = User.objects.filter(
            role='mother'
        ).exclude(
            id__in=registered_ids
        )

        if search:
            mothers = mothers.filter(
                Q(username__icontains=search) |
                Q(email__icontains=search) |
                Q(phone_number__icontains=search)
            )

        mothers = mothers.values(
            'id',
            'username',
            'email',
            'phone_number'
        )[:50]

        return Response({
            'mothers': list(mothers)
        })


# =====================================================
# CREATE AND REGISTER A NEW MOTHER
# ALL ACTIVE HEALTHCARE STAFF
# =====================================================

class ClinicMotherRegistrationView(APIView):
    permission_classes = [
        IsAuthenticated,
        IsActiveHealthcareStaff,
    ]

    @transaction.atomic
    def post(self, request):
        staff = request.user.staff_profile

        # Create the mother's Mama Care account
        serializer = UserRegistrationSerializer(
            data=request.data
        )

        serializer.is_valid(raise_exception=True)
        mother = serializer.save()

        # Automatically register the mother at this facility
        registration = FacilityRegistration.objects.create(
            mother=mother,
            facility=staff.facility,
            registered_by=staff,
            is_active=True,
            notes=request.data.get('notes', '')
        )

        return Response({
            'message': 'New mother account created and registered successfully!',
            'mother': {
                'id': mother.id,
                'username': mother.username,
                'email': mother.email,
                'phone_number': mother.phone_number,
                'role': mother.role,
            },
            'registration': {
                'id': registration.id,
                'facility': staff.facility.name,
            }
        }, status=201)


# =====================================================
# CLINIC MOTHER DETAILS
# ALL ACTIVE HEALTHCARE STAFF
# =====================================================

class ClinicMotherDetailView(APIView):
    permission_classes = [IsAuthenticated, IsActiveHealthcareStaff]

    def get(self, request, pk):
        staff = request.user.staff_profile
        facility = staff.facility

        mother = User.objects.filter(
            id=pk,
            role='mother'
        ).first()

        if not mother:
            return Response(
                {'message': 'Mother not found.'},
                status=404
            )

        is_registered = FacilityRegistration.objects.filter(
            mother=mother,
            facility=facility,
            is_active=True
        ).exists()

        if not is_registered:
            raise PermissionDenied(
                'This mother is not registered at your facility.'
            )

        profile = MotherProfile.objects.filter(
            user=mother
        ).values(
            'full_name',
            'date_of_birth',
            'county',
            'town',
            'emergency_contact_name',
            'emergency_contact_phone'
        ).first()

        pregnancy_records = Pregnancy.objects.filter(
            mother=mother
        )

        pregnancies = []

        for pregnancy in pregnancy_records:
            progress = calculate_pregnancy_progress(
                pregnancy.last_menstrual_period
            )

            pregnancies.append({
                'id': pregnancy.id,
                'last_menstrual_period': pregnancy.last_menstrual_period,
                'due_date': pregnancy.due_date,
                'progress': progress
            })

        appointments = list(
            Appointment.objects.filter(
                mother=mother,
                clinic_name=facility.name
            ).values(
                'id',
                'appointment_date',
                'appointment_time',
                'status',
                'notes'
            )
        )

        return Response({
            'mother': {
                'id': mother.id,
                'username': mother.username,
                'email': mother.email,
                'phone_number': mother.phone_number,
            },
            'profile': profile,
            'pregnancies': pregnancies,
            'appointments': appointments,
        })


# =====================================================
# MOTHER PROFILE UPDATES
# NURSES, MIDWIVES AND DOCTORS
# =====================================================

class ClinicMotherProfileUpdateView(APIView):
    permission_classes = [IsAuthenticated, IsClinicalStaff]

    def patch(self, request, pk):
        staff = request.user.staff_profile
        facility = staff.facility

        mother = User.objects.filter(
            id=pk,
            role='mother'
        ).first()

        if not mother:
            return Response(
                {'message': 'Mother not found.'},
                status=404
            )

        has_appointment = Appointment.objects.filter(
            mother=mother,
            clinic_name=facility.name
        ).exists()

        if not has_appointment:
            raise PermissionDenied(
                'This mother is not registered at your facility.'
            )

        profile, created = MotherProfile.objects.get_or_create(
            user=mother,
            defaults={
                'full_name': mother.get_full_name() or mother.username
            }
        )

        serializer = MotherProfileSerializer(
            profile,
            data=request.data,
            partial=True
        )

        serializer.is_valid(raise_exception=True)
        serializer.save()

        return Response({
            'message': 'Mother profile updated successfully.',
            'profile': serializer.data
        })


# =====================================================
# CLINIC APPOINTMENT LIST
# ALL ACTIVE HEALTHCARE STAFF
# =====================================================

class ClinicAppointmentListView(APIView):
    permission_classes = [IsAuthenticated, IsActiveHealthcareStaff]

    def get(self, request):
        staff = request.user.staff_profile
        facility = staff.facility

        appointments = Appointment.objects.filter(
            clinic_name=facility.name
        ).select_related(
            'mother',
            'pregnancy'
        ).order_by(
            'appointment_date',
            'appointment_time'
        )

        data = appointments.values(
            'id',
            'mother__username',
            'mother__phone_number',
            'appointment_date',
            'appointment_time',
            'clinic_name',
            'status',
            'notes'
        )

        return Response({
            'facility': facility.name,
            'total_appointments': appointments.count(),
            'appointments': list(data)
        })


# =====================================================
# CLINIC APPOINTMENT UPDATES
# NURSES, MIDWIVES AND DOCTORS
# =====================================================

class ClinicAppointmentUpdateView(APIView):
    permission_classes = [IsAuthenticated, IsClinicalStaff]

    def patch(self, request, pk):
        staff = request.user.staff_profile
        facility = staff.facility

        appointment = Appointment.objects.filter(
            id=pk,
            clinic_name=facility.name
        ).first()

        if not appointment:
            return Response(
                {'message': 'Appointment not found at your facility.'},
                status=404
            )

        serializer = AppointmentSerializer(
            appointment,
            data=request.data,
            partial=True
        )

        serializer.is_valid(raise_exception=True)
        serializer.save()

        return Response({
            'message': 'Appointment updated successfully.',
            'appointment': serializer.data
        })


# =====================================================
# TODAY'S CLINIC APPOINTMENTS
# ALL ACTIVE HEALTHCARE STAFF
# =====================================================

class ClinicTodaysAppointmentsView(APIView):
    permission_classes = [IsAuthenticated, IsActiveHealthcareStaff]

    def get(self, request):
        staff = request.user.staff_profile
        facility = staff.facility
        today = timezone.localdate()

        appointments = Appointment.objects.filter(
            clinic_name=facility.name,
            appointment_date=today,
            status='scheduled'
        ).select_related(
            'mother'
        ).order_by(
            'appointment_time'
        )

        data = appointments.values(
            'id',
            'mother__username',
            'mother__phone_number',
            'appointment_date',
            'appointment_time',
            'status',
            'notes'
        )

        return Response({
            'facility': facility.name,
            'date': today,
            'total_appointments': appointments.count(),
            'appointments': list(data)
        })


# =====================================================
# MOTHER FACILITY REGISTRATION
# ADMINISTRATORS CAN VIEW ALL REGISTRATIONS
# ALL ACTIVE HEALTHCARE STAFF CAN REGISTER MOTHERS
# =====================================================

class FacilityRegistrationListCreateView(APIView):

    def get_permissions(self):
        # Only administrators can view the registration records.
        if self.request.method == 'GET':
            permission_classes = [
                IsAuthenticated,
                IsClinicAdministrator,
            ]
        else:
            # All active healthcare staff can register mothers.
            permission_classes = [
                IsAuthenticated,
                IsActiveHealthcareStaff,
            ]

        return [permission() for permission in permission_classes]

    def get(self, request):
        staff = request.user.staff_profile

        registrations = FacilityRegistration.objects.filter(
            facility=staff.facility,
            is_active=True
        ).select_related(
            'mother',
            'facility',
            'registered_by',
            'registered_by__user'
        )

        serializer = FacilityRegistrationSerializer(
            registrations,
            many=True
        )

        return Response({
            'facility': staff.facility.name,
            'total_registered_mothers': registrations.count(),
            'registrations': serializer.data
        })

    def post(self, request):
        staff = request.user.staff_profile

        serializer = FacilityRegistrationSerializer(
            data={
                **request.data,
                'facility': staff.facility.id
            }
        )

        serializer.is_valid(raise_exception=True)

        mother = serializer.validated_data['mother']

        registration, created = FacilityRegistration.objects.get_or_create(
            mother=mother,
            facility=staff.facility,
            defaults={
                'registered_by': staff,
                'is_active': True,
                'notes': serializer.validated_data.get('notes', '')
            }
        )

        if not created:
            if registration.is_active:
                return Response({
                    'message': 'This mother is already registered at your facility.'
                }, status=400)

            registration.is_active = True
            registration.registered_by = staff
            registration.notes = serializer.validated_data.get(
                'notes',
                registration.notes
            )
            registration.save()

        return Response({
            'message': 'Mother registered successfully.',
            'registration': FacilityRegistrationSerializer(
                registration
            ).data
        }, status=201)


# =====================================================
# FACILITY REGISTRATION DETAILS
# ADMINISTRATORS ONLY
# =====================================================

class FacilityRegistrationDetailView(APIView):
    permission_classes = [
        IsAuthenticated,
        IsClinicAdministrator,
    ]

    def get_object(self, request, pk):
        staff = request.user.staff_profile

        return FacilityRegistration.objects.filter(
            id=pk,
            facility=staff.facility
        ).first()

    def get(self, request, pk):
        registration = self.get_object(request, pk)

        if not registration:
            return Response(
                {'message': 'Registration not found.'},
                status=404
            )

        serializer = FacilityRegistrationSerializer(registration)
        return Response(serializer.data)

    def patch(self, request, pk):
        registration = self.get_object(request, pk)

        if not registration:
            return Response(
                {'message': 'Registration not found.'},
                status=404
            )

        registration.is_active = request.data.get(
            'is_active',
            registration.is_active
        )

        registration.notes = request.data.get(
            'notes',
            registration.notes
        )

        registration.save()

        return Response({
            'message': 'Registration updated successfully.',
            'registration': FacilityRegistrationSerializer(
                registration
            ).data
        })
