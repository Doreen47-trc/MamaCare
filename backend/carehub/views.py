
from django.utils import timezone

from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.exceptions import PermissionDenied

from accounts.models import User
from appointments.models import Appointment
from appointments.serializers import AppointmentSerializer
from profiles.models import MotherProfile
from pregnancy.models import Pregnancy

from .models import HealthFacility, HealthcareStaff
from .serializers import (
    HealthFacilitySerializer,
    HealthcareStaffSerializer,
)


class HealthFacilityListCreateView(generics.ListCreateAPIView):
    queryset = HealthFacility.objects.all()
    serializer_class = HealthFacilitySerializer
    permission_classes = [IsAuthenticated]


class HealthFacilityDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = HealthFacility.objects.all()
    serializer_class = HealthFacilitySerializer
    permission_classes = [IsAuthenticated]


class HealthcareStaffListCreateView(generics.ListCreateAPIView):
    queryset = HealthcareStaff.objects.select_related(
        'user', 'facility'
    )
    serializer_class = HealthcareStaffSerializer
    permission_classes = [IsAuthenticated]


class HealthcareStaffDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = HealthcareStaff.objects.select_related(
        'user', 'facility'
    )
    serializer_class = HealthcareStaffSerializer
    permission_classes = [IsAuthenticated]



class ClinicDashboardView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        staff = getattr(request.user, 'staff_profile', None)

        if not staff or not staff.is_active:
            raise PermissionDenied(
                'You must be an active healthcare staff member.'
            )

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
        })


class ClinicMotherListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        staff = getattr(request.user, 'staff_profile', None)

        if not staff or not staff.is_active:
            raise PermissionDenied(
                'You must be an active healthcare staff member.'
            )

        facility = staff.facility

        mother_ids = Appointment.objects.filter(
            clinic_name=facility.name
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


class ClinicMotherDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):

        staff = getattr(request.user, 'staff_profile', None)

        if not staff or not staff.is_active:
            raise PermissionDenied(
                'You must be an active healthcare staff member.'
            )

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

        pregnancies = list(
            Pregnancy.objects.filter(
                mother=mother
            ).values(
                'id',
                'last_menstrual_period',
                'due_date'
            )
        )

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
class ClinicMotherProfileUpdateView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        staff = getattr(request.user, 'staff_profile', None)

        if not staff or not staff.is_active:
            raise PermissionDenied(
                'You must be an active healthcare staff member.'
            )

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

        from profiles.serializers import MotherProfileSerializer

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
class ClinicAppointmentListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        staff = getattr(request.user, 'staff_profile', None)

        if not staff or not staff.is_active:
            raise PermissionDenied(
                'You must be an active healthcare staff member.'
            )

        facility = staff.facility

        appointments = Appointment.objects.filter(
            clinic_name=facility.name
        ).select_related(
            'mother', 'pregnancy'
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

    
class ClinicAppointmentUpdateView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        staff = getattr(request.user, 'staff_profile', None)

        if not staff or not staff.is_active:
            raise PermissionDenied(
                'You must be an active healthcare staff member.'
            )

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


class ClinicTodaysAppointmentsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        staff = getattr(request.user, 'staff_profile', None)

        if not staff or not staff.is_active:
            raise PermissionDenied(
                'You must be an active healthcare staff member.'
            )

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

    
