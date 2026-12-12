
from django.db import models
from django.contrib.auth.models import AbstractUser
from django.core.validators import RegexValidator


name_validator = RegexValidator(
    regex=r'^[A-Za-z]+(?: [A-Za-z]+)?$',
    message='Enter one or two names using letters only.'
)


class User(AbstractUser):

    username = models.CharField(
        max_length=150,
        unique=True,
        validators=[name_validator],
    )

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
