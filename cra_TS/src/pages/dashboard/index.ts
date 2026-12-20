import { useEffect } from 'react';
// react-router-dom
import { useNavigate, useLocation } from 'react-router-dom';
// config
import { PATH_AFTER_LOGIN } from '../../config-global';
// routes
import { PATH_DASHBOARD } from '../../routes/paths';

// ----------------------------------------------------------------------

export default function Index() {
  const navigate = useNavigate();
  const location = useLocation();
  const { pathname } = location;

  useEffect(() => {
    if (pathname === PATH_DASHBOARD.root) {
      navigate(PATH_AFTER_LOGIN, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    // Prefetch is handled by React Router automatically
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}
