
from django.urls import path

from .views import (
    PublicHealthFacilityListView,
    HealthFacilityListCreateView,
    HealthFacilityDetailView,
    HealthcareStaffListCreateView,
    HealthcareStaffDetailView,
    ClinicDashboardView,
    ClinicMotherListView,
    ClinicMotherDetailView,
    ClinicMotherRegistrationView,
    AvailableMothersView,
    FacilityRegistrationListCreateView,
    FacilityRegistrationDetailView,
)

urlpatterns = [
    path(
        'public-facilities/',
        PublicHealthFacilityListView.as_view(),
        name='public-facilities',
    ),

    path(
        'facilities/',
        HealthFacilityListCreateView.as_view(),
        name='facility-list-create',
    ),
    path(
        'facilities/<int:pk>/',
        HealthFacilityDetailView.as_view(),
        name='facility-detail',
    ),

    path(
        'staff/',
        HealthcareStaffListCreateView.as_view(),
        name='staff-list-create',
    ),
    path(
        'staff/<int:pk>/',
        HealthcareStaffDetailView.as_view(),
        name='staff-detail',
    ),

    path(
        'dashboard/',
        ClinicDashboardView.as_view(),
        name='clinic-dashboard',
    ),

    path(
        'mothers/',
        ClinicMotherListView.as_view(),
        name='clinic-mothers',
    ),
    path(
        'mothers/<int:pk>/',
        ClinicMotherDetailView.as_view(),
        name='clinic-mother-detail',
    ),
    path(
        'mothers/register/',
        ClinicMotherRegistrationView.as_view(),
        name='clinic-mother-register',
    ),

    path(
        'available-mothers/',
        AvailableMothersView.as_view(),
        name='available-mothers',
    ),

    path(
        'registrations/',
        FacilityRegistrationListCreateView.as_view(),
        name='facility-registration-list-create',
    ),
    path(
        'registrations/<int:pk>/',
        FacilityRegistrationDetailView.as_view(),
        name='facility-registration-detail',
    ),
]
