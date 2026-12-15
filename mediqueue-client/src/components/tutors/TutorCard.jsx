import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, Clock, GraduationCap, MapPin, Users } from 'lucide-react';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { DEFAULT_TUTOR_IMAGE, formatDisplayDate } from '../../lib/utils';

export function TutorCard({ tutor }) {
  const slotsLeft = Number(tutor.totalSlot ?? 0);

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.3 }}
      className="h-full flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm hover:shadow-lg hover:border-brand-400/60 dark:hover:border-brand-700 transition-all duration-200"
    >
      {/* Uniform image container across all cards */}
      <div className="relative h-52 w-full overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0">
        <img
          src={tutor.photo || DEFAULT_TUTOR_IMAGE}
          alt={tutor.tutorName}
          onError={(e) => {
            e.currentTarget.src = DEFAULT_TUTOR_IMAGE;
          }}
          className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <Badge tone="brand" className="backdrop-blur-md bg-white/90 dark:bg-slate-900/90">
            {tutor.subject}
          </Badge>
        </div>
        <div className="absolute top-3 right-3">
          <Badge
            tone={slotsLeft > 0 ? 'success' : 'danger'}
            className="backdrop-blur-md bg-white/90 dark:bg-slate-900/90"
          >
            <Users className="h-3 w-3" />
            {slotsLeft > 0 ? `${slotsLeft} slots` : 'Full'}
          </Badge>
        </div>
      </div>

      {/* Equal-height card body */}
      <div className="flex-1 flex flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white line-clamp-1">
              {tutor.tutorName}
            </h3>
            <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 line-clamp-1">
              <GraduationCap className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400 shrink-0" />
              {tutor.institutionExperience}
            </p>
          </div>
          <span className="shrink-0 rounded-xl bg-brand-50 dark:bg-brand-950/60 px-2.5 py-1 text-sm font-bold text-brand-700 dark:text-brand-300">
            ${tutor.hourlyFee}/hr
          </span>
        </div>

        <div className="mt-4 space-y-2 text-xs text-slate-600 dark:text-slate-400 flex-1">
          <p className="flex items-center gap-2">
            <Clock className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400 shrink-0" />
            <span className="line-clamp-1">{tutor.availableSchedule}</span>
          </p>
          <p className="flex items-center gap-2">
            <Calendar className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400 shrink-0" />
            <span>Starts: {formatDisplayDate(tutor.sessionStartDate)}</span>
          </p>
          <p className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400 shrink-0" />
            <span className="line-clamp-1">
              {tutor.location} • {tutor.teachingMode}
            </span>
          </p>
        </div>

        <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800">
          <Link to={`/tutors/${tutor._id}`} className="block">
            <Button className="w-full">Book Session</Button>
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
