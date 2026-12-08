
from django.urls import path

from .views import (
    MotherhoodResourceListView,
    MotherhoodResourceDetailView,
)

urlpatterns = [
    path('', MotherhoodResourceListView.as_view(), name='resource-list'),
    path('<int:pk>/', MotherhoodResourceDetailView.as_view(), name='resource-detail'),
]
