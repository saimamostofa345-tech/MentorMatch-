import uuid
from django.db import models
from apps.mentors.models import MentorProfile

class Weekday(models.IntegerChoices):
    MONDAY = 0, 'Monday'
    TUESDAY = 1, 'Tuesday'
    WEDNESDAY = 2, 'Wednesday'
    THURSDAY = 3, 'Thursday'
    FRIDAY = 4, 'Friday'
    SATURDAY = 5, 'Saturday'
    SUNDAY = 6, 'Sunday'

class ExceptionType(models.TextChoices):
    BLOCK = 'BLOCK', 'Block Unavailable Hours'
    EXTRA_AVAILABILITY = 'EXTRA_AVAILABILITY', 'Extra Available Hours'

class AvailabilityRule(models.Model):
    """
    Weekly recurring availability rules defined in the mentor's local timezone.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    mentor = models.ForeignKey(
        MentorProfile,
        on_delete=models.CASCADE,
        related_name='availability_rules'
    )
    weekday = models.SmallIntegerField(choices=Weekday.choices)
    start_time = models.TimeField()
    end_time = models.TimeField()
    timezone = models.CharField(
        max_length=64,
        default='UTC',
        help_text='IANA timezone name, e.g. America/New_York'
    )
    effective_from = models.DateField(null=True, blank=True)
    effective_until = models.DateField(null=True, blank=True)
    is_active = models.BooleanField(default=True, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['weekday', 'start_time']
        constraints = [
            models.CheckConstraint(
                check=models.Q(end_time__gt=models.F('start_time')),
                name='rule_end_time_after_start_time'
            ),
            models.CheckConstraint(
                check=models.Q(weekday__gte=0, weekday__lte=6),
                name='rule_valid_weekday_range'
            )
        ]

    def __str__(self):
        return f"{self.mentor.user.full_name}: {self.get_weekday_display()} {self.start_time}-{self.end_time} ({self.timezone})"

class AvailabilityException(models.Model):
    """
    Date-specific exception (Block or Extra Availability) stored as UTC timestamps.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    mentor = models.ForeignKey(
        MentorProfile,
        on_delete=models.CASCADE,
        related_name='availability_exceptions'
    )
    start_at = models.DateTimeField(db_index=True)
    end_at = models.DateTimeField(db_index=True)
    type = models.CharField(
        max_length=20,
        choices=ExceptionType.choices,
        default=ExceptionType.BLOCK
    )
    reason = models.CharField(max_length=255, blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['start_at']
        constraints = [
            models.CheckConstraint(
                check=models.Q(end_at__gt=models.F('start_at')),
                name='exception_end_after_start'
            )
        ]

    def __str__(self):
        return f"{self.mentor.user.full_name}: {self.type} ({self.start_at} to {self.end_at})"

