
from django.db import models
from django.conf import settings


class Appointment(models.Model):

    STATUS_CHOICES = [
        ('awaiting_payment', 'Awaiting Payment'),
        ('scheduled', 'Scheduled'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
    ]

    mother = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='appointments'
    )

    pregnancy = models.ForeignKey(
        'pregnancy.Pregnancy',
        on_delete=models.CASCADE,
        related_name='appointments'
    )

    appointment_date = models.DateField()

    appointment_time = models.TimeField(
        blank=True,
        null=True
    )

    clinic_name = models.CharField(
        max_length=200
    )

    notes = models.TextField(
        blank=True
    )

    status = models.CharField(
        max_length=30,
        choices=STATUS_CHOICES,
        default='awaiting_payment'
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    def __str__(self):
        return f"{self.mother.username} - {self.appointment_date}"


class AppointmentPayment(models.Model):

    PAYMENT_STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('successful', 'Successful'),
        ('failed', 'Failed'),
    ]

    appointment = models.ForeignKey(
        Appointment,
        on_delete=models.CASCADE,
        related_name='payments'
    )

    amount = models.PositiveIntegerField(default=500)

    currency = models.CharField(
        max_length=3,
        default='KES'
    )

    phone_number = models.CharField(max_length=15)

    status = models.CharField(
        max_length=20,
        choices=PAYMENT_STATUS_CHOICES,
        default='pending'
    )

    merchant_request_id = models.CharField(
        max_length=100,
        blank=True
    )

    checkout_request_id = models.CharField(
        max_length=100,
        unique=True,
        null=True,
        blank=True
    )

    mpesa_receipt_number = models.CharField(
        max_length=30,
        unique=True,
        null=True,
        blank=True
    )

    result_code = models.CharField(
        max_length=20,
        blank=True
    )

    result_description = models.TextField(blank=True)

    paid_at = models.DateTimeField(
        null=True,
        blank=True
    )

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return (
            f"Appointment #{self.appointment.id} - "
            f"KES {self.amount} - {self.status}"
        )
