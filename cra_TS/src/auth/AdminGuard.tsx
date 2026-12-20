import { ReactNode, useEffect, useState } from 'react';
// react-router-dom
import { useNavigate, useLocation } from 'react-router-dom';
// auth
import { useAuthContext } from './useAuthContext';
// routes
import { PATH_DASHBOARD } from '../routes/paths';
// components
import LoadingScreen from '../components/loading-screen';
// sections
import AdminLogin from '../sections/auth/AdminLogin';

// ----------------------------------------------------------------------

type Props = {
  children: ReactNode;
};

export default function AdminGuard({ children }: Props) {
  const { user, isAuthenticated, isInitialized } = useAuthContext();
  const navigate = useNavigate();
  const location = useLocation();
  const [requestedLocation, setRequestedLocation] = useState<string | null>(null);

  useEffect(() => {
    if (requestedLocation && isAuthenticated && user?.type === 'ADMIN') {
      navigate(requestedLocation);
      setRequestedLocation(null);
    }
  }, [isAuthenticated, user, navigate, requestedLocation]);

  if (!isInitialized) {
    return <LoadingScreen />;
  }

  if (!isAuthenticated) {
    // Store the current location for redirect after login
    if (location.pathname !== requestedLocation) {
      setRequestedLocation(location.pathname);
    }
    return <AdminLogin />;
  }

  if (user?.type !== 'ADMIN') {
    // Redirect non-admin users to permission denied page
    navigate('/dashboard/permission-denied');
    return null;
  }

  return <>{children}</>;
}
