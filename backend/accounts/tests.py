from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase


class AccountApiTests(APITestCase):
    def test_registration_and_current_user(self):
        registration = self.client.post(
            reverse('register'),
            {
                'username': 'mother1',
                'email': 'mother1@example.com',
                'phone_number': '123456789',
                'password': 'secure-password',
            },
            format='json',
        )

        self.assertEqual(registration.status_code, status.HTTP_201_CREATED)

        login = self.client.post(
            reverse('token_obtain_pair'),
            {'username': 'mother1', 'password': 'secure-password'},
            format='json',
        )
        self.assertEqual(login.status_code, status.HTTP_200_OK)

        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {login.data['access']}"
        )
        current_user = self.client.get(reverse('current_user'))

        self.assertEqual(current_user.status_code, status.HTTP_200_OK)
        self.assertEqual(current_user.data['username'], 'mother1')
        self.assertEqual(current_user.data['role'], 'mother')

    def test_registration_requires_valid_password_length(self):
        response = self.client.post(
            reverse('register'),
            {
                'username': 'mother2',
                'password': 'short',
            },
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('password', response.data)

    def test_custom_login_endpoint(self):
        self.client.post(
            reverse('register'),
            {
                'username': 'mother3',
                'password': 'secure-password',
            },
            format='json',
        )

        response = self.client.post(
            reverse('login'),
            {'username': 'mother3', 'password': 'secure-password'},
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('access', response.data)
        self.assertIn('refresh', response.data)
