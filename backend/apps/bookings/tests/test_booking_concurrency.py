import uuid
from datetime import timedelta
from django.test import TestCase
from django.utils import timezone
from apps.core.models import User
from apps.mentors.models import MentorProfile, SessionType
from apps.mentees.models import MenteeProfile
from apps.bookings.models import Booking, BookingStatus
from apps.bookings.services import (
    create_booking_service,
    cancel_booking_service,
    complete_booking_service
)
from apps.core.exceptions import BookingConflictException, InvalidStateTransitionException

class BookingEngineTests(TestCase):
    def setUp(self):
        # Create Mentor
        self.mentor_user = User.objects.create_user(
            email='mentor_engine@example.com',
            password='Password123!',
            role='MENTOR'
        )
        self.mentor = MentorProfile.objects.create(user=self.mentor_user)

        self.session_type = SessionType.objects.create(
            mentor=self.mentor,
            name='Mock Interview',
            duration_minutes=60,
            price_amount=50.00
        )

        # Create Mentee 1
        self.mentee1_user = User.objects.create_user(
            email='mentee1@example.com',
            password='Password123!',
            role='MENTEE'
        )
        self.mentee1 = MenteeProfile.objects.create(user=self.mentee1_user)

        # Create Mentee 2
        self.mentee2_user = User.objects.create_user(
            email='mentee2@example.com',
            password='Password123!',
            role='MENTEE'
        )
        self.mentee2 = MenteeProfile.objects.create(user=self.mentee2_user)

        # Slot time in future
        self.base_time = timezone.now().replace(minute=0, second=0, microsecond=0) + timedelta(days=2)
        self.slot1_start = self.base_time
        self.slot1_end = self.base_time + timedelta(minutes=60)

    def test_successful_booking_creation(self):
        booking = create_booking_service(
            mentee_id=self.mentee1.id,
            mentor_id=self.mentor.id,
            session_type_id=self.session_type.id,
            start_at=self.slot1_start,
            end_at=self.slot1_end,
            idempotency_key=str(uuid.uuid4())
        )
        self.assertEqual(booking.status, BookingStatus.CONFIRMED)
        self.assertTrue(booking.meeting_url.startswith('https://meet.jit.si/'))
        self.assertEqual(Booking.objects.count(), 1)

    def test_double_booking_rejected(self):
        # Mentee 1 books slot
        create_booking_service(
            mentee_id=self.mentee1.id,
            mentor_id=self.mentor.id,
            session_type_id=self.session_type.id,
            start_at=self.slot1_start,
            end_at=self.slot1_end,
            idempotency_key=str(uuid.uuid4())
        )

        # Mentee 2 tries to book overlapping slot with same mentor
        with self.assertRaises(BookingConflictException):
            create_booking_service(
                mentee_id=self.mentee2.id,
                mentor_id=self.mentor.id,
                session_type_id=self.session_type.id,
                start_at=self.slot1_start,
                end_at=self.slot1_end,
                idempotency_key=str(uuid.uuid4())
            )

    def test_adjacent_slots_permitted(self):
        # Slot 1: [14:00, 15:00)
        b1 = create_booking_service(
            mentee_id=self.mentee1.id,
            mentor_id=self.mentor.id,
            session_type_id=self.session_type.id,
            start_at=self.slot1_start,
            end_at=self.slot1_end,
            idempotency_key=str(uuid.uuid4())
        )

        # Slot 2 adjacent: [15:00, 16:00)
        slot2_start = self.slot1_end
        slot2_end = slot2_start + timedelta(minutes=60)
        b2 = create_booking_service(
            mentee_id=self.mentee2.id,
            mentor_id=self.mentor.id,
            session_type_id=self.session_type.id,
            start_at=slot2_start,
            end_at=slot2_end,
            idempotency_key=str(uuid.uuid4())
        )

        self.assertEqual(b1.status, BookingStatus.CONFIRMED)
        self.assertEqual(b2.status, BookingStatus.CONFIRMED)
        self.assertEqual(Booking.objects.count(), 2)

    def test_cancellation_releases_slot(self):
        b1 = create_booking_service(
            mentee_id=self.mentee1.id,
            mentor_id=self.mentor.id,
            session_type_id=self.session_type.id,
            start_at=self.slot1_start,
            end_at=self.slot1_end,
            idempotency_key=str(uuid.uuid4())
        )

        # Cancel the booking
        cancel_booking_service(b1.id, actor_user=self.mentee1_user, reason='Rescheduled shift')
        b1.refresh_from_db()
        self.assertEqual(b1.status, BookingStatus.CANCELLED)

        # Now Mentee 2 should be able to book the exact same slot without conflict
        b2 = create_booking_service(
            mentee_id=self.mentee2.id,
            mentor_id=self.mentor.id,
            session_type_id=self.session_type.id,
            start_at=self.slot1_start,
            end_at=self.slot1_end,
            idempotency_key=str(uuid.uuid4())
        )
        self.assertEqual(b2.status, BookingStatus.CONFIRMED)

    def test_idempotency_key_replay(self):
        idem_key = str(uuid.uuid4())
        b1 = create_booking_service(
            mentee_id=self.mentee1.id,
            mentor_id=self.mentor.id,
            session_type_id=self.session_type.id,
            start_at=self.slot1_start,
            end_at=self.slot1_end,
            idempotency_key=idem_key
        )

        # Replay same request
        b2 = create_booking_service(
            mentee_id=self.mentee1.id,
            mentor_id=self.mentor.id,
            session_type_id=self.session_type.id,
            start_at=self.slot1_start,
            end_at=self.slot1_end,
            idempotency_key=idem_key
        )

        self.assertEqual(b1.id, b2.id)
        self.assertEqual(Booking.objects.count(), 1)

