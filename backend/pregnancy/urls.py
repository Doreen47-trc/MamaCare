
from django.urls import path

from .views import (
    PregnancyListCreateView,
    PregnancyDetailView,
    PregnancyProgressView,
)

urlpatterns = [
    path(
        '',
        PregnancyListCreateView.as_view(),
        name='pregnancy-list-create'
    ),

    path(
        '<int:pk>/',
        PregnancyDetailView.as_view(),
        name='pregnancy-detail'
    ),

    path(
        'progress/',
        PregnancyProgressView.as_view(),
        name='pregnancy-progress'
    ),
]
