import { useEffect } from 'react';
// next
import { useNavigate, useLocation } from 'react-router-dom';
// routes
import { PATH_DASHBOARD } from '../../../routes/paths';

// ----------------------------------------------------------------------

export default function Index() {
  const navigate = useNavigate();
  const location = useLocation();
  const { pathname } = location;

  useEffect(() => {
    if (pathname === PATH_DASHBOARD.user.root) {
      navigate(PATH_DASHBOARD.user.profile);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return null;
}
