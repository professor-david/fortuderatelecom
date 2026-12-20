// react-helmet-async
import { Helmet } from 'react-helmet-async';
// hooks
import { useSettings } from '../../hooks/useSettings';
// auth
import GuestGuard from '../../auth/GuestGuard';
// sections
import Login from '../../sections/auth/Login';
// import Login from '../../sections/auth/LoginAuth0';

// ----------------------------------------------------------------------

export default function LoginPage() {
  const { general } = useSettings();

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - Login` : 'Login'}
        </title>
      </Helmet>

      <GuestGuard>
        <Login />
      </GuestGuard>
    </>
  );
}
