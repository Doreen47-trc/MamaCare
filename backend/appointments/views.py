
from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import ValidationError, PermissionDenied
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status

from .models import Appointment
from .serializers import AppointmentSerializer
from pregnancy.models import Pregnancy


class AppointmentListCreateView(generics.ListCreateAPIView):

    serializer_class = AppointmentSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Appointment.objects.filter(
            mother=self.request.user
        ).select_related('pregnancy')

    def perform_create(self, serializer):
        pregnancy_id = self.request.data.get('pregnancy')

        try:
            pregnancy = Pregnancy.objects.get(
                id=pregnancy_id,
                mother=self.request.user
            )
        except (Pregnancy.DoesNotExist, TypeError, ValueError):
            raise ValidationError({
                'pregnancy': 'Choose a pregnancy belonging to your account.'
            })

        serializer.save(
            mother=self.request.user,
            pregnancy=pregnancy
        )


class AppointmentDetailView(generics.RetrieveUpdateDestroyAPIView):

    serializer_class = AppointmentSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Appointment.objects.filter(
            mother=self.request.user
        )

    def perform_update(self, serializer):
        pregnancy = serializer.validated_data.get(
            'pregnancy',
            self.get_object().pregnancy
        )

        if pregnancy.mother != self.request.user:
            raise ValidationError({
                'pregnancy': 'You can only use your own pregnancy record.'
            })

        serializer.save(mother=self.request.user)


class StaffCompleteAppointmentView(APIView):

    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):

        # Check healthcare staff
        staff = getattr(request.user, 'staff_profile', None)

        if not staff or not staff.is_active:
            raise PermissionDenied(
                'You must be an active healthcare staff member.'
            )

        facility = staff.facility

        # Find appointment belonging to staff facility
        try:
            appointment = Appointment.objects.get(
                id=pk,
                clinic_name=facility.name
            )
        except Appointment.DoesNotExist:
            return Response(
                {'message': 'Appointment not found at your facility.'},
                status=status.HTTP_404_NOT_FOUND
            )

        # Prevent completing cancelled appointments
        if appointment.status == 'cancelled':
            return Response(
                {'message': 'Cancelled appointments cannot be completed.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Mark appointment as completed
        appointment.status = 'completed'

        appointment.save(
            update_fields=['status', 'updated_at']
        )

        return Response({
            'message': 'Appointment marked as completed successfully.',
            'appointment': AppointmentSerializer(appointment).data
        }, status=status.HTTP_200_OK)

class StaffAppointmentListView(APIView):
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
            'mother',
            'pregnancy'
        ).order_by(
            'appointment_date',
            'appointment_time'
        )

        serializer = AppointmentSerializer(
            appointments,
            many=True
        )

        return Response(serializer.data, status=status.HTTP_200_OK)
