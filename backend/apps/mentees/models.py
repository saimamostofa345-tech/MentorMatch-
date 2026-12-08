import uuid
from django.db import models
from django.conf import settings

class ExperienceLevel(models.TextChoices):
    BEGINNER = 'BEGINNER', 'Beginner (0-1 yrs)'
    INTERMEDIATE = 'INTERMEDIATE', 'Intermediate (1-3 yrs)'
    ADVANCED = 'ADVANCED', 'Advanced (3+ yrs)'

class MenteeProfile(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='mentee_profile'
    )
    experience_level = models.CharField(
        max_length=50,
        choices=ExperienceLevel.choices,
        default=ExperienceLevel.BEGINNER
    )
    career_goals = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Mentee: {self.user.email}"

