from datetime import timedelta

from django.contrib.auth import get_user_model
from django.urls import reverse
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from appointments.models import Appointment
from profiles.models import MotherProfile
from pregnancy.models import Pregnancy

from .models import (
    FacilityRegistration,
    HealthFacility,
    HealthcareStaff,
)


class HealthcareStaffDeletionTests(APITestCase):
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
        self.member_user = user_model.objects.create_user(
            username='nurse',
            password='secure-password',
            role='nurse',
        )
        self.member = HealthcareStaff.objects.create(
            user=self.member_user,
            facility=self.facility,
            staff_role='nurse',
            registration_number='NURSE-001',
            is_active=True,
        )
        self.client.force_authenticate(user=self.admin_user)
        self.member_url = reverse(
            'staff-detail',
            kwargs={'pk': self.member.id},
        )

    def test_admin_can_register_staff_member_for_their_facility(self):
        response = self.client.post(
            reverse('staff-list-create'),
            {
                'username': 'new-clinician',
                'email': 'clinician@example.com',
                'phone_number': '0722222222',
                'password': 'temporary-password',
                'staff_role': 'nurse',
                'registration_number': 'NURSE-002',
                'is_active': True,
            },
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        new_staff = HealthcareStaff.objects.get(
            registration_number='NURSE-002',
        )
        self.assertEqual(new_staff.facility, self.facility)
        self.assertEqual(new_staff.user.role, 'nurse')

        self.client.force_authenticate(user=None)
        login_response = self.client.post(
            reverse('login'),
            {
                'username': 'new-clinician',
                'password': 'temporary-password',
            },
            format='json',
        )

        self.assertEqual(login_response.status_code, status.HTTP_200_OK)
        self.assertEqual(login_response.data['user']['role'], 'nurse')

        email_login_response = self.client.post(
            reverse('login'),
            {
                'username': 'clinician@example.com',
                'password': 'temporary-password',
            },
            format='json',
        )

        self.assertEqual(
            email_login_response.status_code,
            status.HTTP_200_OK,
        )
        self.assertEqual(
            email_login_response.data['user']['role'],
            'nurse',
        )

    def test_staff_must_be_deactivated_before_admin_can_delete(self):
        response = self.client.delete(self.member_url)

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertTrue(
            HealthcareStaff.objects.filter(id=self.member.id).exists()
        )

    def test_admin_can_delete_deactivated_staff_and_login(self):
        deactivate_response = self.client.patch(
            self.member_url,
            {'is_active': False},
            format='json',
        )
        self.assertEqual(
            deactivate_response.status_code,
            status.HTTP_200_OK,
        )

        delete_response = self.client.delete(self.member_url)

        self.assertEqual(delete_response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(
            HealthcareStaff.objects.filter(id=self.member.id).exists()
        )
        self.assertFalse(
            get_user_model().objects.filter(id=self.member_user.id).exists()
        )


class ClinicMotherListTests(APITestCase):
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
        self.mother = user_model.objects.create_user(
            username='registered-mother',
            password='secure-password',
            role='mother',
            email='mother@example.com',
            phone_number='0711111111',
        )
        self.client.force_authenticate(user=self.admin_user)

    def test_registered_mothers_are_returned_in_expected_response_shape(self):
        FacilityRegistration.objects.create(
            mother=self.mother,
            facility=self.facility,
        )

        response = self.client.get(reverse('clinic-mothers'))

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['facility'], self.facility.name)
        self.assertEqual(response.data['total_mothers'], 1)
        self.assertEqual(
            response.data['mothers'][0]['username'],
            self.mother.username,
        )

    def test_available_mothers_response_contains_unregistered_accounts(self):
        response = self.client.get(reverse('available-mothers'))

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(
            response.data['mothers'][0]['username'],
            self.mother.username,
        )

    def test_clinic_admin_can_view_a_registered_mothers_profile(self):
        FacilityRegistration.objects.create(
            mother=self.mother,
            facility=self.facility,
        )
        MotherProfile.objects.create(
            user=self.mother,
            full_name='Registered Mother',
            county='Nairobi',
            town='Kasarani',
        )
        pregnancy = Pregnancy.objects.create(
            mother=self.mother,
            last_menstrual_period=timezone.localdate() - timedelta(days=30),
        )
        appointment = Appointment.objects.create(
            mother=self.mother,
            pregnancy=pregnancy,
            appointment_date=timezone.localdate(),
            clinic_name=self.facility.name,
        )

        response = self.client.get(
            reverse(
                'clinic-mother-detail',
                kwargs={'pk': self.mother.id},
            )
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['mother']['id'], self.mother.id)
        self.assertEqual(response.data['mother']['username'], self.mother.username)
        self.assertEqual(
            response.data['profile']['full_name'],
            'Registered Mother',
        )
        self.assertEqual(response.data['profile']['town'], 'Kasarani')
        self.assertEqual(
            response.data['appointments'][0]['id'],
            appointment.id,
        )
        self.assertIn(
            'pregnancy_week',
            response.data['pregnancies'][0]['progress'],
        )
        self.assertIn(
            'progress_percentage',
            response.data['pregnancies'][0]['progress'],
        )

    def test_clinic_staff_can_view_a_registered_mothers_profile(self):
        FacilityRegistration.objects.create(
            mother=self.mother,
            facility=self.facility,
        )
        MotherProfile.objects.create(
            user=self.mother,
            full_name='Registered Mother',
        )
        staff_user = get_user_model().objects.create_user(
            username='clinic-nurse',
            password='secure-password',
            role='nurse',
        )
        HealthcareStaff.objects.create(
            user=staff_user,
            facility=self.facility,
            staff_role='nurse',
            registration_number='NURSE-PROFILE-001',
            is_active=True,
        )
        self.client.force_authenticate(user=staff_user)

        response = self.client.get(
            reverse(
                'clinic-mother-detail',
                kwargs={'pk': self.mother.id},
            )
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(
            response.data['profile']['full_name'],
            'Registered Mother',
        )

    def test_staff_can_search_and_register_an_existing_mother(self):
        staff_user = get_user_model().objects.create_user(
            username='clinic-nurse',
            password='secure-password',
            role='nurse',
        )
        HealthcareStaff.objects.create(
            user=staff_user,
            facility=self.facility,
            staff_role='nurse',
            registration_number='NURSE-SEARCH-001',
            is_active=True,
        )
        self.client.force_authenticate(user=staff_user)

        search_response = self.client.get(
            reverse('available-mothers'),
            {'search': 'registered-mother'},
        )

        self.assertEqual(search_response.status_code, status.HTTP_200_OK)
        self.assertEqual(
            [mother['id'] for mother in search_response.data['mothers']],
            [self.mother.id],
        )

        registration_response = self.client.post(
            reverse('facility-registration-list-create'),
            {'mother': self.mother.id, 'notes': 'Referred by clinic nurse.'},
            format='json',
        )

        self.assertEqual(
            registration_response.status_code,
            status.HTTP_201_CREATED,
            registration_response.data,
        )
        self.assertTrue(
            FacilityRegistration.objects.filter(
                mother=self.mother,
                facility=self.facility,
                is_active=True,
            ).exists()
        )

    def test_staff_can_create_and_register_a_new_mother(self):
        staff_user = get_user_model().objects.create_user(
            username='clinic-nurse',
            password='secure-password',
            role='nurse',
        )
        staff_profile = HealthcareStaff.objects.create(
            user=staff_user,
            facility=self.facility,
            staff_role='nurse',
            registration_number='NURSE-ADD-001',
            is_active=True,
        )
        self.client.force_authenticate(user=staff_user)

        response = self.client.post(
            reverse('clinic-mother-register'),
            {
                'username': 'New Mother',
                'email': 'new-mother@example.com',
                'phone_number': '0722222222',
                'password': 'VeryStrongPassword-723!',
                'notes': 'Registered by clinic nurse.',
            },
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        mother = get_user_model().objects.get(username='New Mother')
        registration = FacilityRegistration.objects.get(
            mother=mother,
            facility=self.facility,
        )
        self.assertEqual(mother.role, 'mother')
        self.assertEqual(registration.registered_by, staff_profile)
        self.assertEqual(registration.notes, 'Registered by clinic nurse.')


class ClinicDashboardAppointmentCountTests(APITestCase):
    def setUp(self):
        user_model = get_user_model()
        self.admin_user = user_model.objects.create_user(
            username='dashboard-admin',
            password='secure-password',
            role='admin',
        )
        self.facility = HealthFacility.objects.create(
            name='Dashboard Clinic',
            facility_type='clinic',
            county='Nairobi',
            town='Nairobi',
            phone_number='0712345678',
        )
        HealthcareStaff.objects.create(
            user=self.admin_user,
            facility=self.facility,
            staff_role='admin',
            registration_number='DASH-ADMIN-001',
            is_active=True,
        )
        self.mother = user_model.objects.create_user(
            username='dashboard-mother',
            password='secure-password',
            role='mother',
        )
        self.pregnancy = Pregnancy.objects.create(
            mother=self.mother,
            last_menstrual_period=timezone.localdate() - timedelta(days=100),
        )
        self.today = timezone.localdate()
        self.client.force_authenticate(user=self.admin_user)

    def create_appointment(
        self,
        appointment_date,
        status='scheduled',
        clinic_name=None,
        is_deleted=False,
    ):
        return Appointment.objects.create(
            mother=self.mother,
            pregnancy=self.pregnancy,
            appointment_date=appointment_date,
            clinic_name=clinic_name or self.facility.name,
            status=status,
            is_deleted=is_deleted,
        )

    def test_dashboard_returns_facility_appointment_counts(self):
        self.create_appointment(self.today)
        self.create_appointment(self.today + timedelta(days=2))
        self.create_appointment(self.today, status='completed')
        self.create_appointment(self.today, status='cancelled')
        self.create_appointment(self.today, is_deleted=True)
        self.create_appointment(
            self.today,
            clinic_name='Another Clinic',
        )

        response = self.client.get(reverse('clinic-dashboard'))

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['total_appointments'], 4)
        self.assertEqual(response.data['todays_appointments'], 3)
        self.assertEqual(response.data['upcoming_appointments'], 2)
        self.assertEqual(response.data['scheduled_appointments'], 2)
        self.assertEqual(response.data['completed_appointments'], 1)
        self.assertEqual(response.data['cancelled_appointments'], 1)


# Create your tests here.
