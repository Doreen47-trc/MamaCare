from datetime import date
from urllib.parse import urlparse

from django.contrib.auth import get_user_model
from django.core import mail
from django.test import override_settings
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from profiles.models import MotherProfile
from pregnancy.models import Pregnancy
from appointments.models import Appointment
from clinical.models import AntenatalVisit


@override_settings(
    EMAIL_BACKEND='django.core.mail.backends.locmem.EmailBackend',
    FRONTEND_URL='http://localhost:5173',
)
class PasswordResetApiTests(APITestCase):
    def setUp(self):
        mail.outbox = []
        self.user = get_user_model().objects.create_user(
            username='reset-user',
            email='reset-user@example.com',
            password='OldPassword-382!',
        )

    def test_reset_request_sends_link_and_does_not_disclose_unknown_email(self):
        response = self.client.post(
            reverse('password-reset-request'),
            {'email': self.user.email},
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(mail.outbox), 1)
        self.assertEqual(mail.outbox[0].to, [self.user.email])

        unknown_response = self.client.post(
            reverse('password-reset-request'),
            {'email': 'unknown@example.com'},
            format='json',
        )

        self.assertEqual(unknown_response.status_code, status.HTTP_200_OK)
        self.assertEqual(unknown_response.data, response.data)
        self.assertEqual(len(mail.outbox), 1)

    def test_valid_reset_link_changes_password_and_cannot_be_reused(self):
        self.client.post(
            reverse('password-reset-request'),
            {'email': self.user.email},
            format='json',
        )
        reset_url = next(
            line for line in mail.outbox[0].body.splitlines()
            if line.startswith('http://localhost:5173/reset-password/')
        )
        path_parts = [
            part for part in urlparse(reset_url).path.split('/')
            if part
        ]
        uid, token = path_parts[-2:]
        new_password = 'VelvetRiver7!Mango'

        response = self.client.post(
            reverse('password-reset-confirm'),
            {
                'uid': uid,
                'token': token,
                'password': new_password,
            },
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.user.refresh_from_db()
        self.assertTrue(self.user.check_password(new_password))

        reuse_response = self.client.post(
            reverse('password-reset-confirm'),
            {
                'uid': uid,
                'token': token,
                'password': 'AnotherStrongPassword-719!',
            },
            format='json',
        )
        self.assertEqual(
            reuse_response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )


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

    def test_email_login_rejects_ambiguous_email_addresses(self):
        user_model = get_user_model()
        user_model.objects.create_user(
            username='mother-email-one',
            email='shared@example.com',
            password='secure-password',
        )
        user_model.objects.create_user(
            username='mother-email-two',
            email='shared@example.com',
            password='secure-password',
        )

        response = self.client.post(
            reverse('login'),
            {
                'username': 'shared@example.com',
                'password': 'secure-password',
            },
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_account_delete_anonymizes_profile(self):
        user_model = get_user_model()
        mother = user_model.objects.create_user(
            username='delete-me',
            email='mother@example.com',
            phone_number='0712345678',
            password='secure-password',
        )
        profile = MotherProfile.objects.create(
            user=mother,
            full_name='Mother Name',
            county='Nairobi',
            emergency_contact_name='Emergency Contact',
            emergency_contact_phone='0711111111',
        )
        pregnancy = Pregnancy.objects.create(
            mother=mother,
            last_menstrual_period=date(2026, 1, 1),
        )
        appointment = Appointment.objects.create(
            mother=mother,
            pregnancy=pregnancy,
            appointment_date=date(2026, 12, 20),
            clinic_name='Mama Care Clinic',
            notes='Private appointment note',
        )
        visit = AntenatalVisit.objects.create(
            mother=mother,
            pregnancy=pregnancy,
            visit_date=date(2026, 1, 15),
            symptoms='Private clinical symptoms',
            clinical_observations='Private clinical note',
        )
        self.client.force_authenticate(user=mother)

        response = self.client.delete(
            reverse('current_user'),
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        mother.refresh_from_db()
        profile.refresh_from_db()
        appointment.refresh_from_db()
        visit.refresh_from_db()
        self.assertFalse(mother.is_active)
        self.assertFalse(mother.email)
        self.assertFalse(mother.phone_number)
        self.assertTrue(mother.username.startswith('deleted-user-'))
        self.assertFalse(mother.check_password('secure-password'))
        self.assertEqual(profile.full_name, 'Deleted user')
        self.assertFalse(profile.county)
        self.assertFalse(appointment.notes)
        self.assertFalse(visit.symptoms)
        self.assertFalse(visit.clinical_observations)

    def test_account_delete_requires_authentication(self):
        response = self.client.delete(reverse('current_user'))

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
