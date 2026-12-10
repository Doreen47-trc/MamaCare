
from django.urls import path

from .views import (
    AntenatalVisitListCreateView,
    AntenatalVisitDetailView,
    MotherClinicalHistoryView,
)

urlpatterns = [
    path(
        'visits/',
        AntenatalVisitListCreateView.as_view(),
        name='antenatal-visit-list-create'
    ),

    path(
        'visits/<int:pk>/',
        AntenatalVisitDetailView.as_view(),
        name='antenatal-visit-detail'
    ),

    path(
        'my-visits/',
        MotherClinicalHistoryView.as_view(),
        name='mother-clinical-history'
    ),
]
