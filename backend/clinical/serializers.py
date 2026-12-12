
from rest_framework import serializers
from .models import AntenatalVisit


class AntenatalVisitSerializer(serializers.ModelSerializer):

    mother_name = serializers.CharField(
        source='mother.username',
        read_only=True
    )

    healthcare_staff_name = serializers.SerializerMethodField()
    created_by_name = serializers.SerializerMethodField()
    updated_by_name = serializers.SerializerMethodField()

    appointment_date = serializers.DateField(
        source='appointment.appointment_date',
        read_only=True
    )

    follow_up_appointment_date = serializers.DateField(
        source='follow_up_appointment.appointment_date',
        read_only=True
    )

    class Meta:
        model = AntenatalVisit

        fields = [
            'id',
            'mother',
            'mother_name',
            'pregnancy',
            'appointment',
            'appointment_date',
            'follow_up_appointment',
            'follow_up_appointment_date',
            'healthcare_staff',
            'healthcare_staff_name',
            'created_by',
            'created_by_name',
            'updated_by',
            'updated_by_name',
            'visit_date',
            'gestational_age_weeks',
            'gestational_age_days',
            'blood_pressure',
            'weight_kg',
            'fetal_heartbeat',
            'fundal_height_cm',
            'symptoms',
            'clinical_observations',
            'test_results',
            'treatment_plan',
            'next_visit_date',
            'created_at',
            'updated_at',
        ]

        read_only_fields = [
            'id',
            'healthcare_staff',
            'created_by',
            'updated_by',
            'follow_up_appointment',
            'created_at',
            'updated_at',
        ]

    def get_healthcare_staff_name(self, obj):
        if obj.healthcare_staff:
            return obj.healthcare_staff.user.username
        return None

    def get_created_by_name(self, obj):
        if obj.created_by:
            return obj.created_by.user.username
        return None

    def get_updated_by_name(self, obj):
        if obj.updated_by:
            return obj.updated_by.user.username
        return None


class MotherAntenatalVisitSerializer(serializers.ModelSerializer):

    healthcare_staff_name = serializers.SerializerMethodField()

    class Meta:
        model = AntenatalVisit

        fields = [
            'id',
            'visit_date',
            'gestational_age_weeks',
            'gestational_age_days',
            'blood_pressure',
            'weight_kg',
            'fetal_heartbeat',
            'fundal_height_cm',
            'symptoms',
            'clinical_observations',
            'test_results',
            'treatment_plan',
            'next_visit_date',
            'healthcare_staff_name',
            'created_at',
        ]

        read_only_fields = fields

    def get_healthcare_staff_name(self, obj):
        if obj.healthcare_staff:
            return obj.healthcare_staff.user.username

        return None
