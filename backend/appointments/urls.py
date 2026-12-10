
from django.urls import path

from .views import (
    AppointmentListCreateView,
    AppointmentDetailView,
    StaffCompleteAppointmentView,
    StaffAppointmentListView,
    AppointmentPaymentInitiateView,
    AppointmentPaymentStatusView,
    MpesaCallbackView,
)

urlpatterns = [
    path('', AppointmentListCreateView.as_view(), name='appointment-list-create'),

    path('<int:pk>/', AppointmentDetailView.as_view(), name='appointment-detail'),

    path('staff/<int:pk>/complete/', StaffCompleteAppointmentView.as_view(), name='staff-complete-appointment'),

    path('staff/', StaffAppointmentListView.as_view(), name='staff-appointment-list'),

    path('payments/initiate/', AppointmentPaymentInitiateView.as_view(), name='appointment-payment-initiate'),

    path('payments/<int:pk>/status/', AppointmentPaymentStatusView.as_view(), name='appointment-payment-status'),

    path('payments/callback/<str:token>/', MpesaCallbackView.as_view(), name='mpesa-callback'),
]
