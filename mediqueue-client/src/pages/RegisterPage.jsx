import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, Mail, User, UserPlus } from 'lucide-react';
import { useDynamicTitle } from '../components/common/DynamicTitle';
import { Card, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input, Label } from '../components/ui/Input';

export function RegisterPage() {
  useDynamicTitle('Register');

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

            <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
              <div>
                <Label htmlFor="register-name">Full Name</Label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <Input
                    id="register-name"
                    type="text"
                    autoComplete="name"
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
                    autoComplete="email"
                    placeholder="you@example.com"
                    className="pl-10"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="register-password">Password</Label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <Input
                    id="register-password"
                    type="password"
                    autoComplete="new-password"
                    placeholder="Create a password"
                    className="pl-10"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="register-confirm-password">Confirm Password</Label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <Input
                    id="register-confirm-password"
                    type="password"
                    autoComplete="new-password"
                    placeholder="Confirm your password"
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="pt-2">
                <Button type="button" className="w-full" size="lg">
                  <UserPlus className="h-4 w-4" />
                  Register
                </Button>
              </div>
            </form>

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
