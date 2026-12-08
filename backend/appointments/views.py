
from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import ValidationError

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
