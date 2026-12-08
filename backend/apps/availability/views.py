from rest_framework import generics, views, status, permissions
from rest_framework.response import Response
from .models import AvailabilityRule, AvailabilityException
from .serializers import (
    AvailabilityRuleSerializer,
    AvailabilityExceptionSerializer,
    SlotQuerySerializer
)
from .services import generate_available_slots
from apps.mentors.models import SessionType
from apps.core.permissions import IsMentor, IsOwnerMentor

class MentorAvailabilitySlotsView(views.APIView):
    """
    Public API endpoint to compute available time slots for a mentor.
    """
    permission_classes = [permissions.AllowAny]

    def get(self, request, id):
        serializer = SlotQuerySerializer(data=request.query_params)
        serializer.is_valid(raise_exception=True)

        start_date = serializer.validated_data['start_date']
        end_date = serializer.validated_data['end_date']
        target_tz = serializer.validated_data.get('timezone', 'UTC')
        session_type_id = serializer.validated_data.get('session_type_id')

        duration = 45
        if session_type_id:
            try:
                st = SessionType.objects.get(id=session_type_id, mentor_id=id)
                duration = st.duration_minutes
            except SessionType.DoesNotExist:
                return Response(
                    {'detail': 'Specified session type not found for this mentor.'},
                    status=status.HTTP_404_NOT_FOUND
                )

        slots = generate_available_slots(
            mentor_id=id,
            start_date=start_date,
            end_date=end_date,
            target_tz_str=target_tz,
            duration_minutes=duration
        )

        return Response({
            'mentor_id': str(id),
            'timezone': target_tz,
            'slot_count': len(slots),
            'slots': slots
        }, status=status.HTTP_200_OK)

class AvailabilityRuleListCreateView(generics.ListCreateAPIView):
    serializer_class = AvailabilityRuleSerializer
    permission_classes = [permissions.IsAuthenticated, IsMentor]

    def get_queryset(self):
        from apps.mentors.models import MentorProfile
        mentor_profile, _ = MentorProfile.objects.get_or_create(user=self.request.user)
        return AvailabilityRule.objects.filter(mentor=mentor_profile)

    def perform_create(self, serializer):
        from apps.mentors.models import MentorProfile
        mentor_profile, _ = MentorProfile.objects.get_or_create(user=self.request.user)
        serializer.save(mentor=mentor_profile)

class AvailabilityRuleDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = AvailabilityRuleSerializer
    permission_classes = [permissions.IsAuthenticated, IsMentor, IsOwnerMentor]
    lookup_field = 'id'

    def get_queryset(self):
        from apps.mentors.models import MentorProfile
        mentor_profile, _ = MentorProfile.objects.get_or_create(user=self.request.user)
        return AvailabilityRule.objects.filter(mentor=mentor_profile)

class AvailabilityExceptionListCreateView(generics.ListCreateAPIView):
    serializer_class = AvailabilityExceptionSerializer
    permission_classes = [permissions.IsAuthenticated, IsMentor]

    def get_queryset(self):
        from apps.mentors.models import MentorProfile
        mentor_profile, _ = MentorProfile.objects.get_or_create(user=self.request.user)
        return AvailabilityException.objects.filter(mentor=mentor_profile)

    def perform_create(self, serializer):
        from apps.mentors.models import MentorProfile
        mentor_profile, _ = MentorProfile.objects.get_or_create(user=self.request.user)
        serializer.save(mentor=mentor_profile)

class AvailabilityExceptionDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = AvailabilityExceptionSerializer
    permission_classes = [permissions.IsAuthenticated, IsMentor, IsOwnerMentor]
    lookup_field = 'id'

    def get_queryset(self):
        from apps.mentors.models import MentorProfile
        mentor_profile, _ = MentorProfile.objects.get_or_create(user=self.request.user)
        return AvailabilityException.objects.filter(mentor=mentor_profile)

