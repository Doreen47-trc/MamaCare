
from django.db import models
from django.contrib.auth.models import AbstractUser


class User(AbstractUser):

    ROLE_CHOICES = [
        ('mother', 'Mother'),
        ('nurse', 'Nurse'),
        ('midwife', 'Midwife'),
        ('doctor', 'Doctor'),
        ('admin', 'Administrator'),
    ]

    role = models.CharField(
        max_length=20,
        choices=ROLE_CHOICES,
        default='mother'
    )

    phone_number = models.CharField(
        max_length=15,
        blank=True
    )

    def __str__(self):
        return self.username
