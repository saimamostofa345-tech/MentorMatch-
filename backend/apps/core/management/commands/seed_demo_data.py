from django.core.management.base import BaseCommand
from django.utils import timezone
from datetime import timedelta, time
from apps.core.models import User, UserRole
from apps.mentors.models import MentorProfile, Skill, MentorSkill, SessionType, VerificationStatus, ProficiencyLevel
from apps.mentees.models import MenteeProfile
from apps.availability.models import AvailabilityRule
from apps.bookings.models import Booking, BookingStatus
from apps.scorecards.models import Scorecard
from apps.notifications.models import Notification, NotificationType

class Command(BaseCommand):
    help = 'Seeds initial demonstration data: verified mentors, session types, skills, and test users.'

    def handle(self, *args, **options):
        self.stdout.write("Seeding MentorMatch database with demo data...")

        # 1. Admin
        admin, _ = User.objects.get_or_create(
            email='admin@mentormatch.com',
            defaults={
                'first_name': 'Platform',
                'last_name': 'Admin',
                'role': UserRole.ADMIN,
                'is_staff': True,
                'is_superuser': True,
                'timezone': 'UTC'
            }
        )
        admin.set_password('AdminPass123!')
        admin.save()
        self.stdout.write("  ✓ Created Admin: admin@mentormatch.com (AdminPass123!)")

        # 2. Demo Mentee
        mentee_user, _ = User.objects.get_or_create(
            email='mentee@mentormatch.com',
            defaults={
                'first_name': 'Saima',
                'last_name': 'Mostofa',
                'role': UserRole.MENTEE,
                'timezone': 'UTC'
            }
        )
        mentee_user.set_password('MenteePass123!')
        mentee_user.save()
        mentee_prof, _ = MenteeProfile.objects.get_or_create(
            user=mentee_user,
            defaults={
                'experience_level': 'INTERMEDIATE',
                'career_goals': 'Junior Full Stack Engineer, Backend Developer',
            }
        )
        self.stdout.write("  ✓ Created Mentee: mentee@mentormatch.com (MenteePass123!)")

        # 3. Skills
        skill_names = [
            'Python', 'Django', 'React', 'TypeScript', 'PostgreSQL',
            'System Design', 'Algorithms', 'Docker', 'Kubernetes', 'AWS'
        ]
        skills_map = {}
        for name in skill_names:
            s, _ = Skill.objects.get_or_create(name=name)
            skills_map[name] = s

        # 4. Mentors
        mentors_data = [
            {
                'email': 'david@mentormatch.com',
                'first_name': 'David',
                'last_name': 'Chen',
                'headline': 'Staff Software Engineer @ FinTech',
                'years': 9,
                'bio': 'Staff backend architect with 9+ years experience building mission-critical distributed payment pipelines and high-throughput systems. Mentored 80+ candidates.',
                'skills': [('Python', ProficiencyLevel.EXPERT), ('Django', ProficiencyLevel.EXPERT), ('PostgreSQL', ProficiencyLevel.EXPERT), ('System Design', ProficiencyLevel.ADVANCED)],
                'sessions': [
                    ('45-Min Python & Data Structures Mock', 'Intensive live coding problem solving with real-time complexity analysis.', 45, '40.00'),
                    ('60-Min Distributed Architecture Mock', 'Whiteboard session designing scalable, fault-tolerant backend architectures.', 60, '65.00')
                ],
                'rules': [(0, time(17, 0), time(21, 0)), (2, time(17, 0), time(21, 0)), (4, time(17, 0), time(21, 0))]
            },
            {
                'email': 'elena@mentormatch.com',
                'first_name': 'Elena',
                'last_name': 'Rostova',
                'headline': 'Senior Full Stack Engineer',
                'years': 7,
                'bio': 'Passionate frontend and full-stack engineer. Focused on UI performance, React architectures, state patterns, and clean algorithm explanations.',
                'skills': [('React', ProficiencyLevel.EXPERT), ('TypeScript', ProficiencyLevel.EXPERT), ('Algorithms', ProficiencyLevel.INTERMEDIATE), ('Docker', ProficiencyLevel.ADVANCED)],
                'sessions': [
                    ('45-Min React & UI System Mock', 'Live frontend challenge focusing on components, lifecycle, and performance.', 45, '50.00'),
                    ('60-Min Full Stack Web App Interview', 'Full-stack evaluation covering API consumption, state, and edge case handling.', 60, '70.00')
                ],
                'rules': [(1, time(14, 0), time(19, 0)), (3, time(14, 0), time(19, 0))]
            },
            {
                'email': 'marcus@mentormatch.com',
                'first_name': 'Marcus',
                'last_name': 'Vance',
                'headline': 'Principal Infrastructure Architect',
                'years': 12,
                'bio': 'Conducted 200+ technical interviews at top cloud providers. Expert in systems design, resilience, fault domains, and technical leadership.',
                'skills': [('System Design', ProficiencyLevel.EXPERT), ('Kubernetes', ProficiencyLevel.EXPERT), ('AWS', ProficiencyLevel.EXPERT)],
                'sessions': [
                    ('60-Min Scalability & Distributed Systems', 'Deep-dive into CAP theorem, caching strategies, and database sharding.', 60, '80.00')
                ],
                'rules': [(5, time(12, 0), time(18, 0)), (6, time(12, 0), time(18, 0))]
            }
        ]

        for m_data in mentors_data:
            user, _ = User.objects.get_or_create(
                email=m_data['email'],
                defaults={
                    'first_name': m_data['first_name'],
                    'last_name': m_data['last_name'],
                    'role': UserRole.MENTOR,
                    'timezone': 'UTC'
                }
            )
            user.set_password('MentorPass123!')
            user.save()

            m_prof, _ = MentorProfile.objects.get_or_create(
                user=user,
                defaults={
                    'headline': m_data['headline'],
                    'years_experience': m_data['years'],
                    'bio': m_data['bio'],
                    'verification_status': VerificationStatus.VERIFIED
                }
            )

            # Assign skills
            for s_name, prof_lvl in m_data['skills']:
                if s_name in skills_map:
                    MentorSkill.objects.get_or_create(
                        mentor=m_prof,
                        skill=skills_map[s_name],
                        defaults={'proficiency_level': prof_lvl}
                    )

            # Assign session types
            for name, desc, duration, price in m_data['sessions']:
                SessionType.objects.get_or_create(
                    mentor=m_prof,
                    name=name,
                    defaults={
                        'description': desc,
                        'duration_minutes': duration,
                        'price_amount': price,
                        'currency': 'USD'
                    }
                )

            # Assign availability rules
            for weekday, s_time, e_time in m_data['rules']:
                AvailabilityRule.objects.get_or_create(
                    mentor=m_prof,
                    weekday=weekday,
                    start_time=s_time,
                    end_time=e_time,
                    defaults={'timezone': 'UTC'}
                )

            self.stdout.write(f"  ✓ Created Verified Mentor: {m_data['email']} (MentorPass123!)")

        # Pending mentor for Admin Verification Queue testing
        pending_user, _ = User.objects.get_or_create(
            email='alex@mentormatch.com',
            defaults={
                'first_name': 'Alex',
                'last_name': 'Rivera',
                'role': UserRole.MENTOR,
                'timezone': 'America/New_York'
            }
        )
        pending_user.set_password('MentorPass123!')
        pending_user.save()
        MentorProfile.objects.get_or_create(
            user=pending_user,
            defaults={
                'headline': 'Senior Backend Engineer @ CloudScale',
                'years_experience': 6,
                'bio': 'Specializing in Go, microservices, and PostgreSQL performance tuning.',
                'verification_status': VerificationStatus.PENDING
            }
        )
        self.stdout.write("  ✓ Created Pending Mentor (Admin Queue): alex@mentormatch.com (MentorPass123!)")

        # 5. Create a sample upcoming booking & a completed booking with scorecard
        david_prof = MentorProfile.objects.get(user__email='david@mentormatch.com')
        d_session = david_prof.session_types.first()

        now = timezone.now()
        upcoming_start = now + timedelta(days=2, hours=3)
        upcoming_end = upcoming_start + timedelta(minutes=d_session.duration_minutes)

        Booking.objects.get_or_create(
            idempotency_key='demo-upcoming-booking-1',
            defaults={
                'mentor': david_prof,
                'mentee': mentee_prof,
                'session_type': d_session,
                'start_at': upcoming_start,
                'end_at': upcoming_end,
                'status': BookingStatus.CONFIRMED,
                'meeting_url': 'https://meet.jit.si/MentorMatch-Demo-Session-1'
            }
        )

        # Completed booking with scorecard
        past_start = now - timedelta(days=3)
        past_end = past_start + timedelta(minutes=d_session.duration_minutes)

        completed_booking, _ = Booking.objects.get_or_create(
            idempotency_key='demo-completed-booking-1',
            defaults={
                'mentor': david_prof,
                'mentee': mentee_prof,
                'session_type': d_session,
                'start_at': past_start,
                'end_at': past_end,
                'status': BookingStatus.COMPLETED,
                'meeting_url': 'https://meet.jit.si/MentorMatch-Demo-Completed-1'
            }
        )

        Scorecard.objects.get_or_create(
            booking=completed_booking,
            defaults={
                'technical_score': 5,
                'problem_solving_score': 4,
                'communication_score': 4,
                'code_quality_score': 5,
                'strengths': 'Exceptional understanding of graph traversal and dynamic programming memoization. Clean variable naming and modular code structure.',
                'improvement_areas': 'Practice explaining the time-space tradeoff before jumping directly into the implementation.',
                'written_feedback': 'Great performance! Highly recommended to practice LeetCode 207 (Course Schedule) and system design trade-offs around write-heavy databases.'
            }
        )

        Notification.objects.get_or_create(
            user=mentee_user,
            booking=completed_booking,
            type=NotificationType.SCORECARD_SUBMITTED,
            defaults={
                'title': 'Interview Scorecard Available',
                'message': f"David Chen submitted your evaluation scorecard for '{d_session.name}'."
            }
        )

        self.stdout.write("  ✓ Created Sample Bookings & Official Scorecard Rubric")
        self.stdout.write(self.style.SUCCESS("All demonstration data successfully seeded!"))
