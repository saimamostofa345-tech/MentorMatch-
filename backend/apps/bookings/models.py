import uuid
from django.db import models
from django.db.models import F, Q, Func, Value
from apps.mentors.models import MentorProfile, SessionType
from apps.mentees.models import MenteeProfile

class BookingStatus(models.TextChoices):
    PENDING = 'PENDING', 'Pending Confirmation'
    CONFIRMED = 'CONFIRMED', 'Confirmed'
    CANCELLED = 'CANCELLED', 'Cancelled'
    EXPIRED = 'EXPIRED', 'Expired'
    COMPLETED = 'COMPLETED', 'Completed'
    NO_SHOW = 'NO_SHOW', 'No Show'

class TsRange(Func):
    function = 'tsrange'
    output_field = models.CharField()

class Booking(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    mentor = models.ForeignKey(
        MentorProfile,
        on_delete=models.RESTRICT,
        related_name='hosted_bookings'
    )
    mentee = models.ForeignKey(
        MenteeProfile,
        on_delete=models.RESTRICT,
        related_name='attended_bookings'
    )
    session_type = models.ForeignKey(
        SessionType,
        on_delete=models.RESTRICT,
        related_name='bookings'
    )
    start_at = models.DateTimeField(db_index=True)
    end_at = models.DateTimeField(db_index=True)
    status = models.CharField(
        max_length=20,
        choices=BookingStatus.choices,
        default=BookingStatus.CONFIRMED,
        db_index=True
    )
    meeting_provider = models.CharField(max_length=50, default='JITSI')
    meeting_url = models.CharField(max_length=500, blank=True, default='')
    idempotency_key = models.CharField(max_length=120, unique=True, db_index=True)
    cancellation_reason = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    cancelled_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ['-start_at']
        indexes = [
            models.Index(fields=['mentor', 'status', 'start_at']),
            models.Index(fields=['mentee', 'status', 'start_at']),
        ]
        constraints = [
            models.CheckConstraint(
                check=models.Q(end_at__gt=models.F('start_at')),
                name='booking_end_after_start'
            ),
        ]

    def __str__(self):
        return f"Booking {self.id} | {self.mentor.user.full_name} & {self.mentee.user.full_name} ({self.status})"

