
from rest_framework import serializers
from .models import Appointment


class AppointmentSerializer(serializers.ModelSerializer):

    mother_username = serializers.CharField(
        source='mother.username',
        read_only=True
    )

    mother_name = serializers.SerializerMethodField()
    can_delete = serializers.SerializerMethodField()
    is_deleted = serializers.BooleanField(read_only=True)

    class Meta:
        model = Appointment

        fields = [
            'id',
            'mother',
            'mother_username',
            'mother_name',
            'can_delete',
            'is_deleted',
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

    def get_can_delete(self, obj):
        return not obj.is_deleted and obj.status != 'completed'
