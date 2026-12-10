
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
    FacilityRegistrationListCreateView,
    FacilityRegistrationDetailView,
    AvailableMothersView,
    ClinicMotherRegistrationView,
)

urlpatterns = [
    # Health facilities
    path('facilities/', HealthFacilityListCreateView.as_view(), name='facility-list-create'),
    path('facilities/<int:pk>/', HealthFacilityDetailView.as_view(), name='facility-detail'),

    # Healthcare staff
    path('staff/', HealthcareStaffListCreateView.as_view(), name='staff-list-create'),
    path('staff/<int:pk>/', HealthcareStaffDetailView.as_view(), name='staff-detail'),

    # Clinic dashboard
    path('dashboard/', ClinicDashboardView.as_view(), name='clinic-dashboard'),

    # Mothers
    path('mothers/', ClinicMotherListView.as_view(), name='clinic-mothers'),
    path('mothers/<int:pk>/', ClinicMotherDetailView.as_view(), name='clinic-mother-detail'),
    path('mothers/profile/', ClinicMotherProfileUpdateView.as_view(), name='clinic-mother-profile-update'),
    path('mothers/register/', ClinicMotherRegistrationView.as_view(), name='clinic-mother-register'),
    path('available-mothers/', AvailableMothersView.as_view(), name='available-mothers'),
    # Appointments
    path('appointments/', ClinicAppointmentListView.as_view(), name='clinic-appointments'),
    path('appointments/update/', ClinicAppointmentUpdateView.as_view(), name='clinic-appointment-update'),
    path('appointments/today/', ClinicTodaysAppointmentsView.as_view(), name='clinic-todays-appointments'),

    # Mother facility registrations
    path('registrations/', FacilityRegistrationListCreateView.as_view(), name='facility-registration-list-create'),
    path('registrations/', FacilityRegistrationDetailView.as_view(), name='facility-registration-detail'),
]
