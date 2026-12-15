import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Spinner } from '../components/common/Spinner';

export function GuestRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <Spinner fullScreen label="Checking your session..." />;
  }

  if (user) {
    return <Navigate to="/" replace />;
  }

  return children;
}
