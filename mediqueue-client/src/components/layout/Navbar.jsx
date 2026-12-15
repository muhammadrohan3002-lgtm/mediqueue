import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { BookOpenCheck, LogOut, Menu, Moon, Sun, User, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { Button } from '../ui/Button';
import { cn } from '../../lib/utils';

function UserIdentity({ user, iconClassName, className }) {
  const [imgError, setImgError] = useState(false);

  return (
    <span className={className}>
      {user.photoURL && !imgError ? (
        <img
          src={user.photoURL}
          alt={user.name || 'User'}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="h-5 w-5 rounded-full object-cover shrink-0"
        />
      ) : (
        <User className={iconClassName} />
      )}
      <span className="truncate">{user.name || user.email}</span>
    </span>
  );
}

export function Navbar() {
  const { user, logoutUser } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logoutUser();
    setMobileOpen(false);
    toast.success('Signed out of MediQueue successfully.');
    navigate('/login');
  };

  const navLinkClass = ({ isActive }) =>
    cn(
      'px-3 py-2 rounded-xl text-sm font-medium transition-colors',
      isActive
        ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/70 dark:text-brand-300 font-semibold'
        : 'text-slate-600 dark:text-slate-300 hover:text-brand-600 dark:hover:text-brand-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/70'
    );

  const navItems = [
    { to: '/', label: 'Home' },
    { to: '/tutors', label: 'Tutors' },
    { to: '/add-tutor', label: 'Add Tutor' },
    { to: '/my-tutors', label: 'My Tutors' },
    { to: '/my-bookings', label: 'My Booked Sessions' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/85 dark:bg-slate-950/85 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Logo / Website Name */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-sm shadow-brand-600/30">
              <BookOpenCheck className="h-5 w-5" />
            </span>
            <span className="brand-wordmark">
              Medi<span className="text-brand-600 dark:text-brand-400">Queue</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
            {navItems.map((item) => (
              <NavLink key={item.to} to={item.to} className={navLinkClass} end={item.to === '/'}>
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Right Controls: Theme Toggle + Auth Links + Mobile Menu */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
            </button>

            {!user ? (
              <div className="hidden sm:flex items-center gap-2">
                <Link to="/login">
                  <Button variant="outline" size="sm">
                    Login
                  </Button>
                </Link>
                <Link to="/register">
                  <Button size="sm">Register</Button>
                </Link>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2.5">
                <UserIdentity
                  user={user}
                  iconClassName="h-3.5 w-3.5 text-brand-600 dark:text-brand-400 shrink-0"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-sm font-medium text-slate-700 dark:text-slate-200 max-w-[180px]"
                />
                <Button variant="outline" size="sm" onClick={handleLogout}>
                  <LogOut className="h-4 w-4" />
                  Logout
                </Button>
              </div>
            )}

            {/* Mobile Hamburger Button */}
            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label="Toggle navigation menu"
              className="lg:hidden flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 py-4 space-y-2">
            <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={navLinkClass}
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>

            {!user ? (
              <div className="flex gap-2 pt-2 border-t border-slate-200 dark:border-slate-800 sm:hidden">
                <Link to="/login" onClick={() => setMobileOpen(false)} className="flex-1">
                  <Button variant="outline" className="w-full">
                    Login
                  </Button>
                </Link>
                <Link to="/register" onClick={() => setMobileOpen(false)} className="flex-1">
                  <Button className="w-full">Register</Button>
                </Link>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-800 sm:hidden">
                <UserIdentity
                  user={user}
                  iconClassName="h-4 w-4 text-brand-600 dark:text-brand-400 shrink-0"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-200 truncate"
                />
                <Button variant="outline" size="sm" onClick={handleLogout}>
                  <LogOut className="h-4 w-4" />
                  Logout
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
