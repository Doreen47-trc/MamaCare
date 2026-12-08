
from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),

    path('api/accounts/', include('accounts.urls')),
    path('api/pregnancy/', include('pregnancy.urls')),
    path('api/appointments/', include('appointments.urls')),

    path('api-auth/', include('rest_framework.urls')),
    path('api/profiles/', include('profiles.urls')),
    path('api/motherhood/', include('motherhood.urls')),
    path('api/notifications/', include('notifications.urls')),
    path('api/carehub/', include('carehub.urls')),
    path('api/appointments/', include('appointments.urls')),
]
