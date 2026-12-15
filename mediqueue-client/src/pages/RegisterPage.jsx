import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Lock, Mail, User, UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../lib/api';
import { useDynamicTitle } from '../components/common/DynamicTitle';
import { Card, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input, Label } from '../components/ui/Input';
import { GoogleAuthButton } from '../components/auth/GoogleAuthButton';

export function RegisterPage() {
  useDynamicTitle('Register');
  const { registerUser } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const passwordFields = [
    {
      id: 'register-password',
      label: 'Password',
      placeholder: 'Create a password',
      value: password,
      onChange: setPassword,
      visible: showPassword,
      onToggle: () => setShowPassword((prev) => !prev),
    },
    {
      id: 'register-confirm-password',
      label: 'Confirm Password',
      placeholder: 'Confirm your password',
      value: confirmPassword,
      onChange: setConfirmPassword,
      visible: showConfirmPassword,
      onToggle: () => setShowConfirmPassword((prev) => !prev),
    },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (name.trim().length < 2) {
      const msg = 'Full name must be at least 2 characters.';
      setFormError(msg);
      toast.error(msg);
      return;
    }
    if (password.length < 6) {
      const msg = 'Password must be at least 6 characters long.';
      setFormError(msg);
      toast.error(msg);
      return;
    }
    if (password !== confirmPassword) {
      const msg = 'Passwords do not match.';
      setFormError(msg);
      toast.error(msg);
      return;
    }

    setSubmitting(true);
    try {
      await registerUser({
        name: name.trim(),
        email: email.trim(),
        password,
        confirmPassword,
      });
      setName('');
      setEmail('');
      setPassword('');
      setConfirmPassword('');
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
                Create an Account
              </h1>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                Join MediQueue to discover tutors and reserve your learning sessions.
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
                <Label htmlFor="register-name">Full Name</Label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <Input
                    id="register-name"
                    type="text"
                    required
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    className="pl-10"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="register-email">Email</Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <Input
                    id="register-email"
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

              {passwordFields.map((field) => (
                <div key={field.id}>
                  <Label htmlFor={field.id}>{field.label}</Label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                    <Input
                      id={field.id}
                      type={field.visible ? 'text' : 'password'}
                      required
                      autoComplete="new-password"
                      value={field.value}
                      onChange={(e) => field.onChange(e.target.value)}
                      placeholder={field.placeholder}
                      className="pl-10 pr-10"
                    />
                    <button
                      type="button"
                      onClick={field.onToggle}
                      aria-label={field.visible ? `Hide ${field.label.toLowerCase()}` : `Show ${field.label.toLowerCase()}`}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
                    >
                      {field.visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              ))}

              <div className="pt-2">
                <Button type="submit" disabled={submitting} className="w-full" size="lg">
                  <UserPlus className="h-4 w-4" />
                  {submitting ? 'Creating Account...' : 'Register'}
                </Button>
              </div>
            </form>

            <GoogleAuthButton mode="register" disabled={submitting} onErrorMessage={setFormError} />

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
