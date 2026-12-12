from datetime import date

from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import User
from appointments.models import Appointment
from carehub.models import (
    FacilityRegistration,
    HealthcareStaff,
    HealthFacility,
)
from pregnancy.models import Pregnancy
from .models import AntenatalVisit


class ClinicAdminClinicalVisitAccessTests(APITestCase):
    def setUp(self):
        user_model = get_user_model()
        self.admin_user = user_model.objects.create_user(
            username='clinic-admin',
            password='secure-password',
            role='admin',
        )
        self.facility = HealthFacility.objects.create(
            name='Mama Care Clinic',
            facility_type='clinic',
            county='Nairobi',
            town='Nairobi',
            phone_number='0712345678',
        )
        HealthcareStaff.objects.create(
            user=self.admin_user,
            facility=self.facility,
            staff_role='admin',
            registration_number='ADMIN-001',
            is_active=True,
        )
        self.mother = User.objects.create_user(
            username='mother',
            password='secure-password',
            role='mother',
        )
        self.pregnancy = Pregnancy.objects.create(
            mother=self.mother,
            last_menstrual_period=date(2026, 1, 1),
        )
        FacilityRegistration.objects.create(
            mother=self.mother,
            facility=self.facility,
        )
        self.appointment = Appointment.objects.create(
            mother=self.mother,
            pregnancy=self.pregnancy,
            appointment_date=date(2026, 12, 12),
            clinic_name=self.facility.name,
        )
        self.client.force_authenticate(user=self.admin_user)
        self.visits_url = reverse('antenatal-visit-list-create')

    def test_clinic_admin_can_view_clinical_visits(self):
        response = self.client.get(self.visits_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_clinic_admin_can_create_clinical_visits(self):
        response = self.client.post(
            self.visits_url,
            {
                'mother': self.mother.id,
                'pregnancy': self.pregnancy.id,
                'appointment': self.appointment.id,
                'visit_date': '2026-12-12',
            },
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['healthcare_staff'], self.admin_user.staff_profile.id)
        self.appointment.refresh_from_db()
        self.assertEqual(self.appointment.status, 'completed')

    def test_clinic_admin_can_edit_clinical_visits(self):
        visit = AntenatalVisit.objects.create(
            mother=self.mother,
            pregnancy=self.pregnancy,
            visit_date=date(2026, 12, 12),
        )

        response = self.client.patch(
            reverse(
                'antenatal-visit-detail',
                kwargs={'pk': visit.id},
            ),
            {'symptoms': 'Updated symptoms'},
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        visit.refresh_from_db()
        self.assertEqual(visit.symptoms, 'Updated symptoms')

    def test_clinic_admin_can_save_an_existing_visit_without_appointment(self):
        visit = AntenatalVisit.objects.create(
            mother=self.mother,
            pregnancy=self.pregnancy,
            visit_date=date(2026, 12, 12),
        )

        response = self.client.patch(
            reverse(
                'antenatal-visit-detail',
                kwargs={'pk': visit.id},
            ),
            {
                'mother': self.mother.id,
                'pregnancy': self.pregnancy.id,
                'appointment': None,
                'visit_date': '2026-12-12',
                'gestational_age_weeks': None,
                'gestational_age_days': None,
                'blood_pressure': '',
                'weight_kg': None,
                'fetal_heartbeat': '',
                'fundal_height_cm': None,
                'symptoms': 'Updated symptoms',
                'clinical_observations': '',
                'test_results': '',
                'treatment_plan': '',
                'next_visit_date': None,
            },
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        visit.refresh_from_db()
        self.assertEqual(visit.symptoms, 'Updated symptoms')
