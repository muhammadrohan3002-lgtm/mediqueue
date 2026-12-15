import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight, ShieldCheck, Sparkles, Ticket } from 'lucide-react';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';

const SLIDES = [
  {
    id: 1,
    badge: 'Conflict-Free Tutor Scheduling',
    title: 'Reserve Verified 1-on-1 & Cohort Tutors Without Back-and-Forth Calls',
    highlight: 'Instant Digital Session Tokens',
    description:
      'Browse subject specialists across Mathematics, Sciences, IELTS, and Computing. Confirm live seat availability and receive an automated queue token in seconds.',
    image:
      'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1400&q=80',
    statLabel: 'Session Token Example',
    statValue: 'MQ-84F2C9',
  },
  {
    id: 2,
    badge: 'Live Slot & Start-Date Enforcement',
    title: 'Real-Time Capacity Tracking That Eliminates Double Bookings',
    highlight: 'Zero Overlapping Classes',
    description:
      'Every tutor card displays verified institution credentials, hourly rates, teaching mode, and remaining session slots updated automatically as students enroll.',
    image:
      'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1400&q=80',
    statLabel: 'Subjects Covered',
    statValue: '8+ Academic Tracks',
  },
  {
    id: 3,
    badge: 'Online, Offline & Hybrid Flexibility',
    title: 'Learn From Top University Mentors On Your Preferred Schedule',
    highlight: 'Manage Bookings Anytime',
    description:
      'Track every booked session from your student dashboard, verify digital queue passes before class begins, or reschedule effortlessly with one click.',
    image:
      'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1400&q=80',
    statLabel: 'Student Satisfaction',
    statValue: '98.4% On-Time Sessions',
  },
];

export function BannerSlider() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % SLIDES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, []);

  const current = SLIDES[index];
  const prevSlide = () => setIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  const nextSlide = () => setIndex((prev) => (prev + 1) % SLIDES.length);

  return (
    <section className="relative overflow-hidden bg-slate-900 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-6 space-y-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35 }}
                className="space-y-5"
              >
                <Badge tone="brand" className="bg-brand-500/15 text-brand-300 border-brand-500/30">
                  <Sparkles className="h-3.5 w-3.5" />
                  {current.badge}
                </Badge>

                <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-[1.15]">
                  {current.title}
                </h1>

                <p className="text-base sm:text-lg leading-relaxed text-slate-300 max-w-xl">
                  {current.description}
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <Link to="/tutors">
                    <Button size="lg">
                      Explore Tutors
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                  <div className="flex items-center gap-2.5 rounded-xl border border-slate-700/80 bg-slate-800/70 px-4 py-2.5 text-sm text-slate-200">
                    <Ticket className="h-4 w-4 text-brand-400" />
                    <span className="text-slate-400">{current.statLabel}:</span>
                    <span className="font-mono font-semibold text-brand-300">{current.statValue}</span>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Controls */}
            <div className="flex items-center gap-4 pt-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={prevSlide}
                  aria-label="Previous banner slide"
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-700 bg-slate-800/80 text-slate-200 hover:border-brand-500 hover:text-brand-300 transition"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={nextSlide}
                  aria-label="Next banner slide"
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-700 bg-slate-800/80 text-slate-200 hover:border-brand-500 hover:text-brand-300 transition"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
              <div className="flex items-center gap-2" role="tablist" aria-label="Slide selector">
                {SLIDES.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setIndex(idx)}
                    aria-label={`Go to slide ${idx + 1}`}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      idx === index ? 'w-8 bg-brand-400' : 'w-2 bg-slate-600 hover:bg-slate-500'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Right Visual Image Frame */}
          <div className="lg:col-span-6">
            <div className="relative h-72 sm:h-96 w-full overflow-hidden rounded-3xl border border-slate-700/70 shadow-2xl">
              <AnimatePresence mode="wait">
                <motion.img
                  key={current.id}
                  src={current.image}
                  alt={current.highlight}
                  initial={{ opacity: 0.35, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0.35 }}
                  transition={{ duration: 0.45 }}
                  className="h-full w-full object-cover"
                />
              </AnimatePresence>
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between gap-4 rounded-2xl border border-white/15 bg-slate-900/75 backdrop-blur-md p-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500/20 text-brand-300">
                    <ShieldCheck className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-white">{current.highlight}</p>
                    <p className="text-xs text-slate-300">Verified educators • Instant queue pass</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
