# MediQueue – Tutor Booking System

**Live Website URL:** [https://mediqueue-tutor-booking.vercel.app](https://mediqueue-tutor-booking.vercel.app) *(update with your deployed Vercel/Render URL after hosting)*

MediQueue is a full-stack tutor booking single-page application where students discover verified tutors, check real-time slot limits and session start dates, and book learning sessions with automatically generated digital session tokens.

## Key Website Features
- **Instant Digital Session Tokens & Automated Slot Management**: Every confirmed booking generates a unique queue token (`MQ-XXXXXX`), enforces session start date availability, blocks zero-slot bookings, and atomically decrements remaining slots.
- **MongoDB Powered Discovery (`$limit`, `$regex`, `$gte` / `$lte`)**: Showcases 6 featured tutors on the Home page via `$limit`, and powers real-time case-insensitive tutor name search plus registration/session date range filtering on the Tutors page.
- **JWT & Google Social Authentication**: Supports Email/Password registration (with strict uppercase, lowercase, and 6+ character validation) and Google Identity Services Sign-In backed by JWT tokens stored client-side and preserved seamlessly across page reloads.
- **Complete Tutor & Booking Dashboards**: Authenticated educators can publish tutors (`Add Tutor`), edit listings in pre-filled modals or delete entries (`My Tutors`), while students manage or cancel reservations via `PATCH` status updates (`My Booked Sessions`).
- **Dark / Light Theme & Responsive Motion UI**: Includes a persistent Navbar theme toggle, custom shadcn-inspired Tailwind CSS primitives, Framer Motion animations, React DatePicker inputs, dynamic route titles, and 404/Error boundaries.
- **Zero-Alert Feedback & SPA Reload Safety**: Replaces native alerts with `react-hot-toast` notifications and confirmation modals, paired with Vercel/Render SPA rewrites so reloading any private route works smoothly.

## Local Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and configure `VITE_API_URL` and `VITE_GOOGLE_CLIENT_ID` (plus optional ImgBB key).
3. Start development server:
   ```bash
   npm run dev
   ```
