
from django.db import models


class MotherhoodResource(models.Model):

    CATEGORY_CHOICES = [
        ('pregnancy', 'Pregnancy'),
        ('nutrition', 'Nutrition'),
        ('baby_development', 'Baby Development'),
        ('danger_signs', 'Danger Signs'),
        ('delivery', 'Delivery Preparation'),
        ('postnatal', 'Postnatal Care'),
        ('parenting', 'Parenting'),
    ]

    title = models.CharField(max_length=200)

    category = models.CharField(
        max_length=30,
        choices=CATEGORY_CHOICES
    )

    pregnancy_week = models.PositiveSmallIntegerField(
        blank=True,
        null=True
    )

    summary = models.CharField(max_length=300)

    content = models.TextField()

    is_medically_reviewed = models.BooleanField(default=False)

    is_published = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.title
