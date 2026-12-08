
from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView
from rest_framework.response import Response

from .models import Pregnancy
from .serializers import PregnancySerializer
from .utils import calculate_pregnancy_progress


class PregnancyListCreateView(generics.ListCreateAPIView):

    serializer_class = PregnancySerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Pregnancy.objects.filter(
            mother=self.request.user
        )

    def perform_create(self, serializer):
        serializer.save(mother=self.request.user)


class PregnancyDetailView(generics.RetrieveUpdateDestroyAPIView):

    serializer_class = PregnancySerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Pregnancy.objects.filter(
            mother=self.request.user
        )


class PregnancyProgressView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        pregnancy = Pregnancy.objects.filter(
            mother=request.user
        ).first()

        if not pregnancy:
            return Response(
                {"message": "No pregnancy registered yet."},
                status=404
            )

        progress = calculate_pregnancy_progress(
            pregnancy.last_menstrual_period
        )

        if "error" in progress:
            return Response(progress, status=400)

        return Response(progress)
