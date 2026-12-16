import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle2, Eye, EyeOff, Image, Lock, Mail, User, UserPlus, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../lib/api';
import { useDynamicTitle } from '../components/common/DynamicTitle';
import { Card, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input, Label } from '../components/ui/Input';
import { GoogleAuthButton } from '../components/auth/GoogleAuthButton';

function validatePasswordRules(password) {
  const checks = {
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    minLength: password.length >= 6,
  };
  return {
    ...checks,
    isValid: checks.hasUpper && checks.hasLower && checks.minLength,
  };
}

export function RegisterPage() {
  useDynamicTitle('Register');
  const { registerUser } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [photoURL, setPhotoURL] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const checks = validatePasswordRules(password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setPasswordError('');

    if (name.trim().length < 2) {
      const msg = 'Full name must be at least 2 characters.';
      setFormError(msg);
      toast.error(msg);
      return;
    }

    if (!checks.isValid) {
      const errorMsg =
        'Password must be at least 6 characters long and contain both an uppercase and a lowercase letter.';
      setPasswordError(errorMsg);
      toast.error(errorMsg);
      return;
    }

    setSubmitting(true);
    try {
      await registerUser({
        name: name.trim(),
        email: email.trim(),
        photoURL: photoURL.trim(),
        password,
      });
      setName('');
      setEmail('');
      setPhotoURL('');
      setPassword('');
      toast.success('Registration successful! Please log in to continue.');
      navigate('/login', { replace: true });
    } catch (err) {
      const msg = getErrorMessage(err, 'Registration failed. Please check your details.');
      setFormError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-md px-4 py-12 sm:py-16">
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
        <Card className="shadow-xl">
          <CardContent className="p-7 sm:p-8">
            <div className="text-center mb-7">
              <span className="inline-block text-xs font-bold uppercase tracking-widest text-brand-600 dark:text-brand-400">
                Get Started
              </span>
              <h1 className="mt-2 font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                Register for MediQueue
              </h1>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                Create your student or tutor account to book and manage classes.
              </p>
            </div>

            {formError && (
              <div
                role="alert"
                className="mb-5 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/50 px-4 py-3 text-sm text-rose-700 dark:text-rose-300"
              >
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="reg-name">Name</Label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <Input
                    id="reg-name"
                    type="text"
                    required
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className="pl-10"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="reg-email">Email</Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <Input
                    id="reg-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="pl-10"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="reg-photo">Photo-URL</Label>
                <div className="relative">
                  <Image className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <Input
                    id="reg-photo"
                    type="url"
                    value={photoURL}
                    onChange={(e) => setPhotoURL(e.target.value)}
                    placeholder="https://i.ibb.co/your-avatar.jpg"
                    className="pl-10"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="reg-password">Password</Label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <Input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (passwordError) setPasswordError('');
                    }}
                    placeholder="Create a strong password"
                    className="pl-10 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>

                {/* Live Password Validation Checklist */}
                <ul className="mt-2.5 space-y-1 text-xs">
                  {[
                    { ok: checks.hasUpper, label: 'At least one uppercase letter (A-Z)' },
                    { ok: checks.hasLower, label: 'At least one lowercase letter (a-z)' },
                    { ok: checks.minLength, label: 'Minimum 6 characters long' },
                  ].map((rule) => (
                    <li
                      key={rule.label}
                      className={`flex items-center gap-1.5 ${
                        rule.ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {rule.ok ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                      {rule.label}
                    </li>
                  ))}
                </ul>

                {passwordError && (
                  <p className="mt-2 text-xs font-medium text-rose-600 dark:text-rose-400">{passwordError}</p>
                )}
              </div>

              <div className="pt-2">
                <Button type="submit" disabled={submitting} className="w-full" size="lg">
                  <UserPlus className="h-4 w-4" />
                  {submitting ? 'Creating Account...' : 'Register'}
                </Button>
              </div>
            </form>

            <GoogleAuthButton
              mode="register"
              redirectTo="/"
              disabled={submitting}
              onErrorMessage={setFormError}
            />

            <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-brand-600 dark:text-brand-400 hover:underline">
                Login here
              </Link>
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </section>
  );
}
