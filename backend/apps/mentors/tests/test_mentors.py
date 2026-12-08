from django.test import TestCase
from django.urls import reverse
from rest_framework.test import APIClient
from rest_framework import status
from apps.core.models import User
from apps.mentors.models import MentorProfile, Skill, MentorSkill, SessionType, VerificationStatus

class MentorMarketplaceTests(TestCase):
    def setUp(self):
        self.client = APIClient()

        # Mentor 1 (Verified)
        self.user1 = User.objects.create_user(
            email='alice@tech.io',
            password='Password123!',
            first_name='Alice',
            last_name='Pythonista',
            role='MENTOR'
        )
        self.mentor1 = MentorProfile.objects.create(
            user=self.user1,
            headline='Senior Backend Engineer at Stripe',
            years_experience=6,
            verification_status=VerificationStatus.VERIFIED
        )

        self.skill_python = Skill.objects.create(name='Python', slug='python')
        self.skill_django = Skill.objects.create(name='Django', slug='django')
        MentorSkill.objects.create(mentor=self.mentor1, skill=self.skill_python, proficiency_level='EXPERT')
        MentorSkill.objects.create(mentor=self.mentor1, skill=self.skill_django, proficiency_level='ADVANCED')

        self.session1 = SessionType.objects.create(
            mentor=self.mentor1,
            name='Mock Backend System Design',
            duration_minutes=60,
            price_amount=75.00
        )

        # Mentor 2 (Pending Verification)
        self.user2 = User.objects.create_user(
            email='bob@tech.io',
            password='Password123!',
            first_name='Bob',
            last_name='Unverified',
            role='MENTOR'
        )
        self.mentor2 = MentorProfile.objects.create(
            user=self.user2,
            headline='Junior Dev',
            years_experience=1,
            verification_status=VerificationStatus.PENDING
        )

    def test_public_mentor_list_only_shows_verified(self):
        response = self.client.get(reverse('mentor-list'))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        # Handle paginated or direct list response
        results = response.data.get('results', response.data)
        self.assertEqual(len(results), 1)
        self.assertEqual(results[0]['user']['first_name'], 'Alice')

    def test_filter_by_skill_slug(self):
        response = self.client.get(f"{reverse('mentor-list')}?skills=django")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        results = response.data.get('results', response.data)
        self.assertEqual(len(results), 1)

        response_none = self.client.get(f"{reverse('mentor-list')}?skills=rust")
        results_none = response_none.data.get('results', response_none.data)
        self.assertEqual(len(results_none), 0)

    def test_mentor_detail_endpoint(self):
        response = self.client.get(reverse('mentor-detail', kwargs={'id': self.mentor1.id}))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['headline'], 'Senior Backend Engineer at Stripe')
        self.assertEqual(len(response.data['skills']), 2)
        self.assertEqual(len(response.data['session_types']), 1)

    def test_mentor_updates_own_profile(self):
        self.client.force_authenticate(user=self.user1)
        response = self.client.patch(reverse('mentor-me-profile'), {
            'headline': 'Staff Engineer at Stripe'
        })
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.mentor1.refresh_from_db()
        self.assertEqual(self.mentor1.headline, 'Staff Engineer at Stripe')

