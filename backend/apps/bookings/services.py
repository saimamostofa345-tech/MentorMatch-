from datetime import timedelta
from django.db import transaction, IntegrityError
from django.utils import timezone
from apps.core.exceptions import BookingConflictException, InvalidStateTransitionException
from apps.bookings.models import Booking, BookingStatus
from apps.mentors.models import MentorProfile, SessionType
from apps.mentees.models import MenteeProfile
from apps.bookings.meeting_providers import get_meeting_provider
from apps.notifications.services import create_notification

@transaction.atomic
def create_booking_service(
    mentee_id,
    mentor_id,
    session_type_id,
    start_at,
    end_at,
    idempotency_key
) -> Booking:
    """
    Creates a new booking atomically while enforcing zero double-booking invariants
    and mentee non-overlap protection.
    """
    # 1. Idempotency Check
    existing_idempotent = Booking.objects.filter(idempotency_key=idempotency_key).first()
    if existing_idempotent:
        return existing_idempotent

    # 2. Timing validation
    now_utc = timezone.now()
    if start_at < now_utc + timedelta(minutes=15):
        raise ValueError("Bookings must be scheduled at least 15 minutes into the future.")

    # 3. Retrieve and validate session type & mentor
    session_type = SessionType.objects.select_for_update().get(id=session_type_id)
    if str(session_type.mentor_id) != str(mentor_id):
        raise ValueError("Selected session type does not belong to the requested mentor.")

    expected_duration = timedelta(minutes=session_type.duration_minutes)
    if (end_at - start_at) != expected_duration:
        raise ValueError(
            f"Slot duration ({end_at - start_at}) does not match session type duration ({expected_duration})."
        )

    mentor = MentorProfile.objects.select_for_update().get(id=mentor_id)
    mentee = MenteeProfile.objects.get(id=mentee_id)

    # 4. Concurrency Lock & Overlap Check: Mentor
    # Active bookings occupy time: PENDING and CONFIRMED
    mentor_conflict = Booking.objects.select_for_update().filter(
        mentor=mentor,
        status__in=[BookingStatus.PENDING, BookingStatus.CONFIRMED],
        start_at__lt=end_at,
        end_at__gt=start_at
    ).exists()

    if mentor_conflict:
        raise BookingConflictException("The mentor is already booked for this requested time interval.")

    # 5. Overlap Check: Mentee
    mentee_conflict = Booking.objects.select_for_update().filter(
        mentee=mentee,
        status__in=[BookingStatus.PENDING, BookingStatus.CONFIRMED],
        start_at__lt=end_at,
        end_at__gt=start_at
    ).exists()

    if mentee_conflict:
        raise BookingConflictException("You already have an active booking scheduled during this time interval.")

    # 6. Provision meeting link
    provider = get_meeting_provider()
    meeting_info = provider.create_meeting(
        booking_id=idempotency_key,
        topic=f"MentorMatch: {session_type.name}"
    )

    # 7. Create booking record
    try:
        booking = Booking.objects.create(
            mentor=mentor,
            mentee=mentee,
            session_type=session_type,
            start_at=start_at,
            end_at=end_at,
            status=BookingStatus.CONFIRMED,
            meeting_provider=meeting_info['provider'],
            meeting_url=meeting_info['meeting_url'],
            idempotency_key=idempotency_key
        )
    except IntegrityError as exc:
        # Intercept PostgreSQL Exclusion Constraint violations or duplicate idempotency keys
        if 'no_overlapping' in str(exc).lower() or 'exclusion' in str(exc).lower():
            raise BookingConflictException("Concurrent booking collision: slot was taken by another user.")
        raise

    # 8. Trigger Notifications
    transaction.on_commit(lambda: _send_booking_created_notifications(booking))

    return booking

def cancel_booking_service(booking_id, actor_user, reason='') -> Booking:
    """
    Cancels an active booking and immediately releases the reserved slot.
    """
    with transaction.atomic():
        booking = Booking.objects.select_for_update().get(id=booking_id)

        # Guard: State machine check
        if booking.status not in [BookingStatus.PENDING, BookingStatus.CONFIRMED]:
            raise InvalidStateTransitionException(
                f"Cannot cancel a booking with status '{booking.status}'."
            )

        now_utc = timezone.now()
        # Enforce cancellation notice window (e.g. 2 hours before start) unless admin
        if booking.start_at - now_utc < timedelta(hours=2) and actor_user.role != 'ADMIN':
            raise ValueError("Cancellations are not permitted within 2 hours of session start.")

        booking.status = BookingStatus.CANCELLED
        booking.cancelled_at = now_utc
        booking.cancellation_reason = reason
        booking.save()

        transaction.on_commit(lambda: _send_booking_cancelled_notifications(booking, actor_user))

        return booking

def reschedule_booking_service(booking_id, actor_user, new_start_at, new_end_at) -> Booking:
    """
    Atomically reschedules a confirmed booking to a new time slot.
    """
    with transaction.atomic():
        booking = Booking.objects.select_for_update().get(id=booking_id)

        if booking.status not in [BookingStatus.PENDING, BookingStatus.CONFIRMED]:
            raise InvalidStateTransitionException("Only pending or confirmed bookings can be rescheduled.")

        # Check conflict on new interval excluding the current booking itself
        mentor_conflict = Booking.objects.select_for_update().filter(
            mentor=booking.mentor,
            status__in=[BookingStatus.PENDING, BookingStatus.CONFIRMED],
            start_at__lt=new_end_at,
            end_at__gt=new_start_at
        ).exclude(id=booking.id).exists()

        if mentor_conflict:
            raise BookingConflictException("The requested new slot is not available.")

        booking.start_at = new_start_at
        booking.end_at = new_end_at
        booking.save()

        transaction.on_commit(lambda: _send_booking_rescheduled_notifications(booking))
        return booking

def confirm_booking_service(booking_id) -> Booking:
    with transaction.atomic():
        booking = Booking.objects.select_for_update().get(id=booking_id)
        if booking.status != BookingStatus.PENDING:
            raise InvalidStateTransitionException("Only pending bookings can be confirmed.")
        booking.status = BookingStatus.CONFIRMED
        booking.save()
        return booking

def complete_booking_service(booking_id) -> Booking:
    with transaction.atomic():
        booking = Booking.objects.select_for_update().get(id=booking_id)
        if booking.status != BookingStatus.CONFIRMED:
            raise InvalidStateTransitionException("Only confirmed bookings can be marked as completed.")
        booking.status = BookingStatus.COMPLETED
        booking.save()
        return booking

def no_show_booking_service(booking_id) -> Booking:
    with transaction.atomic():
        booking = Booking.objects.select_for_update().get(id=booking_id)
        if booking.status != BookingStatus.CONFIRMED:
            raise InvalidStateTransitionException("Only confirmed bookings can be marked as no-show.")
        booking.status = BookingStatus.NO_SHOW
        booking.save()
        return booking

# Internal notification triggers
def _send_booking_created_notifications(booking: Booking):
    create_notification(
        user=booking.mentor.user,
        booking=booking,
        notif_type='BOOKING_CONFIRMED',
        title='New Mock Interview Booked',
        message=f"{booking.mentee.user.full_name} booked '{booking.session_type.name}' on {booking.start_at.strftime('%b %d, %Y at %H:%M UTC')}."
    )
    create_notification(
        user=booking.mentee.user,
        booking=booking,
        notif_type='BOOKING_CONFIRMED',
        title='Mock Interview Confirmed',
        message=f"Your session with {booking.mentor.user.full_name} for '{booking.session_type.name}' is confirmed for {booking.start_at.strftime('%b %d, %Y at %H:%M UTC')}."
    )

def _send_booking_cancelled_notifications(booking: Booking, actor_user):
    recipient = booking.mentee.user if actor_user.id == booking.mentor.user_id else booking.mentor.user
    create_notification(
        user=recipient,
        booking=booking,
        notif_type='BOOKING_CANCELLED',
        title='Booking Cancelled',
        message=f"The session on {booking.start_at.strftime('%b %d, %Y')} has been cancelled."
    )

def _send_booking_rescheduled_notifications(booking: Booking):
    for u in [booking.mentor.user, booking.mentee.user]:
        create_notification(
            user=u,
            booking=booking,
            notif_type='BOOKING_RESCHEDULED',
            title='Booking Rescheduled',
            message=f"The session for '{booking.session_type.name}' was rescheduled to {booking.start_at.strftime('%b %d, %Y at %H:%M UTC')}."
        )

