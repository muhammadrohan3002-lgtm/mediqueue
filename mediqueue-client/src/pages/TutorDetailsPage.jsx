import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  DollarSign,
  GraduationCap,
  MapPin,
  MonitorSmartphone,
  Ticket,
  Users,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useDynamicTitle } from '../components/common/DynamicTitle';
import { apiClient, getErrorMessage } from '../lib/api';
import { DEFAULT_TUTOR_IMAGE, formatDisplayDate, toLocalDateKey, toUtcDateKey } from '../lib/utils';
import { Spinner } from '../components/common/Spinner';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card, CardContent } from '../components/ui/Card';
import { Input, Label } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';

export function TutorDetailsPage() {
  const { id } = useParams();

  const [tutor, setTutor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [bookingSubmitting, setBookingSubmitting] = useState(false);
  const [latestBooking, setLatestBooking] = useState(null);

  const [studentName, setStudentName] = useState('');
  const [studentEmail, setStudentEmail] = useState('');
  const [phone, setPhone] = useState('');

  useDynamicTitle(tutor ? tutor.tutorName : 'Tutor Details');

  useEffect(() => {
    let active = true;
    async function loadTutor() {
      setLoading(true);
      try {
        const { data } = await apiClient.get(`/tutors/${id}`);
        if (active) setTutor(data);
      } catch (err) {
        if (active) toast.error(getErrorMessage(err, 'Could not load tutor details.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    loadTutor();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return <Spinner fullScreen label="Loading tutor profile..." />;
  }

  if (!tutor) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Tutor Not Found</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          This tutor listing may have been removed by its creator.
        </p>
        <Link to="/tutors" className="inline-block mt-6">
          <Button>Back to Tutors</Button>
        </Link>
      </section>
    );
  }

  const todayKey = toLocalDateKey(new Date());
  const sessionDateKey = toUtcDateKey(tutor.sessionStartDate);
  const isBeforeSessionDate = Boolean(sessionDateKey && todayKey < sessionDateKey);
  const hasNoSlots = Number(tutor.totalSlot) <= 0;

  const handleOpenBookModal = () => {
    if (isBeforeSessionDate) {
      toast.error('Booking is not available yet for this tutor');
      return;
    }
    if (hasNoSlots) {
      toast.error('No available slots left.');
      return;
    }
    setModalOpen(true);
  };

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    setBookingSubmitting(true);
    try {
      const { data } = await apiClient.post('/bookings', {
        tutorId: tutor._id,
        studentName,
        studentEmail,
        phone,
        clientDate: toLocalDateKey(new Date()),
      });

      setTutor((prev) => ({
        ...prev,
        totalSlot: data.remainingSlots,
      }));
      setLatestBooking(data.booking);
      setModalOpen(false);
      setStudentName('');
      setStudentEmail('');
      setPhone('');

      if (data.fullyBookedNow) {
        toast.success(`Booked! Token: ${data.booking.sessionToken}`);
        toast('This session is fully booked. You can’t join at the moment.', { icon: '⚠️' });
      } else {
        toast.success(`Session booked! Digital Token: ${data.booking.sessionToken}`);
      }
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not complete session booking.'));
    } finally {
      setBookingSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <Link
        to="/tutors"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Tutors Directory
      </Link>

      {/* Post-booking digital token confirmation banner */}
      {latestBooking && (
        <div className="mb-6 rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="h-6 w-6 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <h2 className="font-display font-bold text-emerald-900 dark:text-emerald-200">
                Booking Confirmed — Digital Session Token Ready
              </h2>
              <p className="text-sm text-emerald-800 dark:text-emerald-300 mt-1">
                Token:{' '}
                <span className="font-mono font-bold px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900">
                  {latestBooking.sessionToken}
                </span>{' '}
                • Status: <span className="capitalize font-semibold">{latestBooking.bookStatus}</span>
              </p>
            </div>
          </div>
          <Link to="/my-bookings">
            <Button size="sm">View My Booked Sessions</Button>
          </Link>
        </div>
      )}

      <Card className="overflow-hidden shadow-lg">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Tutor Image */}
          <div className="lg:col-span-5 relative min-h-[280px] bg-slate-100 dark:bg-slate-800">
            <img
              src={tutor.photo || DEFAULT_TUTOR_IMAGE}
              alt={tutor.tutorName}
              onError={(e) => {
                e.currentTarget.src = DEFAULT_TUTOR_IMAGE;
              }}
              className="h-full w-full object-cover"
            />
            <div className="absolute top-4 left-4">
              <Badge tone="brand" className="bg-white/95 dark:bg-slate-900/95">
                {tutor.subject}
              </Badge>
            </div>
          </div>

          {/* Tutor Details */}
          <CardContent className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                    {tutor.tutorName}
                  </h1>
                  <p className="mt-1.5 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                    <GraduationCap className="h-4 w-4 text-brand-600 dark:text-brand-400" />
                    {tutor.institutionExperience}
                  </p>
                </div>
                <Badge tone={hasNoSlots ? 'danger' : 'success'} className="text-sm px-3 py-1">
                  <Users className="h-3.5 w-3.5" />
                  {hasNoSlots ? '0 slots left' : `${tutor.totalSlot} slots available`}
                </Badge>
              </div>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5">
                  <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" />
                    Available Days & Time
                  </p>
                  <p className="mt-1 font-semibold text-slate-900 dark:text-slate-100">{tutor.availableSchedule}</p>
                </div>

                <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5">
                  <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" />
                    Session Start Date
                  </p>
                  <p className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
                    {formatDisplayDate(tutor.sessionStartDate)}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5">
                  <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <DollarSign className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" />
                    Hourly Fee
                  </p>
                  <p className="mt-1 font-semibold text-slate-900 dark:text-slate-100">${tutor.hourlyFee} / hour</p>
                </div>

                <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5">
                  <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <MonitorSmartphone className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" />
                    Mode & Location
                  </p>
                  <p className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
                    {tutor.teachingMode} • {tutor.location}
                  </p>
                </div>
              </div>

              {/* Dynamic Availability Restriction Notice */}
              {isBeforeSessionDate && (
                <div className="mt-5 flex items-center gap-2.5 rounded-xl border border-amber-200 dark:border-amber-900/70 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 text-sm text-amber-800 dark:text-amber-300">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>Booking is not available yet for this tutor</span>
                </div>
              )}

              {!isBeforeSessionDate && hasNoSlots && (
                <div className="mt-5 flex items-center gap-2.5 rounded-xl border border-rose-200 dark:border-rose-900/70 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>No available slots left.</span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 dark:border-slate-800 pt-5">
              <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5" />
                Listed by {tutor.creatorName || tutor.creatorEmail || tutor.tutorName}
              </div>
              <Button size="lg" onClick={handleOpenBookModal}>
                <Ticket className="h-4 w-4" />
                Book Session
              </Button>
            </div>
          </CardContent>
        </div>
      </Card>

      {/* Book Session Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Book Learning Session"
        subtitle="Confirm your student details to generate your digital MediQueue session token."
      >
        <form onSubmit={handleConfirmBooking} className="space-y-4">
          <div>
            <Label htmlFor="book-student-name">Student Name</Label>
            <Input
              id="book-student-name"
              required
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              placeholder="Your full name"
            />
          </div>

          <div>
            <Label htmlFor="book-phone">Phone</Label>
            <Input
              id="book-phone"
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+880 17XX-XXXXXX"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="book-tutor-id">Tutor ID</Label>
              <Input id="book-tutor-id" value={tutor._id} readOnly disabled className="font-mono text-xs" />
            </div>

            <div>
              <Label htmlFor="book-tutor-name">Tutor Name</Label>
              <Input id="book-tutor-name" value={tutor.tutorName} readOnly disabled />
            </div>
          </div>

          <div>
            <Label htmlFor="book-student-email">Student Email</Label>
            <Input
              id="book-student-email"
              type="email"
              value={studentEmail}
              onChange={(e) => setStudentEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-200 dark:border-slate-800">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={bookingSubmitting}>
              {bookingSubmitting ? 'Generating Token...' : 'Confirm & Book Session'}
            </Button>
          </div>
        </form>
      </Modal>
    </section>
  );
}
