from rest_framework import views, status, generics
from rest_framework.response import Response
from django.db.models import Count
from apps.core.permissions import IsPlatformAdmin
from apps.mentors.models import MentorProfile, VerificationStatus
from apps.mentors.serializers import MentorProfileSerializer
from apps.bookings.models import Booking, BookingStatus

class MentorVerificationListView(generics.ListAPIView):
    permission_classes = [IsPlatformAdmin]
    serializer_class = MentorProfileSerializer

    def get_queryset(self):
        status_param = self.request.query_params.get('status', VerificationStatus.PENDING)
        return MentorProfile.objects.filter(verification_status=status_param).select_related('user')

class MentorVerifyActionView(views.APIView):
    permission_classes = [IsPlatformAdmin]

    def post(self, request, id):
        try:
            profile = MentorProfile.objects.get(id=id)
        except MentorProfile.DoesNotExist:
            return Response({'detail': 'Mentor profile not found.'}, status=status.HTTP_404_NOT_FOUND)

        new_status = (
            request.data.get('status')
            or request.data.get('verification_status')
            or VerificationStatus.VERIFIED
        )
        if new_status not in VerificationStatus.values:
            return Response(
                {'detail': f"Invalid status. Must be one of {VerificationStatus.values}"},
                status=status.HTTP_400_BAD_REQUEST
            )

        profile.verification_status = new_status
        profile.save()
        return Response(MentorProfileSerializer(profile).data, status=status.HTTP_200_OK)

class AdminReportsView(views.APIView):
    permission_classes = [IsPlatformAdmin]

    def get(self, request):
        total_bookings = Booking.objects.count()
        status_breakdown = dict(
            Booking.objects.values('status').annotate(total=Count('id')).values_list('status', 'total')
        )
        total_mentors = MentorProfile.objects.count()
        verified_mentors = MentorProfile.objects.filter(verification_status=VerificationStatus.VERIFIED).count()

        return Response({
            'total_bookings': total_bookings,
            'booking_status_breakdown': status_breakdown,
            'total_mentors': total_mentors,
            'verified_mentors': verified_mentors,
            'completion_rate_percent': round(
                (status_breakdown.get(BookingStatus.COMPLETED, 0) / max(total_bookings, 1)) * 100, 2
            ),
        }, status=status.HTTP_200_OK)

