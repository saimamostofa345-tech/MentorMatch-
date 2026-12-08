from django.test import TestCase
from django.urls import reverse
from rest_framework.test import APIClient
from rest_framework import status
from apps.core.models import User, UserRole

class AuthenticationTests(TestCase):
    def setUp(self):
        self.client = APIClient()

    def test_mentee_registration(self):
        payload = {
            'email': 'mentee@example.com',
            'password': 'SecurePassword123!',
            'first_name': 'Saima',
            'last_name': 'Mostofa',
            'role': 'MENTEE',
            'timezone': 'Asia/Dhaka'
        }
        response = self.client.post(reverse('auth-register'), payload)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertIn('access', response.data)
        self.assertIn('refresh', response.data)
        self.assertEqual(response.data['user']['email'], 'mentee@example.com')

        user = User.objects.get(email='mentee@example.com')
        self.assertEqual(user.role, UserRole.MENTEE)
        self.assertTrue(hasattr(user, 'mentee_profile'))

    def test_mentor_registration(self):
        payload = {
            'email': 'mentor@example.com',
            'password': 'SecurePassword123!',
            'first_name': 'David',
            'last_name': 'Engineer',
            'role': 'MENTOR',
            'timezone': 'America/New_York'
        }
        response = self.client.post(reverse('auth-register'), payload)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        user = User.objects.get(email='mentor@example.com')
        self.assertEqual(user.role, UserRole.MENTOR)
        self.assertTrue(hasattr(user, 'mentor_profile'))
        self.assertEqual(user.mentor_profile.verification_status, 'PENDING')

    def test_duplicate_email_rejected(self):
        User.objects.create_user(email='existing@example.com', password='Password123!')
        payload = {
            'email': 'existing@example.com',
            'password': 'Password123!',
            'role': 'MENTEE',
            'timezone': 'UTC'
        }
        response = self.client.post(reverse('auth-register'), payload)
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_login_successful(self):
        user = User.objects.create_user(email='test@example.com', password='Password123!', role='MENTEE')
        response = self.client.post(reverse('auth-login'), {
            'email': 'test@example.com',
            'password': 'Password123!'
        })
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('access', response.data)

    def test_invalid_login_rejected(self):
        response = self.client.post(reverse('auth-login'), {
            'email': 'nobody@example.com',
            'password': 'WrongPassword'
        })
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_current_user_me_endpoint(self):
        user = User.objects.create_user(email='me@example.com', password='Password123!', role='MENTEE')
        self.client.force_authenticate(user=user)
        response = self.client.get(reverse('auth-me'))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['email'], 'me@example.com')

