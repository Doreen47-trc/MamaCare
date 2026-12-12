
from rest_framework import serializers

from profiles.models import MotherProfile

from .models import Pregnancy
from .utils import calculate_pregnancy_progress


class PregnancySerializer(serializers.ModelSerializer):
    mother_name = serializers.SerializerMethodField()
    progress = serializers.SerializerMethodField()

    class Meta:
        model = Pregnancy

        fields = [
            'id',
            'mother',
            'mother_name',
            'last_menstrual_period',
            'due_date',
            'progress',
            'created_at',
            'updated_at',
        ]

        read_only_fields = [
            'id',
            'mother',
            'due_date',
            'created_at',
            'updated_at',
        ]

    def get_mother_name(self, obj):
        try:
            return obj.mother.profile.full_name
        except MotherProfile.DoesNotExist:
            return obj.mother.get_full_name() or obj.mother.username

    def get_progress(self, obj):
        return calculate_pregnancy_progress(obj.last_menstrual_period)
