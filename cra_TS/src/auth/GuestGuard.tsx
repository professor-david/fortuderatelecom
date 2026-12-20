import { useEffect } from 'react';
// react-router-dom
import { useNavigate } from 'react-router-dom';
// routes
import { PATH_DASHBOARD } from '../routes/paths';
// components
import LoadingScreen from '../components/loading-screen';
//
import { useAuthContext } from './useAuthContext';

// ----------------------------------------------------------------------

type GuestGuardProps = {
  children: React.ReactNode;
};

export default function GuestGuard({ children }: GuestGuardProps) {
  const navigate = useNavigate();

  const { isAuthenticated, isInitialized } = useAuthContext();

  useEffect(() => {
    console.log('GuestGuard: isAuthenticated =', isAuthenticated); // Debug log
    if (isAuthenticated) {
      console.log('GuestGuard: Redirecting to dashboard'); // Debug log
      navigate(PATH_DASHBOARD.root);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  if (isInitialized === isAuthenticated) {
    return <LoadingScreen />;
  }

  return <> {children} </>;
}
