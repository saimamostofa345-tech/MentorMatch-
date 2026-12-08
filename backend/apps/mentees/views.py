from rest_framework import views, status, permissions
from rest_framework.response import Response
from .models import MenteeProfile
from .serializers import MenteeProfileSerializer
from apps.core.permissions import IsMentee

class MenteeMeProfileView(views.APIView):
    permission_classes = [permissions.IsAuthenticated, IsMentee]

    def get(self, request):
        profile, _ = MenteeProfile.objects.get_or_create(user=request.user)
        return Response(MenteeProfileSerializer(profile).data, status=status.HTTP_200_OK)

    def patch(self, request):
        profile, _ = MenteeProfile.objects.get_or_create(user=request.user)
        serializer = MenteeProfileSerializer(profile, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=status.HTTP_200_OK)

