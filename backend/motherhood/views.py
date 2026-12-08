
from rest_framework import generics
from rest_framework.permissions import AllowAny

from .models import MotherhoodResource
from .serializers import MotherhoodResourceSerializer


class MotherhoodResourceListView(generics.ListAPIView):

    serializer_class = MotherhoodResourceSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        queryset = MotherhoodResource.objects.filter(
            is_published=True,
            is_medically_reviewed=True
        )

        category = self.request.query_params.get('category')
        pregnancy_week = self.request.query_params.get('pregnancy_week')

        if category:
            queryset = queryset.filter(category=category)

        if pregnancy_week:
            queryset = queryset.filter(pregnancy_week=pregnancy_week)

        return queryset


class MotherhoodResourceDetailView(generics.RetrieveAPIView):

    serializer_class = MotherhoodResourceSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        return MotherhoodResource.objects.filter(
            is_published=True,
            is_medically_reviewed=True
        )
