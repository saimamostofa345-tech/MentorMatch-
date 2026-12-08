🎓 MentorMatch — Technical Mentorship & Mock Interview Platform

📌 Overview

**MentorMatch** is a web-based mentorship platform designed to connect students and aspiring professionals with experienced mentors for one-to-one technical guidance, career support, and mock interview preparation.

The platform provides a structured environment where students can discover mentors, explore expertise, compare session options, book appointments, and receive valuable feedback.

Mentors can manage their profiles, availability, session types, booking requests, and student interactions through a dedicated dashboard.

MentorMatch aims to make professional mentorship more accessible, organised, and effective.

🎯 Problem Statement

Finding experienced and trustworthy mentors can be challenging for students and early-career professionals. Existing mentorship processes are often scattered across different platforms, making it difficult to discover suitable mentors, compare services, schedule sessions, and receive structured feedback.

Mentors also need a centralised solution to manage their profiles, availability, booking requests, and student progress.

💡 Proposed Solution

MentorMatch brings the entire mentorship journey into one platform.

It allows students to:
- 🔍 Discover mentors based on skills, expertise, and interests.
- 👤 Explore detailed mentor profiles and experience.
- 📅 Check availability and book mentorship sessions.
- 💻 Attend technical mentorship and mock interview sessions.
- ⭐ Share feedback and ratings after sessions.

It allows mentors to:
- 📝 Create and manage professional profiles.
- ⏰ Set availability and session schedules.
- 💰 Configure session types, durations, and pricing.
- 📩 Manage incoming booking requests.
- 📊 Review student feedback and track sessions.

👥 User Roles

| Role | Responsibilities |
|---|---|
| 🎓 Student / Mentee | Discover mentors, book sessions, attend meetings, and submit feedback |
| 🧑‍🏫 Mentor | Manage profiles, availability, bookings, and mentorship sessions |
| 🛡️ Admin | Manage users, verify mentors, oversee bookings, and review reports |

✨ Key Features

🔐 Authentication & Onboarding
- Role-based registration for mentors and students.
- Shared login experience.
- JWT-based authentication.
- Email verification.
- Forgot and reset password functionality.
- Protected routes and role-based access control.

🔎 Mentor Discovery
- Browse available mentors.
- Search by name, skill, or expertise.
- Filter by category and experience.
- View mentor profiles and professional backgrounds.
- Save favorite mentors.

📅 Booking Management
- Calendar-based availability selection.
- Session type and duration selection.
- Booking summary and confirmation.
- Booking cancellation and rescheduling.
- Double-booking prevention.
- Online meeting link management.

🎓 Student Dashboard
- Overview of upcoming sessions.
- Manage bookings.
- View saved mentors.
- Access session details.
- Submit reviews and feedback.
- Manage profile and account settings.

🧑‍🏫 Mentor Dashboard
- Overview of mentorship activities.
- Manage profile and expertise.
- Configure session types and pricing.
- Set weekly availability.
- Accept or decline booking requests.
- Manage completed and upcoming sessions.
- Track earnings and payouts.

🎤 Mock Interview System
- Schedule mock interview sessions.
- Conduct interview practice.
- Provide structured feedback.
- Use scorecards to evaluate performance.
- Help students identify areas for improvement.

🛡️ Admin Dashboard
- Manage students and mentors.
- Verify mentor profiles.
- Monitor bookings.
- Review ratings and reports.
- Manage categories and platform settings.

🔔 Notifications
- Booking updates.
- Confirmation notifications.
- Cancellation and rescheduling updates.
- Session reminders.
- Account and profile notifications.

🖥️ Main Application Screens

The MentorMatch design includes the following screen groups:

| Section | Screens |
|---|---|
| 🌐 Public Website | Landing Page, About Us, Contact Us |
| 🔐 Authentication | Login, Role Selection, Student Sign Up, Mentor Sign Up, Email Verification, Password Reset |
| 🔎 Discovery | Mentor Discovery, Mentor Profile, Saved Mentors |
| 🎓 Student Portal | Student Dashboard, My Bookings, Booking Summary, Confirmation, Session Details, Feedback, Notifications, Settings |
| 🧑‍🏫 Mentor Portal | Mentor Dashboard, Profile Management, Pricing, Availability, Booking Requests, Sessions, Scorecard, Earnings |
| 🛡️ Admin Portal | Admin Dashboard, User Management, Mentor Verification, Booking Management, Reviews, Reports, Settings |
| 📱 Responsive Design | Desktop and selected mobile layouts |

**Total:** 48 low-fidelity wireframe screens across three Figma pages.

🔄 Main User Flows

1. 🎓 Student Registration Flow

```text
Landing Page
     ↓
Join as Student
     ↓
Student Sign Up
     ↓
Email Verification
     ↓
Student Dashboard
```

2. 🧑‍🏫 Mentor Registration Flow

```text
Landing Page
     ↓
Join as Mentor
     ↓
Mentor Sign Up
     ↓
Email Verification
     ↓
Admin Verification
     ↓
Mentor Dashboard
```

3. 📅 Student Booking Flow

```text
Student Dashboard
     ↓
Browse Mentors
     ↓
Select Mentor
     ↓
View Mentor Profile
     ↓
Choose Session Type
     ↓
Select Date & Time
     ↓
Booking Summary
     ↓
Confirm Booking
     ↓
Booking Confirmation
```

4. 🎤 Mentorship Session & Feedback Flow

```text
Upcoming Booking
     ↓
Session Details
     ↓
Join Meeting
     ↓
Attend Session
     ↓
Mentor Feedback / Scorecard
     ↓
Student Review & Rating
```

5. 🧑‍🏫 Mentor Booking Management Flow

```text
Mentor Dashboard
     ↓
Booking Requests
     ↓
Review Request
     ↓
Accept / Decline
     ↓
Conduct Session
     ↓
Complete Session
```

🧭 Design Process

The project follows a user-centred product design approach:

1. 🔍 **Problem Discovery** — Identify challenges in finding and managing mentorship.
2. 👥 **User Research & Personas** — Understand student, mentor, and admin needs.
3. 🗂️ **Information Architecture** — Organize features and navigation.
4. 🔄 **User Flows** — Map important user journeys.
5. 📝 **Wireframing** — Create low-fidelity layouts for essential screens.
6. 🎨 **UI Design** — Develop the visual design system and high-fidelity screens.
7. 🧪 **Prototyping & Testing** — Connect interactions and evaluate usability.

🎨 Design & UX Principles

- **Clarity:** Keep navigation and booking steps easy to understand.
- **Trust:** Provide clear mentor profiles and verification.
- **Consistency:** Use reusable components and consistent interface patterns.
- **Accessibility:** Design readable, usable interfaces.
- **Efficiency:** Reduce friction throughout the booking process.
- **Responsiveness:** Support desktop and mobile experiences.

🛠️ Technology Stack

Frontend
- ⚛️ React.js
- ⚡ Vite
- 🟨 JavaScript
- 🎨 Tailwind CSS
- 🧭 React Router
- 🔗 Axios
- 📦 TanStack Query

Backend
- 🐍 Python
- 🌐 Django
- 🔌 Django REST Framework
- 🗄️ PostgreSQL
- 🔑 JWT Authentication

Optional Services
- ⚙️ Celery
- 🔴 Redis
- 📧 Email Notifications
- 📹 Online Meeting Integration

Design Tools
- 🎨 Figma
- 🧩 Figma Components
- 📐 Auto Layout
- 🔄 Interactive Prototyping

🏗️ Authentication & System Architecture

MentorMatch uses a role-based authentication architecture.

- A custom Django User Model stores shared account information and the user's role.
- Separate `MentorProfile` and `StudentProfile` models store role-specific information.
- A common login API authenticates both user types.
- JWT tokens manage authenticated sessions.
- Backend permissions protect role-specific resources.
- Frontend protected routes redirect users to their appropriate dashboards.
- Server-side validation prevents conflicting bookings and double reservations.

**Role-based redirects:**

```text
Successful Login
      |
      ├── Mentor  → /mentor/dashboard
      |
      └── Student → /student/dashboard
```
🔮 Future Improvements

- 💳 Secure online payment integration.
- 📹 Built-in video meeting integration.
- 🤖 AI-powered mentor recommendations.
- 📈 Student learning progress tracking.
- 📱 Complete mobile-responsive experience.
- 📧 Automated email reminders.
- 🏆 Mentor performance analytics.

📸 Design Preview

**Figma Design:https://www.figma.com/design/QrmTrm18q31HkPAUuBmLEP

The design file includes the project case study, user flows, and 48 low-fidelity wireframes.

👩‍💻 Project Author

**Saima Mostofa Moni**
