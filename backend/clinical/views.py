
from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import ValidationError, PermissionDenied

from carehub.models import FacilityRegistration
from carehub.permissions import IsClinicalStaff

from .models import AntenatalVisit
from .serializers import (
    AntenatalVisitSerializer,
    MotherAntenatalVisitSerializer,
)


class AntenatalVisitListCreateView(generics.ListCreateAPIView):

    serializer_class = AntenatalVisitSerializer

    permission_classes = [
        IsAuthenticated,
        IsClinicalStaff,
    ]

    def get_queryset(self):
        staff = self.request.user.staff_profile
        facility = staff.facility

        mother_ids = FacilityRegistration.objects.filter(
            facility=facility,
            is_active=True
        ).values_list(
            'mother_id',
            flat=True
        ).distinct()

        return AntenatalVisit.objects.filter(
            mother_id__in=mother_ids
        ).select_related(
            'mother',
            'pregnancy',
            'healthcare_staff',
            'healthcare_staff__user',
            'created_by',
            'created_by__user',
            'updated_by',
            'updated_by__user'
        )

    def perform_create(self, serializer):
        staff = self.request.user.staff_profile

        mother = serializer.validated_data['mother']
        pregnancy = serializer.validated_data['pregnancy']

        if mother.role != 'mother':
            raise ValidationError(
                'The selected user is not a registered mother.'
            )

        if pregnancy.mother_id != mother.id:
            raise ValidationError(
                'The selected pregnancy does not belong to this mother.'
            )

        registered = FacilityRegistration.objects.filter(
            mother=mother,
            facility=staff.facility,
            is_active=True
        ).exists()

        if not registered:
            raise PermissionDenied(
                'This mother is not registered at your facility.'
            )

        serializer.save(
            healthcare_staff=staff,
            created_by=staff,
            updated_by=staff
        )


class AntenatalVisitDetailView(generics.RetrieveUpdateAPIView):

    serializer_class = AntenatalVisitSerializer

    permission_classes = [
        IsAuthenticated,
        IsClinicalStaff,
    ]

    def get_queryset(self):
        staff = self.request.user.staff_profile
        facility = staff.facility

        mother_ids = FacilityRegistration.objects.filter(
            facility=facility,
            is_active=True
        ).values_list(
            'mother_id',
            flat=True
        ).distinct()

        return AntenatalVisit.objects.filter(
            mother_id__in=mother_ids
        ).select_related(
            'mother',
            'pregnancy',
            'healthcare_staff',
            'healthcare_staff__user',
            'created_by',
            'created_by__user',
            'updated_by',
            'updated_by__user'
        )

    def perform_update(self, serializer):
        staff = self.request.user.staff_profile

        mother = serializer.instance.mother

        pregnancy = serializer.validated_data.get(
            'pregnancy',
            serializer.instance.pregnancy
        )

        if pregnancy.mother_id != mother.id:
            raise ValidationError(
                'The selected pregnancy does not belong to this mother.'
            )

        registered = FacilityRegistration.objects.filter(
            mother=mother,
            facility=staff.facility,
            is_active=True
        ).exists()

        if not registered:
            raise PermissionDenied(
                'This mother is not registered at your facility.'
            )

        serializer.save(
            healthcare_staff=staff,
            updated_by=staff
        )


class MotherClinicalHistoryView(generics.ListAPIView):

    serializer_class = MotherAntenatalVisitSerializer

    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user

        if user.role != 'mother':
            raise PermissionDenied(
                'Only mothers can access their clinical history.'
            )

        return AntenatalVisit.objects.filter(
            mother=user
        ).select_related(
            'healthcare_staff',
            'healthcare_staff__user'
        ).order_by(
            '-visit_date',
            '-created_at'
        )
