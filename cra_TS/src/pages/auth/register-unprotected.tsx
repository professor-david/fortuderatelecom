// react
import { Helmet } from 'react-helmet-async';
// sections
import Register from '../../sections/auth/Register';

// hooks
import { useSettings } from '../../hooks/useSettings';

// ----------------------------------------------------------------------

export default function RegisterUnprotectedPage() {
  const { general } = useSettings();

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - Register` : 'Register'}
        </title>
      </Helmet>

      <Register />
    </>
  );
}
