
from django.db import models
from django.conf import settings


class MotherProfile(models.Model):

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='profile'
    )

    full_name = models.CharField(max_length=200)

    date_of_birth = models.DateField(
        blank=True,
        null=True
    )

    county = models.CharField(max_length=100, blank=True)

    town = models.CharField(max_length=100, blank=True)

    emergency_contact_name = models.CharField(
        max_length=200,
        blank=True
    )

    emergency_contact_phone = models.CharField(
        max_length=15,
        blank=True
    )

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.full_name}'s Profile"
