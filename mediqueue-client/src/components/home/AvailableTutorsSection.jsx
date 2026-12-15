import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { apiClient, getErrorMessage } from '../../lib/api';
import { TutorCard } from '../tutors/TutorCard';
import { Spinner } from '../common/Spinner';
import { Button } from '../ui/Button';

export function AvailableTutorsSection() {
  const [tutors, setTutors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadFeaturedTutors() {
      try {
        // Server executes MongoDB aggregation $limit: 6
        const { data } = await apiClient.get('/tutors', { params: { limit: 6 } });
        if (active) setTutors(Array.isArray(data) ? data : []);
      } catch (err) {
        if (active) toast.error(getErrorMessage(err, 'Unable to load available tutors.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    loadFeaturedTutors();
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-brand-600 dark:text-brand-400">
            Featured Educators
          </span>
          <h2 className="section-heading mt-2">Available Tutors</h2>
          <p className="section-subheading">
            Explore top-rated tutors ready for live booking. Check real-time slot counts and reserve your digital
            session token.
          </p>
        </div>
        <Link to="/tutors" className="shrink-0">
          <Button variant="outline">
            View All Tutors
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>

      {loading ? (
        <Spinner label="Fetching available tutors..." />
      ) : tutors.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-12 text-center">
          <p className="text-slate-600 dark:text-slate-400">No tutors are currently listed. Check back shortly!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tutors.map((tutor) => (
            <TutorCard key={tutor._id} tutor={tutor} />
          ))}
        </div>
      )}
    </section>
  );
}
