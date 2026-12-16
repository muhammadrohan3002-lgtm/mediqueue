import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Spinner } from '../components/common/Spinner';

export function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Hold navigation until auth restoration completes so page reload keeps user signed in
  if (loading) {
    return <Spinner fullScreen label="Verifying your session..." />;
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}
