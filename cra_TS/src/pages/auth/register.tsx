// react
import { Helmet } from 'react-helmet-async';
// hooks
import { useSettings } from '../../hooks/useSettings';
// auth
import GuestGuard from '../../auth/GuestGuard';
// sections
import Register from '../../sections/auth/Register';

// ----------------------------------------------------------------------

export default function RegisterPage() {
  const { general } = useSettings();

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - Register` : 'Register'}
        </title>
      </Helmet>

      <GuestGuard>
        <Register />
      </GuestGuard>
    </>
  );
}
