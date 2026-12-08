
from django.db import models


class HealthFacility(models.Model):

    FACILITY_TYPES = [
        ('hospital', 'Hospital'),
        ('health_centre', 'Health Centre'),
        ('clinic', 'Clinic'),
        ('maternity', 'Maternity Centre'),
    ]

    name = models.CharField(max_length=200)

    facility_type = models.CharField(
        max_length=30,
        choices=FACILITY_TYPES
    )

    county = models.CharField(max_length=100)

    town = models.CharField(max_length=100)

    address = models.TextField(blank=True)

    phone_number = models.CharField(max_length=15)

    email = models.EmailField(blank=True)

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name


class HealthcareStaff(models.Model):

    STAFF_ROLES = [
        ('nurse', 'Nurse'),
        ('midwife', 'Midwife'),
        ('doctor', 'Doctor'),
        ('admin', 'Clinic Administrator'),
    ]

    user = models.OneToOneField(
        'accounts.User',
        on_delete=models.CASCADE,
        related_name='staff_profile'
    )

    facility = models.ForeignKey(
        HealthFacility,
        on_delete=models.CASCADE,
        related_name='staff_members'
    )

    staff_role = models.CharField(
        max_length=20,
        choices=STAFF_ROLES
    )

    registration_number = models.CharField(
        max_length=100,
        unique=True
    )

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user.username} - {self.staff_role}"
