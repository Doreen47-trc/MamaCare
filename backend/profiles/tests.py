from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase


class MotherProfileApiTests(APITestCase):
    def setUp(self):
        self.user = get_user_model().objects.create_user(
            username='mother',
            password='secure-password',
        )
        self.client.force_authenticate(user=self.user)
        self.profile_url = reverse('my-profile')

    def test_profile_changes_are_persisted_to_profile_and_account(self):
        response = self.client.patch(
            self.profile_url,
            {
                'full_name': 'Jane Doe',
                'date_of_birth': None,
                'county': 'Nairobi',
                'town': 'Westlands',
                'emergency_contact_name': 'Alex Doe',
                'emergency_contact_phone': '0712345678',
            },
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.user.refresh_from_db()
        self.assertEqual(self.user.first_name, 'Jane')
        self.assertEqual(self.user.last_name, 'Doe')

        persisted_profile = self.client.get(self.profile_url)
        self.assertEqual(persisted_profile.status_code, status.HTTP_200_OK)
        self.assertEqual(persisted_profile.data['full_name'], 'Jane Doe')
        self.assertIsNone(persisted_profile.data['date_of_birth'])
        self.assertEqual(persisted_profile.data['county'], 'Nairobi')
        self.assertEqual(persisted_profile.data['town'], 'Westlands')
        self.assertEqual(
            persisted_profile.data['emergency_contact_name'],
            'Alex Doe',
        )
        self.assertEqual(
            persisted_profile.data['emergency_contact_phone'],
            '0712345678',
        )
