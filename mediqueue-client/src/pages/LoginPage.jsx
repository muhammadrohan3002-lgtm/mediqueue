import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, LogIn, Mail } from 'lucide-react';
import { useDynamicTitle } from '../components/common/DynamicTitle';
import { Card, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input, Label } from '../components/ui/Input';

export function LoginPage() {
  useDynamicTitle('Login');

  return (
    <section className="mx-auto max-w-md px-4 py-12 sm:py-20">
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
        <Card className="shadow-xl">
          <CardContent className="p-7 sm:p-8">
            <div className="text-center mb-7">
              <span className="inline-block text-xs font-bold uppercase tracking-widest text-brand-600 dark:text-brand-400">
                Welcome Back
              </span>
              <h1 className="mt-2 font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                Login to MediQueue
              </h1>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                Sign in to access your tutor listings and booked learning sessions.
              </p>
            </div>

            <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
              <div>
                <Label htmlFor="login-email">Email</Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <Input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    className="pl-10"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="login-password">Password</Label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <Input
                    id="login-password"
                    type="password"
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="pt-2">
                <Button type="button" className="w-full" size="lg">
                  <LogIn className="h-4 w-4" />
                  Login
                </Button>
              </div>
            </form>

            <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
              Don&apos;t have an account?{' '}
              <Link to="/register" className="font-semibold text-brand-600 dark:text-brand-400 hover:underline">
                Register here
              </Link>
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </section>
  );
}
