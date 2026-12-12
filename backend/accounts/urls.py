
from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView  # type: ignore
from .views import (
    CurrentUserView,
    UserLoginView,
    UserRegistrationView,
    PasswordResetRequestView,
    PasswordResetConfirmView,
)

urlpatterns = [
    path('register/', UserRegistrationView.as_view(), name='register'),

    path('login/', UserLoginView.as_view(), name='login'),
    path('login/', UserLoginView.as_view(), name='token_obtain_pair'),
    path(
        'password-reset/',
        PasswordResetRequestView.as_view(),
        name='password-reset-request',
    ),
    path(
        'password-reset/confirm/',
        PasswordResetConfirmView.as_view(),
        name='password-reset-confirm',
    ),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),

     path('me/', CurrentUserView.as_view(), name='current_user'),
]
