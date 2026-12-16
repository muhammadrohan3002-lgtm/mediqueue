import { useEffect, useState } from 'react';
import { BookOpenCheck, CalendarCheck2, Mail, Save, UserCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useDynamicTitle } from '../components/common/DynamicTitle';
import { apiClient, getErrorMessage } from '../lib/api';
import { DEFAULT_AVATAR } from '../lib/utils';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card, CardContent } from '../components/ui/Card';
import { Input, Label } from '../components/ui/Input';

export function ProfilePage() {
  useDynamicTitle('Profile');
  const { user, updateUserProfile } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [photoURL, setPhotoURL] = useState(user?.photoURL || '');
  const [stats, setStats] = useState({ myTutorsCount: 0, bookingsCount: 0 });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setName(user?.name || '');
    setPhotoURL(user?.photoURL || '');
  }, [user?.name, user?.photoURL]);

  useEffect(() => {
    let active = true;
    async function loadSummary() {
      try {
        const [tutorsRes, bookingsRes] = await Promise.all([
          apiClient.get('/my-tutors'),
          apiClient.get('/bookings'),
        ]);
        if (active) {
          setStats({
            myTutorsCount: Array.isArray(tutorsRes.data) ? tutorsRes.data.length : 0,
            bookingsCount: Array.isArray(bookingsRes.data) ? bookingsRes.data.length : 0,
          });
        }
      } catch {
        // Summary counters are non-critical
      }
    }
    loadSummary();
    return () => {
      active = false;
    };
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateUserProfile({ name, photoURL });
      toast.success('Profile updated successfully!');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update profile.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-widest text-brand-600 dark:text-brand-400">
          Account Center
        </span>
        <h1 className="section-heading mt-2">My Profile</h1>
        <p className="section-subheading">
          View your MediQueue activity metrics and keep your display name and profile photo up to date.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Identity Card */}
        <Card className="md:col-span-5">
          <CardContent className="flex flex-col items-center text-center p-7">
            <img
              src={photoURL || user?.photoURL || DEFAULT_AVATAR}
              alt={user?.name}
              referrerPolicy="no-referrer"
              onError={(e) => {
                e.currentTarget.src = DEFAULT_AVATAR;
              }}
              className="h-24 w-24 rounded-full object-cover ring-4 ring-brand-500/20"
            />
            <h2 className="mt-4 font-display text-xl font-bold text-slate-900 dark:text-white">{user?.name}</h2>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
              <Mail className="h-3.5 w-3.5" />
              {user?.email}
            </p>
            <div className="mt-3">
              <Badge tone="brand">
                <UserCheck className="h-3.5 w-3.5" />
                {user?.googleId ? 'Google + JWT Verified' : 'JWT Session Active'}
              </Badge>
            </div>

            <div className="mt-6 w-full grid grid-cols-2 gap-3 border-t border-slate-200 dark:border-slate-800 pt-5">
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3">
                <BookOpenCheck className="h-4 w-4 text-brand-600 dark:text-brand-400 mx-auto" />
                <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white">{stats.myTutorsCount}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">My Tutors</p>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3">
                <CalendarCheck2 className="h-4 w-4 text-brand-600 dark:text-brand-400 mx-auto" />
                <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white">{stats.bookingsCount}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Bookings</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Edit Profile Form */}
        <Card className="md:col-span-7">
          <CardContent className="p-7">
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white mb-5">
              Update Profile Information
            </h3>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <Label htmlFor="profile-name">Display Name</Label>
                <Input
                  id="profile-name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your display name"
                />
              </div>

              <div>
                <Label htmlFor="profile-email">Account Email</Label>
                <Input id="profile-email" value={user?.email || ''} disabled readOnly />
              </div>

              <div>
                <Label htmlFor="profile-photo">Photo URL</Label>
                <Input
                  id="profile-photo"
                  type="url"
                  value={photoURL}
                  onChange={(e) => setPhotoURL(e.target.value)}
                  placeholder="https://i.ibb.co/..."
                />
              </div>

              <div className="pt-2">
                <Button type="submit" disabled={saving}>
                  <Save className="h-4 w-4" />
                  {saving ? 'Updating...' : 'Save Profile'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
