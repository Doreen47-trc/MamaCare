from datetime import date, timedelta

from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from carehub.models import HealthcareStaff, HealthFacility
from pregnancy.models import Pregnancy
from .models import Appointment


class AppointmentApiTests(APITestCase):
    def setUp(self):
        user_model = get_user_model()
        self.mother = user_model.objects.create_user(
            username='mother',
            password='secure-password',
        )
        self.pregnancy = Pregnancy.objects.create(
            mother=self.mother,
            last_menstrual_period=date.today() - timedelta(days=30),
        )
        self.client.force_authenticate(user=self.mother)

    def test_booking_schedules_appointment_immediately(self):
        response = self.client.post(
            reverse('appointment-list-create'),
            {
                'pregnancy': self.pregnancy.id,
                'appointment_date': date.today() + timedelta(days=1),
                'appointment_time': '09:30',
                'clinic_name': 'Mama Care Clinic',
            },
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['status'], 'scheduled')
        self.assertTrue(response.data['can_delete'])

        list_response = self.client.get(
            reverse('appointment-list-create')
        )
        self.assertEqual(list_response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(list_response.data), 1)
        self.assertEqual(list_response.data[0]['id'], response.data['id'])

    def test_mother_can_read_update_and_delete_appointment(self):
        appointment = Appointment.objects.create(
            mother=self.mother,
            pregnancy=self.pregnancy,
            appointment_date=date.today() + timedelta(days=1),
            clinic_name='Mama Care Clinic',
            status='scheduled',
        )
        detail_url = reverse(
            'appointment-detail',
            kwargs={'pk': appointment.id},
        )

        read_response = self.client.get(detail_url)
        self.assertEqual(read_response.status_code, status.HTTP_200_OK)
        self.assertEqual(read_response.data['id'], appointment.id)

        update_response = self.client.patch(
            detail_url,
            {'notes': 'Please call when I arrive.'},
            format='json',
        )
        self.assertEqual(update_response.status_code, status.HTTP_200_OK)
        self.assertEqual(
            update_response.data['notes'],
            'Please call when I arrive.',
        )

        delete_response = self.client.delete(detail_url)
        self.assertEqual(delete_response.status_code, status.HTTP_204_NO_CONTENT)
        appointment.refresh_from_db()
        self.assertTrue(appointment.is_deleted)
        self.assertEqual(appointment.status, 'cancelled')
        self.assertEqual(
            self.client.get(detail_url).status_code,
            status.HTTP_404_NOT_FOUND,
        )

    def test_delete_soft_hides_appointment(self):
        appointment = Appointment.objects.create(
            mother=self.mother,
            pregnancy=self.pregnancy,
            appointment_date=date.today() + timedelta(days=1),
            clinic_name='Mama Care Clinic',
            status='scheduled',
        )

        response = self.client.delete(reverse(
            'appointment-detail',
            kwargs={'pk': appointment.id},
        ))

        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        appointment.refresh_from_db()
        self.assertTrue(appointment.is_deleted)
        self.assertEqual(appointment.status, 'cancelled')
        self.assertEqual(
            self.client.get(reverse('appointment-list-create')).data,
            [],
        )

    def test_delete_is_blocked_for_completed_appointment(self):
        appointment = Appointment.objects.create(
            mother=self.mother,
            pregnancy=self.pregnancy,
            appointment_date=date.today() + timedelta(days=1),
            clinic_name='Mama Care Clinic',
            status='completed',
        )

        response = self.client.delete(reverse(
            'appointment-detail',
            kwargs={'pk': appointment.id},
        ))

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        appointment.refresh_from_db()
        self.assertFalse(appointment.is_deleted)


class StaffCancelledAppointmentDeletionTests(APITestCase):
    def setUp(self):
        user_model = get_user_model()
        self.staff_user = user_model.objects.create_user(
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
            user=self.staff_user,
            facility=self.facility,
            staff_role='admin',
            registration_number='APPT-ADMIN-001',
            is_active=True,
        )
        self.mother = user_model.objects.create_user(
            username='clinic-mother',
            password='secure-password',
        )
        self.pregnancy = Pregnancy.objects.create(
            mother=self.mother,
            last_menstrual_period=date.today() - timedelta(days=30),
        )
        self.client.force_authenticate(user=self.staff_user)

    def create_appointment(self, status='cancelled', clinic_name=None):
        return Appointment.objects.create(
            mother=self.mother,
            pregnancy=self.pregnancy,
            appointment_date=date.today(),
            clinic_name=clinic_name or self.facility.name,
            status=status,
        )

    def delete_url(self, appointment):
        return reverse(
            'staff-delete-cancelled-appointment',
            kwargs={'pk': appointment.id},
        )

    def test_staff_can_delete_cancelled_appointment_from_clinic_list(self):
        appointment = self.create_appointment()

        response = self.client.delete(self.delete_url(appointment))

        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        appointment.refresh_from_db()
        self.assertTrue(appointment.is_deleted)
        self.assertEqual(appointment.status, 'cancelled')
        self.assertEqual(
            self.client.get(reverse('staff-appointment-list')).data,
            [],
        )

    def test_staff_cannot_delete_an_active_appointment(self):
        appointment = self.create_appointment(status='scheduled')

        response = self.client.delete(self.delete_url(appointment))

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        appointment.refresh_from_db()
        self.assertFalse(appointment.is_deleted)

    def test_staff_cannot_delete_another_facility_appointment(self):
        appointment = self.create_appointment(clinic_name='Other Clinic')

        response = self.client.delete(self.delete_url(appointment))

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_mother_cannot_delete_through_staff_endpoint(self):
        appointment = self.create_appointment()
        self.client.force_authenticate(user=self.mother)

        response = self.client.delete(self.delete_url(appointment))

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
