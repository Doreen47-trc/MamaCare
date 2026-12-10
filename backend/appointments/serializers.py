
from rest_framework import serializers
from .models import Appointment


class AppointmentSerializer(serializers.ModelSerializer):

    mother_username = serializers.CharField(
        source='mother.username',
        read_only=True
    )

    mother_name = serializers.SerializerMethodField()

    class Meta:
        model = Appointment

        fields = [
            'id',
            'mother',
            'mother_username',
            'mother_name',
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
            'mother_username',
            'mother_name',
            'created_at',
            'updated_at',
        ]

    def get_mother_name(self, obj):
        full_name = obj.mother.get_full_name()
        return full_name or obj.mother.username
