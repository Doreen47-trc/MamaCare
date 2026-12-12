from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from .models import HealthFacility, HealthcareStaff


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

# Create your tests here.
