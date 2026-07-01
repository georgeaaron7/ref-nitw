# Product Requirements Document
## NITW Alumni Referral Connect — v1.0 (Prototype)

**Document Version:** 1.0  
**Date:** July 2026  
**Author:** Aaron  
**Status:** Draft

***

## 1. Overview

### 1.1 Product Summary

NITW Alumni Referral Connect is a web application that bridges the gap between current students at NIT Warangal and alumni working in tech companies. Students can discover alumni who are willing to give job referrals, filter them by company, and reach out via their preferred contact method. Alumni can register their availability, keep their profile updated, and pause or remove themselves at any time.

The platform is intentionally minimal — no social feed, no messaging system, no complex dashboards. It is a structured directory with contact gating.

### 1.2 Problem Statement

Students at NITW have no structured way to find and reach out to alumni for referrals. Existing channels (WhatsApp groups, LinkedIn cold outreach) are noisy, unstructured, and often unresponsive. Alumni who are willing to help have no easy way to signal their availability.

### 1.3 Goals for v1.0

- Allow students to log in securely via their college Google account
- Allow alumni to register with their Google account and fill in referral availability details
- Let students filter and discover alumni by company and role type
- Gate contact info behind a rate-limited reveal to prevent spam
- Give alumni a simple profile management page to update their details

### 1.4 Out of Scope (v1.0)

- In-app messaging or chat
- Alumni verification by admin
- Notifications to students
- Mobile apps (native iOS/Android)
- Analytics dashboard
- Referral tracking or status updates

***

## 2. Users

### 2.1 Students

**Who:** Currently enrolled undergraduate or postgraduate students at NIT Warangal.

**Verified by:** Google OAuth restricted to `@student.nitw.ac.in` email domain. Any Google account not matching this domain is blocked at the database level before a user row is created.

**Goal:** Find alumni at target companies who are open to giving referrals, and reach out to them.

### 2.2 Alumni

**Who:** Former students of NIT Warangal now working in the industry.

**Verified by:** Google OAuth with no domain restriction. Alumni self-report their company and details. No admin verification in v1.0 — trust is based on the platform being college-internal and low-stakes.

**Goal:** Make themselves discoverable to students and signal their referral availability.

### 2.3 Admin (You)

A single superadmin role (your own account) with access to a protected `/admin` page to:
- View flagged profiles
- Delete or deactivate profiles reported as incorrect
- No alumni approval queue in v1.0

***

## 3. Authentication & Onboarding

### 3.1 Student Auth

1. User lands on the home/login page and sees a prompt: *"Sign in with your NITW student email (@student.nitw.ac.in)"*
2. Clicks "Sign in with Google" → standard Google OAuth flow
3. Supabase receives the email post-OAuth and runs a `before_sign_up` Postgres trigger:
   - If email ends with `@student.nitw.ac.in` → user row is created, proceed
   - If not → exception raised, user sees a friendly error: *"Please use your NITW student email to sign in."*
4. On successful first login: user is redirected to `/complete-profile` (student)
5. Profile form fields:
   - Full name (required)
   - Branch / Department (required) — dropdown
   - Graduation year (required) — dropdown
   - Current semester (optional)
6. On submit → row inserted into `profiles_students` → redirect to `/dashboard`
7. All subsequent logins skip step 4–6 and go directly to `/dashboard`

### 3.2 Alumni Auth

1. User lands on the home/login page, clicks "I'm an Alumni" → directed to alumni signup
2. Clicks "Sign in with Google" → standard Google OAuth (no domain restriction)
3. On successful first login: user redirected to `/complete-profile` (alumni)
4. Profile form fields:
   - Full name (required)
   - Current company / organisation (required)
   - Role type (required) — dropdown: SWE / Data / PM / Design / Other
   - Designation / title (optional free text)
   - Preferred contact: Email or Phone (required — choose one)
   - Contact value: email address or phone number (required — pre-filled with Google email but editable)
   - LinkedIn profile URL (optional)
   - Can give referral: Yes / No toggle (required, defaults to Yes)
   - NITW graduation year (optional — helps students feel a connection)
5. On submit → row inserted into `profiles_alumni` with `is_active = true` → redirect to `/profile` (alumni settings page)
6. All subsequent logins go directly to `/profile`

***

## 4. Core Features

### 4.1 Student Dashboard (`/dashboard`)

The main page students see after login.

**Search & Filter panel:**
- Filter by company name (text search, case-insensitive)
- Filter by role type (dropdown: SWE / Data / PM / Design / Other / All)
- Filter by "Can give referral" (default: ON — only show alumni willing to refer)

**Alumni card grid (results):**
Each card displays:
- Full name
- Company
- Role type + designation (if filled)
- "Can give referral" badge (green) or "Not currently referring" badge (grey)
- Graduation year (if filled)
- A "View Contact" button (gated — see Section 4.2)

Cards for alumni with `is_active = false` are hidden entirely.

### 4.2 Contact Reveal (Rate-Limited)

When a student clicks "View Contact" on an alumni card:
1. A check runs against the `contact_reveals` table: has this student revealed contacts more than **5 times today**?
   - If yes → show message: *"You've reached your daily limit of 5 contact reveals. Come back tomorrow."*
   - If no → insert a row into `contact_reveals` (student_id, alumni_id, revealed_at) and display the contact info inline on the card
2. Contact info shown: preferred contact method + value (email or phone), plus LinkedIn URL if provided
3. Once revealed in a session, the card stays revealed (no re-counting for the same alumni in the same session)

**Why this exists:** Prevents a single student from bulk-scraping all alumni contact details.

### 4.3 Alumni Profile Settings (`/profile`)

The only page alumni see after login. A simple settings form with all their profile fields editable:
- Update current company (primary use case: job switches)
- Update role type, designation
- Update preferred contact method and contact value
- Update LinkedIn URL
- Toggle "Can give referral" ON/OFF (pausing — profile stays in database but hidden from students)
- Toggle `is_active` OFF = soft delete (profile hidden; data retained for 30 days then purged)
- **Delete profile permanently** button (with confirmation dialog)

Changes save immediately on submit with a success toast.

### 4.4 Flag / Report

On each alumni card, students see a small "Report" link (discreet, below the contact info).

Clicking it opens a simple modal:
- Reason dropdown: Wrong info / Spam / Unresponsive / Other
- Optional short note
- Submit → inserts a row into `reports` table with alumni_id, student_id, reason, note, created_at

Admin sees these in `/admin`. No automated action — admin reviews manually.

### 4.5 Admin Panel (`/admin`)

Protected route — accessible only to a hardcoded superadmin email (yours).

Shows:
- All pending/unreviewed reports, sorted by newest
- Quick action buttons: "Deactivate profile" / "Dismiss report"
- Total alumni count, total student count (basic stats)

***

## 5. Data Model

### `profiles_students`
| Column | Type | Notes |
|---|---|---|
| id | uuid | Primary key |
| user_id | uuid | Foreign key → auth.users |
| name | text | Required |
| branch | text | Required |
| grad_year | integer | Required |
| semester | integer | Optional |
| created_at | timestamptz | Auto |

### `profiles_alumni`
| Column | Type | Notes |
|---|---|---|
| id | uuid | Primary key |
| user_id | uuid | Foreign key → auth.users |
| name | text | Required |
| company | text | Required |
| role_type | enum | SWE / Data / PM / Design / Other |
| designation | text | Optional |
| preferred_contact | enum | email / phone |
| contact_value | text | Email or phone number |
| linkedin_url | text | Optional |
| can_refer | boolean | Default true |
| is_active | boolean | Default true |
| grad_year | integer | Optional |
| last_confirmed_at | timestamptz | Updated on 6-month nudge confirm |
| created_at | timestamptz | Auto |

### `contact_reveals`
| Column | Type | Notes |
|---|---|---|
| id | uuid | Primary key |
| student_id | uuid | Foreign key → profiles_students |
| alumni_id | uuid | Foreign key → profiles_alumni |
| revealed_at | timestamptz | Used for daily rate limit check |

### `reports`
| Column | Type | Notes |
|---|---|---|
| id | uuid | Primary key |
| alumni_id | uuid | Foreign key → profiles_alumni |
| student_id | uuid | Foreign key → profiles_students |
| reason | text | From dropdown |
| note | text | Optional |
| reviewed | boolean | Default false |
| created_at | timestamptz | Auto |

***

## 6. Tech Stack

| Layer | Choice | Reason |
|---|---|---|
| Frontend | Next.js (App Router) | You already use it; Vercel deploys free |
| Hosting | Vercel free tier | Zero cost at this scale |
| Auth | Supabase Auth (Google OAuth) | Free tier, 50K MAU, easy setup |
| Database | Supabase Postgres | Free tier, 500 MB, row-level security |
| Domain restriction | Postgres `before_sign_up` trigger | Blocks non-NITW emails at DB level |
| Email (transactional) | Resend free tier OR Brevo free tier | 3,000 emails/month free; plug in as custom SMTP in Supabase |
| Styling | Tailwind CSS v4 | Fast, consistent, mobile-first |

***

## 7. Non-Functional Requirements

### 7.1 Responsive Design
The app must be fully usable on mobile (375px), tablet (768px), and desktop (1280px+). No feature should be inaccessible on any screen size.

### 7.2 Performance
- Page loads under 2 seconds on a typical mobile connection
- Alumni directory should paginate or lazy-load if count exceeds 50 entries

### 7.3 Security
- Row-Level Security (RLS) enabled on all Supabase tables
- Students can only read `profiles_alumni` where `is_active = true` and `can_refer = true` (or false, for the "all" filter)
- Students cannot read other students' profiles
- Alumni can only read and write their own row in `profiles_alumni`
- Contact reveals are only writable by the authenticated student making the request
- Admin routes protected by email check server-side

### 7.4 Privacy
- Alumni can delete their profile at any time from the settings page
- Deleted profiles are soft-deleted (`is_active = false`) and purged after 30 days
- Contact info is never displayed in page source — revealed only on explicit user action via an API call

***

## 8. Stale Data Strategy

Alumni profiles naturally go stale as people switch companies. To address this without building a complex system:

- Every 6 months, send an automated email to all alumni: *"Still at [Company]? Click here to confirm your profile is up to date."*
- The link updates `last_confirmed_at` in one click (no login required — use a short-lived signed URL)
- Profiles not confirmed in 12+ months get a visual indicator in the admin panel flagging them for review
- This is a v1.1 feature — implement after launch

***

## 9. Out-of-Scope Features (Future Versions)

- Alumni verification via LinkedIn API or admin approval queue
- In-app messaging between students and alumni
- Referral request tracking (status: pending / submitted / offer received)
- OTP/magic link login for alumni who forget their Google account
- Batch notifications to students when a new alumnus joins their target company
- Analytics: most sought-after companies, referral success rates
- Mobile app

***

## 10. Launch Checklist (MVP)

- [ ] Supabase project created, RLS policies set on all tables
- [ ] `before_sign_up` trigger deployed and tested with non-NITW email
- [ ] Google OAuth configured in Supabase with correct redirect URLs
- [ ] Student onboarding flow: login → profile completion → dashboard
- [ ] Alumni onboarding flow: login → profile completion → settings page
- [ ] Alumni directory page with search and filters
- [ ] Contact reveal with daily rate limiting (5/day)
- [ ] Report/flag button on alumni cards
- [ ] Admin panel at `/admin` (hardcoded superadmin email)
- [ ] Alumni profile edit page (company update, pause toggle, delete)
- [ ] Responsive at 375px, 768px, 1280px
- [ ] RLS verified: students cannot access other students' data
- [ ] Deployed to Vercel with environment variables set
- [ ] Custom domain pointed (optional, ~₹800/year)