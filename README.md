# 🎓 MentorMatch

### Find your mentor. Build your next skill. Move your career forward.

MentorMatch is a role-based mentorship and mock interview booking platform designed to connect students with experienced professionals. It helps learners discover relevant mentors, compare expertise and session options, schedule one-to-one sessions, and receive structured feedback to support their professional growth.

Mentors can manage their profiles, expertise, pricing, availability, booking requests, and student feedback. Administrators can oversee platform activity, verify mentors, and manage users and bookings.

---

## 📌 Table of Contents

-Overview
-Problem Statement
-Proposed Solution
-Project Goals
-Target Users
-Core Features
-User Flows
-Screen Inventory
-Design System
-Booking Experience
-Technical Architecture
-Authentication and Roles
-Data Model
-Accessibility and UX Principles
-Project Structure
-Development Roadmap
-Figma Design File
-Project Status
-Author
---

## 📖 Overview

MentorMatch is a digital mentorship platform focused on making professional guidance more accessible, organized, and measurable.

The product supports three primary roles:

| Role | Description |
|---|---|
| Student / Mentee | Discovers mentors, books sessions, attends meetings, and tracks learning progress. |
| Mentor | Creates a professional profile, publishes availability, manages sessions, and provides feedback. |
| Administrator | Verifies mentors, manages users and bookings, handles disputes, and monitors platform activity. |

The experience is designed around the complete mentorship journey, from account creation to booking, attending sessions, and reviewing progress.

### Product Vision

Make meaningful professional mentorship easier to discover, schedule, and manage through one connected platform.

---

## ❗ Problem Statement

Finding a trustworthy mentor with relevant professional experience can be difficult for students and early-career professionals.

The process of discovering mentors, comparing expertise, understanding session pricing, coordinating schedules, and receiving useful feedback is often fragmented across different platforms.

Mentors also need a centralised way to manage their professional profiles, session availability, booking requests, and student progress.

These challenges can create unnecessary friction, reduce trust, and make consistent mentorship difficult.

## 💡 Proposed Solution

MentorMatch brings the mentorship journey into one organised platform.

Students can discover verified professionals, compare mentor profiles, choose between technical mentorship and mock interview sessions, and book available time slots through a calendar-based experience.

Mentors receive dedicated tools to manage their profiles, expertise, session pricing, availability, bookings, and feedback.

Administrators can review mentor applications, manage platform users, monitor bookings, and handle reports.

The platform also considers important booking edge cases, including timezone conversion, temporary slot holds, booking conflicts, and rescheduling.

---

## 🎯 Project Goals

- Simplify mentor discovery through search and filtering.
- Build trust through mentor verification and transparent profiles.
- Make session duration, pricing, and availability easy to understand.
- Create a clear and reliable booking journey.
- Support technical mentorship and mock interviews.
- Give mentors control over schedules and booking requests.
- Provide structured feedback and progress tracking.
- Give administrators tools to manage the platform.
- Maintain a consistent experience across desktop, tablet, and mobile.

---

## 👥 Target Users

### 1. Students / Mentees

People who want professional guidance, technical support, career advice, or realistic interview practice.

**User needs:**
- Find mentors based on skills and experience.
- Compare ratings, pricing, and session options.
- Book sessions at convenient times.
- Manage upcoming and previous bookings.
- Join online sessions.
- Receive feedback and track improvement.

### 2. Mentors

Experienced professionals who want to share knowledge and provide structured mentorship.

**User needs:**
- Create and manage a professional profile.
- Define expertise and session types.
- Set session pricing and duration.
- Manage weekly availability and unavailable dates.
- Accept or decline booking requests.
- Conduct sessions and provide feedback.
- Review earnings and session history.

### 3. Administrators

Platform managers responsible for maintaining quality and operational oversight.

**User needs:**
- Review mentor applications.
- Verify professional information.
- Manage student and mentor accounts.
- Monitor bookings and cancellations.
- Handle disputes and reports.
- Review analytics and platform revenue.
- Configure categories and platform settings.

---

## 🚀 Core Features

### Student Features

- Student registration and login.
- Email verification and password recovery.
- Student onboarding and learning goals.
- Mentor discovery and search.
- Filters for expertise, price, and rating.
- Detailed mentor profiles.
- Session type selection.
- Calendar-based booking.
- Timezone selection and conversion.
- Booking review and confirmation.
- Upcoming and past bookings.
- Session details and meeting access.
- Booking rescheduling and cancellation.
- Saved mentors.
- Notifications.
- Mock interview scorecards.
- Learning progress and feedback history.

### Mentor Features

- Mentor application and onboarding.
- Professional profile management.
- Expertise and skills management.
- Professional experience and credentials.
- Session types, duration, and pricing.
- Weekly availability management.
- Date-specific unavailable slots.
- Booking request management.
- Upcoming sessions and session history.
- Student profile preview.
- Online meeting access.
- Interview scorecard submission.
- Student feedback history.
- Earnings dashboard.
- Account settings.

### Admin Features

- Platform overview dashboard.
- Mentor verification queue.
- Mentor application review.
- Student management.
- Mentor management.
- Booking management.
- Disputes and cancellations.
- Reports and analytics.
- Revenue analytics.
- Categories management.
- Platform settings.
- Verification decision states.

---

## 🔄 User Flows

The Figma file documents the main journeys, decision points, and recovery paths.

### 1. Student Registration

```mermaid
flowchart TD
    A[Open MentorMatch] --> B[Sign Up]
    B --> C[Verify Email]
    C --> D{Email Verified?}
    D -- No --> E[Resend Verification]
    E --> C
    D -- Yes --> F[Choose Student Role]
    F --> G[Set Skills and Goals]
    G --> H[Student Dashboard]
```

### 2. Mentor Discovery

```mermaid
flowchart TD
    A[Find a Mentor] --> B[Search Skills or Name]
    B --> C[Apply Filters]
    C --> D{Matches Found?}
    D -- No --> E[Clear or Adjust Filters]
    E --> B
    D -- Yes --> F[Review Mentor Results]
    F --> G[Open Mentor Profile]
```

### 3. Booking a Session

```mermaid
flowchart TD
    A[Open Mentor Profile] --> B[Choose Session Type]
    B --> C[Select Date and Time]
    C --> D[Review Timezone]
    D --> E[Review Booking]
    E --> F{Slot and Payment Valid?}
    F -- Yes --> G[Confirm Booking]
    G --> H[Receive Confirmation]
    H --> I[Access Meeting Details]
    F -- No --> J[Show Error and Refresh Availability]
    J --> C
```

### 4. Mentor Booking Workflow

```mermaid
flowchart TD
    A[Mentor Dashboard] --> B[Receive Booking Request]
    B --> C[Review Student and Session]
    C --> D{Accept Request?}
    D -- Yes --> E[Confirm Session]
    D -- No --> F[Decline Request]
    E --> G[Conduct Session]
    G --> H[Complete Session]
    H --> I[Submit Feedback or Scorecard]
```

### 5. Mentor Verification

```mermaid
flowchart TD
    A[Mentor Submits Application] --> B[Admin Review]
    B --> C{Evidence Sufficient?}
    C -- No --> D[Request Changes with Reason]
    D --> A
    C -- Yes --> E[Verify Mentor]
    E --> F[Publish Searchable Profile]
```

### 6. Session and Learning Progress

```mermaid
flowchart TD
    A[Upcoming Booking] --> B[Open Session Details]
    B --> C[Join Meeting]
    C --> D[Attend Session]
    D --> E[Session Completed]
    E --> F[Mentor Submits Scorecard]
    F --> G[Student Receives Feedback]
    G --> H[Review Learning Progress]
```

---

## 🖥️ Screen Inventory

The Figma file contains **80 primary experience layouts** across desktop, tablet, and mobile, plus supporting prototype overlays and interaction states.

| Design area | Screen count |
|---|---:|
| Student experience | 31 |
| Mentor experience | 17 |
| Admin dashboard | 12 |
| Responsive layouts | 20 |
| **Total primary layouts** | **80** |

### Student Experience — 31 Screens

Includes:
- Sign up and login.
- Forgot password and email verification.
- Role selection and student onboarding.
- Skills and learning goals.
- Student dashboard.
- Mentor discovery and filtered results.
- Mentor profile.
- Session type selection.
- Date and time selection.
- Temporary slot hold.
- Timezone selection.
- Booking review and payment.
- Booking confirmation and conflict states.
- Upcoming bookings and past sessions.
- Booking details and meeting room.
- Link copied state.
- Reschedule and cancellation.
- Booking cancelled state.
- Interview scorecard.
- Scorecard comparison.
- Learning progress.
- Empty, loading, and error states.

### Mentor Experience — 17 Screens

Includes:
- Mentor onboarding.
- Profile setup.
- Expertise and skills.
- Experience and pricing.
- Mentor dashboard.
- Weekly availability calendar.
- Date-specific unavailable slots.
- Booking requests.
- Upcoming sessions.
- Student profile preview.
- Session details.
- Mentor meeting room.
- Interview scorecard submission.
- Student feedback history.
- Earnings dashboard.
- Session history.
- Published scorecard.

### Admin Dashboard — 12 Screens

Includes:
- Admin overview.
- Mentor verification queue.
- Mentor application review.
- Student management.
- Mentor management.
- Booking management.
- Disputes and cancellations.
- Reports and analytics.
- Platform settings.
- Revenue analytics.
- Categories management.
- Verification decision states.

### Responsive Layouts — 20 Screens

**Mobile layouts:** 15 screens covering student, mentor, and admin experiences.

**Tablet layouts:** 5 screens covering dashboards, mentor discovery, and booking workflows.

---

## 🎨 Design System

The Figma file includes a dedicated design-system page and reusable component library.

### Color Palette

| Token | Hex value | Purpose |
|---|---|---|
| Primary | `#4F46E5` | Primary actions and brand color |
| Primary Hover | `#4338CA` | Hover and active states |
| Secondary | `#6366F1` | Secondary emphasis |
| Accent | `#14B8A6` | Positive emphasis and highlights |
| Background | `#F8FAFC` | Main application background |
| Surface | `#FFFFFF` | Cards and panels |
| Border | `#E2E8F0` | Dividers and outlines |
| Heading | `#0F172A` | Primary text |
| Body | `#475569` | Body text |
| Muted | `#94A3B8` | Secondary text |
| Success | `#16A34A` | Success feedback |
| Warning | `#F59E0B` | Warning feedback |
| Error | `#DC2626` | Error feedback |
| Info | `#0EA5E9` | Informational feedback |

### Typography

**Font family:** Inter

| Style | Size / Line height |
|---|---|
| Display | 40 / 48 |
| H1 | 32 / 40 |
| H2 | 24 / 32 |
| H3 | 20 / 28 |
| H4 | 16 / 24 |
| Body Large | 16 / 24 |
| Body | 14 / 24 |
| Caption | 12 / 16 |
| Button | 14 / 20 |

### Spacing and Layout

- 8-point spacing system.
- Spacing scale: 4, 8, 16, 24, 32, 40, 48, 64.
- Corner radius scale: 6, 10, 16, 24, 999.
- Consistent grid and alignment.
- Responsive layouts for desktop, tablet, and mobile.

### Responsive Grid

| Viewport | Grid |
|---|---|
| Desktop | 1440px / 12 columns |
| Tablet | 768px / 8 columns |
| Mobile | 390px / 4 columns |

### Reusable Components

The component library includes reusable patterns such as:

- Buttons and interactive states.
- Text, password, search, and select inputs.
- Checkboxes, radio buttons, and toggles.
- Tabs and status badges.
- Avatars and avatar groups.
- Ratings and mentor cards.
- Booking cards and time slots.
- Calendar and date selection.
- Dialogs and toast notifications.
- Tables and pagination.
- Empty states and skeleton loaders.
- Student, mentor, and admin navigation.
- Scorecards and analytics cards.
- Charts and rating scales.

---

## 📅 Booking Experience

Booking is one of the most important product journeys.

MentorMatch is designed to handle more than just selecting a date and time.

### Booking Rules and Edge Cases

**Timezone handling**
- Detect the user's IANA timezone.
- Allow timezone selection.
- Convert mentor availability into the student's local time.
- Preserve one UTC instant for both participants.
- Display the correct local date when a booking crosses midnight.

**Slot reservation**
- Temporarily hold a selected slot for five minutes.
- Revalidate availability during confirmation.
- Prevent two students from confirming the same slot.
- Release expired holds.
- Refresh available slots after a booking conflict.

**Booking recovery**
- Show clear conflict messages.
- Avoid duplicate charges when a booking fails.
- Allow the student to select another time.
- Provide rescheduling and cancellation paths.
- Preserve confirmed sessions when mentors change availability.

**Session access**
- Show meeting details in the booking.
- Provide copy and join actions.
- Communicate session availability and access status.
- Prevent access to cancelled sessions.

> Payment processing, meeting integrations, and live availability require backend and third-party service implementation. The Figma screens represent the intended product experience, not a live payment or meeting service.

---

## 🧱 Technical Architecture

The following is the **proposed implementation stack** for developing the product. It describes the intended architecture, not a claim that these technologies are already deployed.

### Frontend

| Technology | Purpose |
|---|---|
| React | Component-based user interface |
| Vite | Development and build tooling |
| JavaScript | Application logic |
| Tailwind CSS | Styling and responsive layouts |
| React Router | Client-side navigation |
| Axios | API communication |
| TanStack Query | Server-state management |

### Backend

| Technology | Purpose |
|---|---|
| Python | Backend language |
| Django | Backend framework |
| Django REST Framework | REST API development |
| PostgreSQL | Relational database |
| JWT | Token-based authentication |
| Celery | Background tasks, if required |
| Redis | Task broker and caching, if required |

### High-Level Architecture

```mermaid
flowchart TD
    A[React Frontend] --> B[React Router]
    B --> C[Axios API Client]
    C --> D[Django REST Framework]
    D --> E[Authentication and Permissions]
    D --> F[Business Logic]
    F --> G[(PostgreSQL)]
    F --> H[Booking and Availability]
    F --> I[Notifications]
    I --> J[Celery and Redis - Optional]
```

---

## 🔐 Authentication and Roles

MentorMatch is designed around a shared authentication system with role-based access control.

### Authentication Requirements

- Django Custom User Model.
- A common login endpoint for all roles.
- Role selection during registration.
- Separate student and mentor registration forms.
- JWT access and refresh tokens.
- Secure password hashing.
- Email verification.
- Password reset.
- Protected frontend routes.
- Backend permission checks.
- Mentor verification before public profile visibility.

### Role-Based Redirects

| User role | Dashboard route |
|---|---|
| Student | `/student/dashboard` |
| Mentor | `/mentor/dashboard` |
| Admin | `/admin/dashboard` |

### Suggested API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register/` | Register an account |
| POST | `/api/auth/login/` | Common login |
| POST | `/api/auth/token/refresh/` | Refresh access token |
| POST | `/api/auth/verify-email/` | Verify email |
| POST | `/api/auth/password-reset/` | Request password reset |
| GET | `/api/mentors/` | Browse mentors |
| GET | `/api/mentors/{id}/` | View mentor profile |
| GET | `/api/availability/` | Get available time slots |
| POST | `/api/bookings/` | Create a booking |
| GET | `/api/bookings/` | Retrieve user bookings |
| PATCH | `/api/bookings/{id}/` | Update booking status |
| POST | `/api/scorecards/` | Submit interview scorecard |
| GET | `/api/notifications/` | Retrieve notifications |

These are proposed endpoint conventions and should be aligned with the actual backend implementation.

---

## 🗃️ Proposed Data Model

The following entities provide a starting point for the database design.

| Model | Responsibility |
|---|---|
| User | Shared authentication and role information |
| StudentProfile | Student details, skills, and goals |
| MentorProfile | Professional profile, experience, and verification |
| SessionType | Mentorship or mock interview offerings |
| Availability | Mentor weekly availability |
| UnavailableDate | Specific blocked dates and times |
| Booking | Student, mentor, time, and booking status |
| Payment | Payment and transaction records |
| Review | Student feedback and ratings |
| Scorecard | Structured mock interview evaluation |
| Notification | In-app and email notifications |
| Category | Skills and mentorship categories |

### Important Booking Constraints

- A booking must reference a valid student and mentor.
- A mentor cannot have overlapping confirmed sessions.
- Availability must be checked on the server.
- Temporary holds must expire.
- Booking status changes must be validated.
- Time values should be stored consistently, preferably in UTC.
- Payment operations should be protected against duplicate processing.

---

## ♿ Accessibility and UX Principles

The design aims to support an accessible and predictable experience.

- Minimum 44px interaction targets.
- Visible focus states.
- Clear labels and form validation.
- Consistent status indicators.
- Readable typography and contrast.
- Clear success, warning, and error messages.
- Responsive layouts for different screen sizes.
- Recovery paths for booking and verification errors.
- Consistent navigation across user roles.

---

## 📁 Suggested Implementation Structure

A possible project structure for the future application:

```text
mentormatch/
│
├── frontend/
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── layouts/
│       ├── pages/
│       │   ├── auth/
│       │   ├── student/
│       │   ├── mentor/
│       │   └── admin/
│       ├── routes/
│       ├── services/
│       ├── hooks/
│       ├── context/
│       ├── utils/
│       └── main.jsx
│
├── backend/
│   ├── config/
│   ├── apps/
│   │   ├── accounts/
│   │   ├── students/
│   │   ├── mentors/
│   │   ├── availability/
│   │   ├── bookings/
│   │   ├── payments/
│   │   ├── reviews/
│   │   └── notifications/
│   ├── requirements.txt
│   └── manage.py
│
├── docs/
│   ├── architecture/
│   ├── api/
│   └── screenshots/
│
└── README.md
```

This is a suggested structure for implementation, not a verified listing of the current repository files.

---

## 🛠️ Development Roadmap

### Phase 1 — Product Design
- [x] Define the product concept.
- [x] Document the problem and proposed solution.
- [x] Identify student, mentor, and admin roles.
- [x] Map primary user flows.
- [x] Create design foundations.
- [x] Define reusable UI components.
- [x] Design student experience.
- [x] Design mentor experience.
- [x] Design admin experience.
- [x] Prepare responsive layouts.
- [x] Document prototype interactions and recovery states.

### Phase 2 — Frontend Development
- [ ] Set up React and Vite.
- [ ] Configure Tailwind CSS.
- [ ] Build reusable components.
- [ ] Implement authentication screens.
- [ ] Implement student dashboard.
- [ ] Implement mentor dashboard.
- [ ] Implement admin dashboard.
- [ ] Build mentor discovery and booking UI.
- [ ] Connect API services.

### Phase 3 — Backend Development
- [ ] Configure Django and DRF.
- [ ] Implement the custom user model.
- [ ] Add role-based permissions.
- [ ] Build student and mentor profiles.
- [ ] Implement mentor discovery APIs.
- [ ] Build availability and booking APIs.
- [ ] Implement booking conflict protection.
- [ ] Add notifications and feedback APIs.

### Phase 4 — Testing and Deployment
- [ ] Test authentication and permissions.
- [ ] Test booking and timezone scenarios.
- [ ] Test responsive behaviour.
- [ ] Test API validation and error handling.
- [ ] Configure production environment.
- [ ] Deploy frontend and backend.
- [ ] Add monitoring and documentation.

---

## 🎨 Figma Design File

Explore the complete MentorMatch design project:

**[Open MentorMatch in Figma](https://www.figma.com/design/wKO3VN9fUnzzuoCUiVRz7r/Mentor-Match?node-id=0-1)**

The file is organised into eight pages:

1. Cover
2. Design System
3. User Flows
4. Student Experience
5. Mentor Experience
6. Admin Dashboard
7. Responsive Designs
8. Prototype & Interactions

The Figma project includes the main screen layouts, reusable components, design foundations, user journeys, and documented interaction states.

---

## 📌 Project Status

**Current deliverable:** Product design and Figma prototype documentation.

MentorMatch has a documented design system, role-based screen sets, responsive layouts, user flows, and proposed technical architecture.

The implementation roadmap describes the next stages required to turn the design into a functional application.

---

## 👩‍💻 Author

**Saima Mostofa Moni**  
UI/UX & Product Designer 
