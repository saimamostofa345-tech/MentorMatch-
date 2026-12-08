from rest_framework import views, status, generics, permissions
from rest_framework.response import Response
from apps.core.permissions import IsBookingParticipant, IsMentee
from .models import Booking, BookingStatus
from .serializers import (
    BookingCreateSerializer,
    BookingSerializer,
    BookingCancelSerializer,
    BookingRescheduleSerializer
)
from .services import (
    create_booking_service,
    cancel_booking_service,
    reschedule_booking_service,
    confirm_booking_service,
    complete_booking_service,
    no_show_booking_service
)

class BookingListCreateView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        queryset = Booking.objects.select_related(
            'mentor__user', 'mentee__user', 'session_type'
        )

        role_filter = request.query_params.get('role')
        if role_filter == 'as_mentor' and hasattr(user, 'mentor_profile'):
            queryset = queryset.filter(mentor=user.mentor_profile)
        elif role_filter == 'as_mentee' and hasattr(user, 'mentee_profile'):
            queryset = queryset.filter(mentee=user.mentee_profile)
        else:
            # Default: show all bookings where user is participant
            if user.role == 'MENTOR' and hasattr(user, 'mentor_profile'):
                queryset = queryset.filter(mentor=user.mentor_profile)
            elif user.role == 'MENTEE' and hasattr(user, 'mentee_profile'):
                queryset = queryset.filter(mentee=user.mentee_profile)
            elif user.role == 'ADMIN':
                pass
            else:
                queryset = queryset.none()

        status_param = request.query_params.get('status')
        if status_param:
            queryset = queryset.filter(status=status_param)

        serializer = BookingSerializer(queryset, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request):
        if request.user.role != 'MENTEE':
            return Response(
                {'detail': 'Only mentees can book mentorship sessions.'},
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = BookingCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        from apps.mentees.models import MenteeProfile
        mentee_profile, _ = MenteeProfile.objects.get_or_create(user=request.user)

        booking = create_booking_service(
            mentee_id=mentee_profile.id,
            mentor_id=data['mentor_id'],
            session_type_id=data['session_type_id'],
            start_at=data['start_at'],
            end_at=data['end_at'],
            idempotency_key=data['idempotency_key']
        )

        return Response(BookingSerializer(booking).data, status=status.HTTP_201_CREATED)

class BookingDetailView(generics.RetrieveAPIView):
    permission_classes = [permissions.IsAuthenticated, IsBookingParticipant]
    serializer_class = BookingSerializer
    queryset = Booking.objects.select_related('mentor__user', 'mentee__user', 'session_type')
    lookup_field = 'id'

class BookingCancelView(views.APIView):
    permission_classes = [permissions.IsAuthenticated, IsBookingParticipant]

    def post(self, request, id):
        try:
            booking = Booking.objects.get(id=id)
        except Booking.DoesNotExist:
            return Response({'detail': 'Booking not found.'}, status=status.HTTP_404_NOT_FOUND)

        self.check_object_permissions(request, booking)
        serializer = BookingCancelSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        cancelled = cancel_booking_service(
            booking_id=booking.id,
            actor_user=request.user,
            reason=serializer.validated_data.get('reason', '')
        )
        return Response(BookingSerializer(cancelled).data, status=status.HTTP_200_OK)

class BookingRescheduleView(views.APIView):
    permission_classes = [permissions.IsAuthenticated, IsBookingParticipant]

    def post(self, request, id):
        try:
            booking = Booking.objects.get(id=id)
        except Booking.DoesNotExist:
            return Response({'detail': 'Booking not found.'}, status=status.HTTP_404_NOT_FOUND)

        self.check_object_permissions(request, booking)
        serializer = BookingRescheduleSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        rescheduled = reschedule_booking_service(
            booking_id=booking.id,
            actor_user=request.user,
            new_start_at=serializer.validated_data['start_at'],
            new_end_at=serializer.validated_data['end_at']
        )
        return Response(BookingSerializer(rescheduled).data, status=status.HTTP_200_OK)

class BookingConfirmView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, id):
        booking = confirm_booking_service(id)
        return Response(BookingSerializer(booking).data, status=status.HTTP_200_OK)

class BookingCompleteView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, id):
        booking = complete_booking_service(id)
        return Response(BookingSerializer(booking).data, status=status.HTTP_200_OK)

class BookingNoShowView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, id):
        booking = no_show_booking_service(id)
        return Response(BookingSerializer(booking).data, status=status.HTTP_200_OK)

class BookingMeetingView(views.APIView):
    """
    Returns private meeting URL strictly to confirmed booking participants.
    """
    permission_classes = [permissions.IsAuthenticated, IsBookingParticipant]

    def get(self, request, id):
        try:
            booking = Booking.objects.get(id=id)
        except Booking.DoesNotExist:
            return Response({'detail': 'Booking not found.'}, status=status.HTTP_404_NOT_FOUND)

        self.check_object_permissions(request, booking)

        if booking.status not in [BookingStatus.CONFIRMED, BookingStatus.COMPLETED]:
            return Response(
                {'detail': f"Meeting link is not active for a {booking.status} booking."},
                status=status.HTTP_400_BAD_REQUEST
            )

        return Response({
            'meeting_url': booking.meeting_url,
            'meeting_provider': booking.meeting_provider,
            'status': booking.status,
            'start_at': booking.start_at,
            'end_at': booking.end_at
        }, status=status.HTTP_200_OK)

