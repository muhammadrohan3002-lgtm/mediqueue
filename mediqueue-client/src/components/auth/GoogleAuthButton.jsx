import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { getErrorMessage } from '../../lib/api';

const googleClientId = (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim();

export function GoogleAuthButton({ mode = 'login', disabled = false, onErrorMessage }) {
  const { registerWithGoogle, loginWithGoogle } = useAuth();
  const { theme } = useTheme();
  const navigate = useNavigate();
  const wrapperRef = useRef(null);
  const [buttonWidth, setButtonWidth] = useState(320);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;

    const updateWidth = () => {
      const next = Math.min(Math.max(Math.floor(el.clientWidth), 220), 400);
      setButtonWidth(next);
    };

    updateWidth();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleSuccess = async (credentialResponse) => {
    const credential = credentialResponse?.credential;
    if (!credential) {
      const msg = 'Google did not return an ID token. Please try again.';
      onErrorMessage?.(msg);
      toast.error(msg);
      return;
    }

    onErrorMessage?.('');
    setGoogleSubmitting(true);
    try {
      if (mode === 'register') {
        await registerWithGoogle(credential);
        toast.success('Registration successful! Please log in to continue.');
        navigate('/login', { replace: true });
      } else {
        await loginWithGoogle(credential);
        toast.success('Signed in with Google successfully!');
        navigate('/', { replace: true });
      }
    } catch (err) {
      const msg = getErrorMessage(err, 'Google authentication failed. Please try again.');
      onErrorMessage?.(msg);
      toast.error(msg);
    } finally {
      setGoogleSubmitting(false);
    }
  };

  const handleError = () => {
    const msg = 'Google sign-in could not be completed. Please try again.';
    onErrorMessage?.(msg);
    toast.error(msg);
  };

  return (
    <div className="mt-6">
      <div className="relative mb-5">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-slate-200 dark:border-slate-800" />
        </div>
        <div className="relative flex justify-center text-xs uppercase tracking-wider">
          <span className="bg-white dark:bg-slate-900 px-3 text-slate-400">Or continue with</span>
        </div>
      </div>

      {!googleClientId ? (
        <p className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 px-3 py-2.5 text-center text-xs text-slate-500 dark:text-slate-400">
          Google Sign-In requires <code className="font-mono">VITE_GOOGLE_CLIENT_ID</code> in <code className="font-mono">.env</code>.
        </p>
      ) : (
        <div className="space-y-2.5" ref={wrapperRef}>
          <div
            className={`flex justify-center transition-opacity ${
              disabled || googleSubmitting ? 'pointer-events-none opacity-60' : ''
            }`}
          >
            <GoogleLogin
              onSuccess={handleSuccess}
              onError={handleError}
              text="continue_with"
              theme={theme === 'dark' ? 'filled_black' : 'outline'}
              size="large"
              shape="rectangular"
              logo_alignment="center"
              width={buttonWidth}
            />
          </div>
          {googleSubmitting && (
            <p className="flex items-center justify-center gap-1.5 text-xs font-medium text-brand-600 dark:text-brand-400">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Verifying Google account...
            </p>
          )}
        </div>
      )}
    </div>
  );
}
