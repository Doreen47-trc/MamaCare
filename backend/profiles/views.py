
from rest_framework import generics
from rest_framework.permissions import IsAuthenticated

from .models import MotherProfile
from .serializers import MotherProfileSerializer


class MotherProfileView(generics.RetrieveUpdateAPIView):

    serializer_class = MotherProfileSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        profile, created = MotherProfile.objects.get_or_create(
            user=self.request.user,
            defaults={
                'full_name': self.request.user.get_full_name()
                or self.request.user.username
            }
        )

        return profile
