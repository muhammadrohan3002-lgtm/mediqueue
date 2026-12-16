import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlusCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useDynamicTitle } from '../components/common/DynamicTitle';
import { apiClient, getErrorMessage } from '../lib/api';
import { SUBJECT_OPTIONS, toLocalDateKey } from '../lib/utils';
import { Card, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { TutorFormFields } from '../components/tutors/TutorFormFields';

function createInitialFormState() {
  return {
    tutorName: '',
    photo: '',
    subject: SUBJECT_OPTIONS[0],
    availableSchedule: '',
    hourlyFee: '',
    totalSlot: '',
    sessionStartDate: new Date(),
    institutionExperience: '',
    location: '',
    teachingMode: 'Online',
  };
}

export function AddTutorPage() {
  useDynamicTitle('Add Tutor');
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState(createInitialFormState);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.sessionStartDate) {
      toast.error('Please pick a Session Start Date.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...form,
        hourlyFee: Number(form.hourlyFee),
        totalSlot: parseInt(form.totalSlot, 10),
        sessionStartDate: toLocalDateKey(form.sessionStartDate),
        creatorName: user?.name || user?.email,
      };
      await apiClient.post('/tutors', payload);
      toast.success('Tutor session published successfully!');
      setForm(createInitialFormState());
      navigate('/my-tutors');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to publish tutor session.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-widest text-brand-600 dark:text-brand-400">
          Tutor Onboarding
        </span>
        <h1 className="section-heading mt-2">Add a New Tutor</h1>
        <p className="section-subheading">
          Publish your subject availability, hourly rate, slot limit, and session start date for MediQueue students.
        </p>
      </div>

      <Card className="shadow-lg">
        <CardContent className="p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <TutorFormFields form={form} setForm={setForm} idPrefix="add-tutor" />

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 dark:border-slate-800 pt-6">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Publishing as <strong className="text-slate-700 dark:text-slate-200">{user?.email}</strong>
              </p>
              <Button type="submit" disabled={submitting} size="lg">
                <PlusCircle className="h-4 w-4" />
                {submitting ? 'Publishing Tutor...' : 'Publish Tutor'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </section>
  );
}
