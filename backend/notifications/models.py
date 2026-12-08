
from django.db import models
from django.conf import settings


class Notification(models.Model):

    TYPE_CHOICES = [
        ('appointment', 'Appointment Reminder'),
        ('medication', 'Medication Reminder'),
        ('pregnancy', 'Pregnancy Milestone'),
        ('general', 'General Alert'),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='notifications'
    )

    title = models.CharField(max_length=200)

    message = models.TextField()

    notification_type = models.CharField(
        max_length=20,
        choices=TYPE_CHOICES,
        default='general'
    )

    scheduled_at = models.DateTimeField(
        blank=True,
        null=True
    )

    is_read = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.title} - {self.user.username}"
