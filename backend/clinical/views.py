
from django.db import transaction
from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import ValidationError, PermissionDenied

from carehub.models import FacilityRegistration
from carehub.permissions import IsClinicalStaffOrClinicAdmin

from appointments.models import Appointment

from .models import AntenatalVisit
from .serializers import (
    AntenatalVisitSerializer,
    MotherAntenatalVisitSerializer,
)


def mark_appointment_completed(appointment):
    if appointment and appointment.status == 'scheduled':
        appointment.status = 'completed'
        appointment.save(update_fields=['status', 'updated_at'])


class AntenatalVisitListCreateView(generics.ListCreateAPIView):

    serializer_class = AntenatalVisitSerializer

    permission_classes = [
        IsAuthenticated,
        IsClinicalStaffOrClinicAdmin,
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
            'appointment',
            'follow_up_appointment',
            'healthcare_staff',
            'healthcare_staff__user',
            'created_by',
            'created_by__user',
            'updated_by',
            'updated_by__user'
        )

    def validate_appointment(
        self,
        appointment,
        mother,
        pregnancy,
        staff,
        current_visit=None
    ):
        if appointment is None:
            return

        if appointment.mother_id != mother.id:
            raise ValidationError({
                'appointment': 'This appointment does not belong to the selected mother.'
            })

        if appointment.pregnancy_id != pregnancy.id:
            raise ValidationError({
                'appointment': 'This appointment belongs to a different pregnancy.'
            })

        if appointment.clinic_name != staff.facility.name:
            raise PermissionDenied(
                'This appointment does not belong to your facility.'
            )

        if appointment.is_deleted:
            raise ValidationError({
                'appointment': 'This appointment is no longer available.'
            })

        if appointment.status == 'cancelled':
            raise ValidationError({
                'appointment': 'A cancelled appointment cannot have a clinical visit.'
            })

        existing_visit = AntenatalVisit.objects.filter(
            appointment=appointment
        )

        if current_visit:
            existing_visit = existing_visit.exclude(
                pk=current_visit.pk
            )

        if existing_visit.exists():
            raise ValidationError({
                'appointment': 'A clinical visit has already been recorded for this appointment.'
            })

    def validate_mother_and_pregnancy(
        self,
        mother,
        pregnancy,
        staff
    ):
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

    @transaction.atomic
    def perform_create(self, serializer):
        staff = self.request.user.staff_profile

        mother = serializer.validated_data['mother']
        pregnancy = serializer.validated_data['pregnancy']
        appointment = serializer.validated_data.get('appointment')

        self.validate_mother_and_pregnancy(
            mother,
            pregnancy,
            staff
        )

        self.validate_appointment(
            appointment,
            mother,
            pregnancy,
            staff
        )

        visit = serializer.save(
            healthcare_staff=staff,
            created_by=staff,
            updated_by=staff
        )

        mark_appointment_completed(visit.appointment)
        self.sync_follow_up_appointment(
            visit,
            staff
        )

    @staticmethod
    def sync_follow_up_appointment(visit, staff):
        next_date = visit.next_visit_date
        follow_up = visit.follow_up_appointment

        if not next_date:
            if follow_up:
                follow_up.status = 'cancelled'
                follow_up.is_deleted = True
                follow_up.save(
                    update_fields=['status', 'is_deleted', 'updated_at']
                )

                visit.follow_up_appointment = None
                visit.save(update_fields=['follow_up_appointment'])

            return

        if follow_up:
            follow_up.appointment_date = next_date
            follow_up.pregnancy = visit.pregnancy
            follow_up.clinic_name = staff.facility.name
            follow_up.notes = (
                'Follow-up appointment scheduled by clinic staff '
                f'after antenatal visit #{visit.id}.'
            )
            follow_up.status = 'scheduled'
            follow_up.is_deleted = False

            follow_up.save()

        else:
            follow_up = Appointment.objects.create(
                mother=visit.mother,
                pregnancy=visit.pregnancy,
                appointment_date=next_date,
                clinic_name=staff.facility.name,
                notes=(
                    'Follow-up appointment scheduled by clinic staff '
                    f'after antenatal visit #{visit.id}.'
                ),
                status='scheduled'
            )

            visit.follow_up_appointment = follow_up
            visit.save(update_fields=['follow_up_appointment'])


class AntenatalVisitDetailView(generics.RetrieveUpdateAPIView):

    serializer_class = AntenatalVisitSerializer

    permission_classes = [
        IsAuthenticated,
        IsClinicalStaffOrClinicAdmin,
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
            'appointment',
            'follow_up_appointment',
            'healthcare_staff',
            'healthcare_staff__user',
            'created_by',
            'created_by__user',
            'updated_by',
            'updated_by__user'
        )

    @transaction.atomic
    def perform_update(self, serializer):
        staff = self.request.user.staff_profile
        instance = serializer.instance

        mother = instance.mother

        if (
            'mother' in serializer.validated_data
            and serializer.validated_data['mother'].id != mother.id
        ):
            raise ValidationError(
                'You cannot change the mother on an existing clinical visit.'
            )

        pregnancy = serializer.validated_data.get(
            'pregnancy',
            instance.pregnancy
        )

        appointment = serializer.validated_data.get(
            'appointment',
            instance.appointment
        )

        self.validate_mother_and_pregnancy(
            mother,
            pregnancy,
            staff
        )

        self.validate_appointment(
            appointment,
            mother,
            pregnancy,
            staff,
            current_visit=instance
        )

        visit = serializer.save(
            healthcare_staff=staff,
            updated_by=staff
        )

        mark_appointment_completed(visit.appointment)
        self.sync_follow_up_appointment(
            visit,
            staff
        )

    def validate_mother_and_pregnancy(
        self,
        mother,
        pregnancy,
        staff
    ):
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

    def validate_appointment(
        self,
        appointment,
        mother,
        pregnancy,
        staff,
        current_visit=None
    ):
        if appointment is None:
            return

        if appointment.mother_id != mother.id:
            raise ValidationError({
                'appointment': 'This appointment does not belong to the selected mother.'
            })

        if appointment.pregnancy_id != pregnancy.id:
            raise ValidationError({
                'appointment': 'This appointment belongs to a different pregnancy.'
            })

        if appointment.clinic_name != staff.facility.name:
            raise PermissionDenied(
                'This appointment does not belong to your facility.'
            )

        if appointment.is_deleted:
            raise ValidationError({
                'appointment': 'This appointment is no longer available.'
            })

        if appointment.status == 'cancelled':
            raise ValidationError({
                'appointment': 'A cancelled appointment cannot have a clinical visit.'
            })

        existing_visit = AntenatalVisit.objects.filter(
            appointment=appointment
        )

        if current_visit:
            existing_visit = existing_visit.exclude(
                pk=current_visit.pk
            )

        if existing_visit.exists():
            raise ValidationError({
                'appointment': 'A clinical visit has already been recorded for this appointment.'
            })

    @staticmethod
    def sync_follow_up_appointment(visit, staff):
        AntenatalVisitListCreateView.sync_follow_up_appointment(
            visit,
            staff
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
