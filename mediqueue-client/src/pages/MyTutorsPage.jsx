import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, FolderOpen, PlusCircle, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useDynamicTitle } from '../components/common/DynamicTitle';
import { apiClient, getErrorMessage } from '../lib/api';
import { DEFAULT_TUTOR_IMAGE, formatDisplayDate, toLocalDateKey, toUtcDateKey } from '../lib/utils';
import { Spinner } from '../components/common/Spinner';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { TutorFormFields } from '../components/tutors/TutorFormFields';

function parseUtcDateToPickerDate(value) {
  const key = toUtcDateKey(value);
  if (!key) return new Date();
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function MyTutorsPage() {
  useDynamicTitle('My Tutors');

  const [tutors, setTutors] = useState([]);
  const [loading, setLoading] = useState(true);

  const [editingTutor, setEditingTutor] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [savingUpdate, setSavingUpdate] = useState(false);

  const [deletingTutor, setDeletingTutor] = useState(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadMyTutors() {
      try {
        const { data } = await apiClient.get('/my-tutors');
        if (active) setTutors(Array.isArray(data) ? data : []);
      } catch (err) {
        if (active) toast.error(getErrorMessage(err, 'Unable to load your tutor listings.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    loadMyTutors();
    return () => {
      active = false;
    };
  }, []);

  const openEditModal = (tutor) => {
    setEditingTutor(tutor);
    setEditForm({
      tutorName: tutor.tutorName || '',
      photo: tutor.photo || '',
      subject: tutor.subject || '',
      availableSchedule: tutor.availableSchedule || '',
      hourlyFee: tutor.hourlyFee ?? '',
      totalSlot: tutor.totalSlot ?? '',
      sessionStartDate: parseUtcDateToPickerDate(tutor.sessionStartDate),
      institutionExperience: tutor.institutionExperience || '',
      location: tutor.location || '',
      teachingMode: tutor.teachingMode || 'Online',
    });
  };

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    if (!editingTutor || !editForm) return;
    setSavingUpdate(true);
    try {
      const payload = {
        ...editForm,
        hourlyFee: Number(editForm.hourlyFee),
        totalSlot: parseInt(editForm.totalSlot, 10),
        sessionStartDate: toLocalDateKey(editForm.sessionStartDate),
      };
      const { data } = await apiClient.put(`/tutors/${editingTutor._id}`, payload);
      setTutors((prev) => prev.map((item) => (item._id === editingTutor._id ? data.tutor : item)));
      toast.success('Tutor details updated successfully!');
      setEditingTutor(null);
      setEditForm(null);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update tutor entry.'));
    } finally {
      setSavingUpdate(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingTutor) return;
    setConfirmingDelete(true);
    try {
      await apiClient.delete(`/tutors/${deletingTutor._id}`);
      setTutors((prev) => prev.filter((item) => item._id !== deletingTutor._id));
      toast.success(`Deleted "${deletingTutor.tutorName}" from your listings.`);
      setDeletingTutor(null);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not delete tutor entry.'));
    } finally {
      setConfirmingDelete(false);
    }
  };

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-brand-600 dark:text-brand-400">
            Educator Dashboard
          </span>
          <h1 className="section-heading mt-2">My Tutors</h1>
          <p className="section-subheading">
            Manage tutor profiles you have published, update schedules or slot limits, and remove outdated listings.
          </p>
        </div>
        <Link to="/add-tutor">
          <Button>
            <PlusCircle className="h-4 w-4" />
            Add Tutor
          </Button>
        </Link>
      </div>

      {loading ? (
        <Spinner label="Loading your tutors..." />
      ) : tutors.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-12 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400">
            <FolderOpen className="h-7 w-7" />
          </div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">No Tutors Published Yet</h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            You haven&apos;t added any tutor sessions yet. Publish your first tutor listing so students can book slots!
          </p>
          <Link to="/add-tutor" className="inline-block mt-6">
            <Button>
              <PlusCircle className="h-4 w-4" />
              Create First Tutor
            </Button>
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800 text-left text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3.5">Tutor</th>
                  <th className="px-5 py-3.5">Subject</th>
                  <th className="px-5 py-3.5">Schedule & Start Date</th>
                  <th className="px-5 py-3.5">Fee & Slots</th>
                  <th className="px-5 py-3.5">Mode</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {tutors.map((tutor) => (
                  <tr key={tutor._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={tutor.photo || DEFAULT_TUTOR_IMAGE}
                          alt={tutor.tutorName}
                          onError={(e) => {
                            e.currentTarget.src = DEFAULT_TUTOR_IMAGE;
                          }}
                          className="h-11 w-11 rounded-xl object-cover shrink-0"
                        />
                        <div>
                          <Link
                            to={`/tutors/${tutor._id}`}
                            className="font-semibold text-slate-900 dark:text-white hover:text-brand-600 dark:hover:text-brand-400"
                          >
                            {tutor.tutorName}
                          </Link>
                          <p className="text-xs text-slate-500 dark:text-slate-400">{tutor.location}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <Badge tone="brand">{tutor.subject}</Badge>
                    </td>
                    <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                      <p className="font-medium">{tutor.availableSchedule}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Starts: {formatDisplayDate(tutor.sessionStartDate)}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-900 dark:text-white">${tutor.hourlyFee}/hr</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{tutor.totalSlot} slots left</p>
                    </td>
                    <td className="px-5 py-4">
                      <Badge tone="neutral">{tutor.teachingMode}</Badge>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <Button variant="outline" size="sm" onClick={() => openEditModal(tutor)}>
                          <Edit3 className="h-3.5 w-3.5" />
                          Update
                        </Button>
                        <Button variant="danger" size="sm" onClick={() => setDeletingTutor(tutor)}>
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pre-filled Update Modal */}
      <Modal
        isOpen={Boolean(editingTutor)}
        onClose={() => {
          setEditingTutor(null);
          setEditForm(null);
        }}
        title="Update Tutor Details"
        subtitle={editingTutor ? `Editing ${editingTutor.tutorName}` : ''}
        maxWidth="max-w-3xl"
      >
        {editForm && (
          <form onSubmit={handleUpdateSubmit} className="space-y-6">
            <TutorFormFields form={editForm} setForm={setEditForm} idPrefix="edit-tutor" />
            <div className="flex justify-end gap-2.5 border-t border-slate-200 dark:border-slate-800 pt-4">
              <Button
                variant="ghost"
                onClick={() => {
                  setEditingTutor(null);
                  setEditForm(null);
                }}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={savingUpdate}>
                {savingUpdate ? 'Saving Changes...' : 'Save Changes'}
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deletingTutor)}
        onClose={() => setDeletingTutor(null)}
        title="Confirm Tutor Deletion"
        subtitle="This action permanently removes the tutor listing."
        maxWidth="max-w-md"
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Are you sure you want to delete{' '}
          <strong className="text-slate-900 dark:text-white">{deletingTutor?.tutorName}</strong>? Students will no
          longer be able to view or book this listing.
        </p>
        <div className="mt-6 flex justify-end gap-2.5">
          <Button variant="ghost" onClick={() => setDeletingTutor(null)}>
            Keep Listing
          </Button>
          <Button variant="danger" disabled={confirmingDelete} onClick={handleDeleteConfirm}>
            {confirmingDelete ? 'Deleting...' : 'Confirm Delete'}
          </Button>
        </div>
      </Modal>
    </section>
  );
}
