
from django.db import models
from django.conf import settings


class AntenatalVisit(models.Model):

    mother = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='antenatal_visits'
    )

    pregnancy = models.ForeignKey(
        'pregnancy.Pregnancy',
        on_delete=models.CASCADE,
        related_name='antenatal_visits'
    )

    # The appointment the mother attended for this clinical visit.
    appointment = models.OneToOneField(
        'appointments.Appointment',
        on_delete=models.PROTECT,
        related_name='antenatal_visit',
        null=True,
        blank=True
    )

    # The next appointment automatically scheduled by the nurse.
    follow_up_appointment = models.OneToOneField(
        'appointments.Appointment',
        on_delete=models.SET_NULL,
        related_name='scheduled_by_clinical_visit',
        null=True,
        blank=True
    )

    healthcare_staff = models.ForeignKey(
        'carehub.HealthcareStaff',
        on_delete=models.SET_NULL,
        null=True,
        related_name='antenatal_visits'
    )

    # Audit information
    created_by = models.ForeignKey(
        'carehub.HealthcareStaff',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='created_antenatal_visits'
    )

    updated_by = models.ForeignKey(
        'carehub.HealthcareStaff',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='updated_antenatal_visits'
    )

    visit_date = models.DateField()

    gestational_age_weeks = models.PositiveSmallIntegerField(
        null=True,
        blank=True
    )

    gestational_age_days = models.PositiveSmallIntegerField(
        null=True,
        blank=True
    )

    blood_pressure = models.CharField(
        max_length=20,
        blank=True
    )

    weight_kg = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        null=True,
        blank=True
    )

    fetal_heartbeat = models.CharField(
        max_length=50,
        blank=True
    )

    fundal_height_cm = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        null=True,
        blank=True
    )

    symptoms = models.TextField(blank=True)

    clinical_observations = models.TextField(blank=True)

    test_results = models.TextField(blank=True)

    treatment_plan = models.TextField(blank=True)

    next_visit_date = models.DateField(
        null=True,
        blank=True
    )

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-visit_date', '-created_at']

    def __str__(self):
        return (
            f"Antenatal visit - "
            f"{self.mother.username} - "
            f"{self.visit_date}"
        )
