from rest_framework import serializers
from .models import Appointment


class AppointmentSerializer(serializers.ModelSerializer):

    class Meta:
        model = Appointment

        fields = [
            'id',
            'mother',
            'pregnancy',
            'appointment_date',
            'appointment_time',
            'clinic_name',
            'notes',
            'status',
            'created_at',
            'updated_at',
        ]

        read_only_fields = [
            'id',
            'mother',
            'created_at',
            'updated_at',
        ]