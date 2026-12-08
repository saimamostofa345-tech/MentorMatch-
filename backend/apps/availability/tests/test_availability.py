from datetime import date, time, timedelta, datetime, timezone as dt_timezone
from django.test import TestCase
from django.utils import timezone
from apps.core.models import User
from apps.mentors.models import MentorProfile
from apps.availability.models import AvailabilityRule, AvailabilityException, ExceptionType
from apps.availability.services import generate_available_slots

class AvailabilityEngineTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email='mentor_avail@example.com',
            password='Password123!',
            role='MENTOR'
        )
        self.mentor = MentorProfile.objects.create(user=self.user)

    def test_recurring_slots_generation(self):
        # Mentor sets recurring slot on weekday 2 (Wednesday), 18:00 to 20:00 UTC
        AvailabilityRule.objects.create(
            mentor=self.mentor,
            weekday=2,
            start_time=time(18, 0),
            end_time=time(20, 0),
            timezone='UTC'
        )

        # Find next Wednesday at least 2 days into the future
        today = timezone.now().date()
        days_ahead = (2 - today.weekday()) % 7
        if days_ahead <= 1:
            days_ahead += 7
        target_wednesday = today + timedelta(days=days_ahead)

        slots = generate_available_slots(
            mentor_id=self.mentor.id,
            start_date=target_wednesday,
            end_date=target_wednesday,
            target_tz_str='UTC',
            duration_minutes=60
        )

        # 18:00 to 20:00 with 60-min slots -> 2 slots: 18:00-19:00, 19:00-20:00
        self.assertEqual(len(slots), 2)
        self.assertIn('18:00', slots[0]['time'])
        self.assertIn('19:00', slots[1]['time'])

    def test_block_exception_removes_slot(self):
        AvailabilityRule.objects.create(
            mentor=self.mentor,
            weekday=3, # Thursday
            start_time=time(14, 0),
            end_time=time(16, 0),
            timezone='UTC'
        )

        today = timezone.now().date()
        days_ahead = (3 - today.weekday()) % 7
        if days_ahead <= 1:
            days_ahead += 7
        target_thursday = today + timedelta(days=days_ahead)

        # Block 14:00 to 15:00
        block_start = datetime.combine(target_thursday, time(14, 0), tzinfo=dt_timezone.utc)
        block_end = datetime.combine(target_thursday, time(15, 0), tzinfo=dt_timezone.utc)

        AvailabilityException.objects.create(
            mentor=self.mentor,
            start_at=block_start,
            end_at=block_end,
            type=ExceptionType.BLOCK,
            reason='Dentist Appointment'
        )

        slots = generate_available_slots(
            mentor_id=self.mentor.id,
            start_date=target_thursday,
            end_date=target_thursday,
            target_tz_str='UTC',
            duration_minutes=60
        )

        # Only the 15:00-16:00 slot remains
        self.assertEqual(len(slots), 1)
        self.assertEqual(slots[0]['time'], '15:00')

