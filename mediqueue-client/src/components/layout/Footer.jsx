import { Link } from 'react-router-dom';
import { BookOpenCheck, Github, Linkedin, Mail, MapPin, Phone, Youtube } from 'lucide-react';

function XBrandIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" className={className}>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Summary */}
          <div className="space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-sm">
                <BookOpenCheck className="h-5 w-5" />
              </span>
              <span className="brand-wordmark">
                Medi<span className="text-brand-600 dark:text-brand-400">Queue</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Smart tutor queue & learning session booking platform delivering instant digital session tokens,
              conflict-free schedules, and verified educator profiles.
            </p>
          </div>

          {/* Learning & Tutor Services Links */}
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              Tutor & Learning Services
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link to="/tutors" className="hover:text-brand-600 dark:hover:text-brand-400 transition">
                  Browse All Verified Tutors
                </Link>
              </li>
              <li>
                <Link to="/add-tutor" className="hover:text-brand-600 dark:hover:text-brand-400 transition">
                  Publish a Tutor Session
                </Link>
              </li>
              <li>
                <Link to="/my-bookings" className="hover:text-brand-600 dark:hover:text-brand-400 transition">
                  Digital Session Tokens
                </Link>
              </li>
              <li>
                <Link to="/my-tutors" className="hover:text-brand-600 dark:hover:text-brand-400 transition">
                  Manage Tutor Listings
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Information */}
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              Contact Information
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-brand-600 dark:text-brand-400 shrink-0 mt-0.5" />
                <span>House 42, Road 11, Dhanmondi, Dhaka 1209</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-brand-600 dark:text-brand-400 shrink-0" />
                <a href="mailto:support@mediqueue.edu" className="hover:text-brand-600 dark:hover:text-brand-400">
                  support@mediqueue.edu
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-brand-600 dark:text-brand-400 shrink-0" />
                <span>+880 1711-002244 (Sun–Thu, 9 AM–8 PM)</span>
              </li>
            </ul>
          </div>

          {/* Social Links (using new X logo) */}
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              Connect With Us
            </h3>
            <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">
              Follow tutor spotlights, exam prep announcements, and platform updates.
            </p>
            <div className="mt-4 flex items-center gap-2.5">
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Follow MediQueue on X"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-brand-500 hover:text-brand-600 dark:hover:text-brand-400 transition"
              >
                <XBrandIcon className="h-4 w-4" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                aria-label="MediQueue on LinkedIn"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-brand-500 hover:text-brand-600 dark:hover:text-brand-400 transition"
              >
                <Linkedin className="h-4 w-4" />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                aria-label="MediQueue on YouTube"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-brand-500 hover:text-brand-600 dark:hover:text-brand-400 transition"
              >
                <Youtube className="h-4 w-4" />
              </a>
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                aria-label="MediQueue on GitHub"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-brand-500 hover:text-brand-600 dark:hover:text-brand-400 transition"
              >
                <Github className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-200 dark:border-slate-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <p>© {new Date().getFullYear()} MediQueue – Tutor Booking System. All rights reserved.</p>
          <p>Conflict-Free Academic Scheduling & Digital Session Token Platform</p>
        </div>
      </div>
    </footer>
  );
}
