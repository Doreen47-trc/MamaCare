
from django.urls import path
from .views import MotherProfileView

urlpatterns = [
    path('me/', MotherProfileView.as_view(), name='my-profile'),
]
