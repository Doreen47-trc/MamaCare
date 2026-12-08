
from django.urls import path

from .views import (
    HealthFacilityListCreateView,
    HealthFacilityDetailView,
    HealthcareStaffListCreateView,
    HealthcareStaffDetailView,
    ClinicDashboardView,
    ClinicMotherListView,
    ClinicMotherDetailView,
    ClinicMotherProfileUpdateView,
    ClinicAppointmentListView,
    ClinicAppointmentUpdateView,
    ClinicTodaysAppointmentsView,
)

urlpatterns = [
    # Health facilities
    path('', HealthFacilityListCreateView.as_view(), name='facility-list-create'),
    path('<int:pk>/', HealthFacilityDetailView.as_view(), name='facility-detail'),

    # Healthcare staff
    path('staff/', HealthcareStaffListCreateView.as_view(), name='staff-list-create'),
    path('staff/<int:pk>/', HealthcareStaffDetailView.as_view(), name='staff-detail'),

    # Clinic dashboard
    path('dashboard/', ClinicDashboardView.as_view(), name='clinic-dashboard'),

    # Mother management
    path('mothers/', ClinicMotherListView.as_view(), name='clinic-mothers'),
    path('mothers/<int:pk>/', ClinicMotherDetailView.as_view(), name='clinic-mother-detail'),

    # Update mother profile
    path(
        'mothers/<int:pk>/profile/',
        ClinicMotherProfileUpdateView.as_view(),
        name='clinic-mother-profile-update'
    ),
    path(
    'appointments/',
    ClinicAppointmentListView.as_view(),
    name='clinic-appointments'
),
    path(
        'appointments/<int:pk>/update/',
        ClinicAppointmentUpdateView.as_view(),
        name='clinic-appointment-update'
    ),
    path(
        'appointments/today/',
        ClinicTodaysAppointmentsView.as_view(),
        name='clinic-todays-appointments'
    ),
]
