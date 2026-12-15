import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Atom,
  BookOpen,
  CalendarCheck,
  Code2,
  FlaskConical,
  Globe,
  LineChart,
  Quote,
  Search,
  ShieldCheck,
  Sigma,
  Ticket,
} from 'lucide-react';
import { Card, CardContent } from '../ui/Card';

const WORKFLOW_STEPS = [
  {
    step: '01',
    icon: Search,
    title: 'Discover Subject Specialists',
    description:
      'Filter tutors by name, academic track, teaching mode, and upcoming registration dates without guesswork.',
  },
  {
    step: '02',
    icon: CalendarCheck,
    title: 'Verify Live Slots & Start Date',
    description:
      'MediQueue checks slot limits and session start dates automatically before confirming a seat.',
  },
  {
    step: '03',
    icon: Ticket,
    title: 'Receive Digital Session Token',
    description:
      'Every confirmed booking generates a unique token (e.g., MQ-A4F91C) and updates slot counts instantly.',
  },
  {
    step: '04',
    icon: ShieldCheck,
    title: 'Manage Schedule Effortlessly',
    description:
      'Review active sessions, track statuses, or cancel anytime from your personal booking dashboard.',
  },
];

const SUBJECT_TRACKS = [
  { name: 'Mathematics', tutors: 'Calculus, Linear Algebra & Contest Prep', icon: Sigma },
  { name: 'Physics', tutors: 'Mechanics, Electromagnetism & Labs', icon: Atom },
  { name: 'Computer Science', tutors: 'Algorithms, Web Dev & Python', icon: Code2 },
  { name: 'Chemistry', tutors: 'Organic, Inorganic & Stoichiometry', icon: FlaskConical },
  { name: 'Biology', tutors: 'Medical Prep, Genetics & Physiology', icon: BookOpen },
  { name: 'IELTS & Spoken English', tutors: 'Speaking Fluency & Band 8+ Writing', icon: Globe },
  { name: 'Economics', tutors: 'Micro/Macro Theory & Econometrics', icon: LineChart },
];

const TESTIMONIALS = [
  {
    quote:
      'MediQueue replaced endless messaging with a clean booking flow. Seeing remaining seats and getting my session token immediately saved hours before midterms.',
    student: 'Samira Tasnim',
    program: 'HSC Science Candidate • Dhaka',
  },
  {
    quote:
      'As a part-time physics tutor, managing slots and session start dates in one dashboard prevents double bookings completely.',
    student: 'Nusrat Chowdhury',
    program: 'Physics Tutor • University of Dhaka',
  },
  {
    quote:
      'Filtering tutors by start date helped me join an IELTS cohort that began the exact week my semester ended.',
    student: 'Farhan Sadik',
    program: 'Undergraduate Applicant • Chattogram',
  },
];

export function ExtraHomeSections() {
  return (
    <>
      {/* Extra Section 1: How MediQueue Digital Token Workflow Works */}
      <section className="border-y border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-600 dark:text-brand-400">
              Streamlined Workflow
            </span>
            <h2 className="section-heading mt-2">How MediQueue Keeps Every Class Organized</h2>
            <p className="section-subheading mx-auto">
              From tutor discovery to digital queue tokens, each booking step protects your learning time.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {WORKFLOW_STEPS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.3, delay: idx * 0.06 }}
                >
                  <Card className="h-full flex flex-col hover:border-brand-400/60 dark:hover:border-brand-700">
                    <CardContent className="flex-1 flex flex-col">
                      <div className="flex items-center justify-between mb-4">
                        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 dark:bg-brand-950/70 text-brand-600 dark:text-brand-400">
                          <Icon className="h-5 w-5" />
                        </span>
                        <span className="font-mono text-sm font-bold text-slate-300 dark:text-slate-700">
                          {item.step}
                        </span>
                      </div>
                      <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">{item.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                        {item.description}
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Extra Section 2: Learning Tracks & Student Outcomes */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-brand-600 dark:text-brand-400">
            Academic Tracks & Community
          </span>
          <h2 className="section-heading mt-2">Focused Subjects & Verified Student Voices</h2>
          <p className="section-subheading">
            Jump directly into high-demand academic subjects or read how learners schedule sessions without delays.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
          {SUBJECT_TRACKS.map((track) => {
            const Icon = track.icon;
            return (
              <Link
                key={track.name}
                to={`/tutors?subject=${encodeURIComponent(track.name)}`}
                className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:border-brand-500 hover:shadow-md transition-all"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400 group-hover:bg-brand-600 group-hover:text-white transition-colors">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="font-display font-bold text-slate-900 dark:text-white">{track.name}</h3>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400">{track.tutors}</p>
              </Link>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((item) => (
            <Card key={item.student} className="h-full flex flex-col">
              <CardContent className="flex-1 flex flex-col justify-between gap-5">
                <div>
                  <Quote className="h-6 w-6 text-brand-500/70 mb-3" />
                  <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">“{item.quote}”</p>
                </div>
                <div className="border-t border-slate-100 dark:border-slate-800 pt-4">
                  <p className="font-display text-sm font-bold text-slate-900 dark:text-white">{item.student}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{item.program}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </>
  );
}
