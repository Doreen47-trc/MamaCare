
from django.db import models
from django.conf import settings
from datetime import timedelta


class Pregnancy(models.Model):

    mother = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='pregnancies'
    )

    last_menstrual_period = models.DateField()

    due_date = models.DateField(
        blank=True,
        null=True
    )

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    def save(self, *args, **kwargs):
        if self.last_menstrual_period:
            self.due_date = self.last_menstrual_period + timedelta(days=280)

        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.mother.username}'s Pregnancy"
