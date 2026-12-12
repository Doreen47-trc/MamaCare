

from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import ValidationError, PermissionDenied
from rest_framework.views import APIView
from rest_framework.response import Response

from .models import Appointment
from .serializers import AppointmentSerializer
from pregnancy.models import Pregnancy


# =====================================================
# MOTHER APPOINTMENTS
# =====================================================

class AppointmentListCreateView(generics.ListCreateAPIView):
    serializer_class = AppointmentSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Appointment.objects.filter(
            mother=self.request.user,
            is_deleted=False,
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
            pregnancy=pregnancy,
            status='scheduled'
        )


# =====================================================
# MOTHER APPOINTMENT DETAILS
# =====================================================

class AppointmentDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = AppointmentSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Appointment.objects.filter(
            mother=self.request.user,
            is_deleted=False,
        )

    def perform_update(self, serializer):
        appointment = self.get_object()
        requested_status = self.request.data.get('status')

        # Mothers may cancel but cannot set clinic-managed statuses.
        if requested_status is not None:
            if requested_status != 'cancelled':
                raise ValidationError({
                    'status': 'Appointment status can only be changed by the clinic.'
                })

            if appointment.status in ('completed', 'cancelled'):
                raise ValidationError({
                    'status': 'This appointment cannot be cancelled.'
                })

        pregnancy = serializer.validated_data.get(
            'pregnancy',
            appointment.pregnancy
        )

        if pregnancy.mother != self.request.user:
            raise ValidationError({
                'pregnancy': 'You can only use your own pregnancy record.'
            })

        serializer.save(mother=self.request.user)

    def perform_destroy(self, instance):
        if instance.status == 'completed':
            raise ValidationError({
                'detail': 'Completed appointments cannot be deleted.'
            })

        instance.is_deleted = True
        instance.status = 'cancelled'
        instance.save(update_fields=[
            'is_deleted',
            'status',
            'updated_at',
        ])
# =====================================================
# STAFF COMPLETE APPOINTMENT
# =====================================================

class StaffCompleteAppointmentView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        staff = getattr(request.user, 'staff_profile', None)

        if not staff or not staff.is_active:
            raise PermissionDenied(
                'You must be an active healthcare staff member.'
            )

        facility = staff.facility

        try:
            appointment = Appointment.objects.get(
                id=pk,
                clinic_name=facility.name
            )
        except Appointment.DoesNotExist:
            return Response({
                'message': 'Appointment not found at your facility.'
            }, status=status.HTTP_404_NOT_FOUND)

        if appointment.status == 'cancelled':
            return Response({
                'message': 'Cancelled appointments cannot be completed.'
            }, status=status.HTTP_400_BAD_REQUEST)

        if appointment.status != 'scheduled':
            return Response({
                'message': 'Only scheduled appointments can be completed.'
            }, status=status.HTTP_400_BAD_REQUEST)

        appointment.status = 'completed'
        appointment.save(update_fields=['status', 'updated_at'])

        return Response({
            'message': 'Appointment marked as completed successfully.',
            'appointment': AppointmentSerializer(appointment).data
        }, status=status.HTTP_200_OK)


class StaffDeleteCancelledAppointmentView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, pk):
        staff = getattr(request.user, 'staff_profile', None)

        if not staff or not staff.is_active or not staff.facility.is_active:
            raise PermissionDenied(
                'You must be active healthcare staff to manage appointments.'
            )

        try:
            appointment = Appointment.objects.get(
                id=pk,
                clinic_name=staff.facility.name,
                is_deleted=False,
            )
        except Appointment.DoesNotExist:
            return Response({
                'message': 'Appointment not found at your facility.'
            }, status=status.HTTP_404_NOT_FOUND)

        if appointment.status != 'cancelled':
            return Response({
                'message': 'Only cancelled appointments can be deleted.'
            }, status=status.HTTP_400_BAD_REQUEST)

        appointment.is_deleted = True
        appointment.save(update_fields=['is_deleted', 'updated_at'])

        return Response(status=status.HTTP_204_NO_CONTENT)


# =====================================================
# STAFF APPOINTMENT LIST
# =====================================================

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
            clinic_name=facility.name,
            is_deleted=False,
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
