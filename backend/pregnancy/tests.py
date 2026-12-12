from datetime import date

from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from profiles.models import MotherProfile
from .models import Pregnancy


class PregnancyApiTests(APITestCase):
    def setUp(self):
        self.mother = get_user_model().objects.create_user(
            username='mother',
            password='secure-password',
        )
        self.client.force_authenticate(user=self.mother)

    def test_pregnancy_list_includes_mother_profile_name(self):
        MotherProfile.objects.create(
            user=self.mother,
            full_name='Jane Doe',
        )
        Pregnancy.objects.create(
            mother=self.mother,
            last_menstrual_period=date(2026, 1, 1),
        )

        response = self.client.get(reverse('pregnancy-list-create'))

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data[0]['mother_name'], 'Jane Doe')

    def test_pregnancy_list_falls_back_to_account_name(self):
        self.mother.first_name = 'Jane'
        self.mother.last_name = 'Doe'
        self.mother.save(update_fields=['first_name', 'last_name'])
        Pregnancy.objects.create(
            mother=self.mother,
            last_menstrual_period=date(2026, 1, 1),
        )

        response = self.client.get(reverse('pregnancy-list-create'))

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data[0]['mother_name'], 'Jane Doe')

    def test_authenticated_mother_can_register_pregnancy_without_mother_field(self):
        response = self.client.post(
            reverse('pregnancy-list-create'),
            {'last_menstrual_period': '2026-01-01'},
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['mother'], self.mother.id)
        self.assertTrue(
            Pregnancy.objects.filter(
                mother=self.mother,
                last_menstrual_period=date(2026, 1, 1),
            ).exists()
        )
