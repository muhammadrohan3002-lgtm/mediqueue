import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarX2, Search, Ticket, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { useDynamicTitle } from '../components/common/DynamicTitle';
import { apiClient, getErrorMessage } from '../lib/api';
import { Spinner } from '../components/common/Spinner';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';

export function MyBookedSessionsPage() {
  useDynamicTitle('My Booked Sessions');

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadBookings() {
      try {
        const { data } = await apiClient.get('/bookings');
        if (active) setBookings(Array.isArray(data) ? data : []);
      } catch (err) {
        if (active) toast.error(getErrorMessage(err, 'Unable to load your booked sessions.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    loadBookings();
    return () => {
      active = false;
    };
  }, []);

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      const { data } = await apiClient.patch(`/bookings/${cancelTarget._id}`, {
        bookStatus: 'cancelled',
      });
      setBookings((prev) => prev.map((b) => (b._id === cancelTarget._id ? data.booking : b)));
      toast.success('Session booking marked as cancelled.');
      setCancelTarget(null);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to cancel session booking.'));
    } finally {
      setCancelling(false);
    }
  };

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-brand-600 dark:text-brand-400">
            Student Schedule
          </span>
          <h1 className="section-heading mt-2">My Booked Sessions</h1>
          <p className="section-subheading">
            View all learning sessions you have reserved, access your digital session tokens, or cancel a booking.
          </p>
        </div>
        <Link to="/tutors">
          <Button variant="outline">
            <Search className="h-4 w-4" />
            Find More Tutors
          </Button>
        </Link>
      </div>

      {loading ? (
        <Spinner label="Loading your booked sessions..." />
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-12 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400">
            <CalendarX2 className="h-7 w-7" />
          </div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">No Booked Sessions Yet</h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            You haven&apos;t reserved any tutor sessions yet. Browse available tutors to generate your first digital
            session token.
          </p>
          <Link to="/tutors" className="inline-block mt-6">
            <Button>Explore Tutors</Button>
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800 text-left text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3.5">Tutor Name</th>
                  <th className="px-5 py-3.5">Student Name</th>
                  <th className="px-5 py-3.5">Email</th>
                  <th className="px-5 py-3.5">Session Token</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {bookings.map((booking) => {
                  const isCancelled = booking.bookStatus?.toLowerCase() === 'cancelled';
                  return (
                    <tr key={booking._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-900 dark:text-white">{booking.tutorName}</p>
                        {booking.subject && (
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {booking.subject} {booking.availableSchedule ? `• ${booking.availableSchedule}` : ''}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-4 text-slate-700 dark:text-slate-200">
                        <p className="font-medium">{booking.studentName}</p>
                        {booking.phone && <p className="text-xs text-slate-500 dark:text-slate-400">{booking.phone}</p>}
                      </td>
                      <td className="px-5 py-4 text-slate-600 dark:text-slate-300">{booking.studentEmail || '—'}</td>
                      <td className="px-5 py-4">
                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-1 font-mono text-xs font-semibold text-slate-800 dark:text-slate-200">
                          <Ticket className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" />
                          {booking.sessionToken}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <Badge tone={isCancelled ? 'danger' : 'success'} className="capitalize">
                          {booking.bookStatus}
                        </Badge>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Button
                          variant={isCancelled ? 'ghost' : 'danger'}
                          size="sm"
                          disabled={isCancelled}
                          onClick={() => setCancelTarget(booking)}
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          {isCancelled ? 'Cancelled' : 'Cancel'}
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Cancel Booking Confirmation Modal */}
      <Modal
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        title="Cancel Booked Session?"
        subtitle="Your digital session token will be marked as cancelled."
        maxWidth="max-w-md"
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Are you sure you want to cancel your booking with{' '}
          <strong className="text-slate-900 dark:text-white">{cancelTarget?.tutorName}</strong> (Token{' '}
          <span className="font-mono font-semibold">{cancelTarget?.sessionToken}</span>)?
        </p>
        <div className="mt-6 flex justify-end gap-2.5">
          <Button variant="ghost" onClick={() => setCancelTarget(null)}>
            Keep Booking
          </Button>
          <Button variant="danger" disabled={cancelling} onClick={handleConfirmCancel}>
            {cancelling ? 'Cancelling...' : 'Confirm Cancel'}
          </Button>
        </div>
      </Modal>
    </section>
  );
}
