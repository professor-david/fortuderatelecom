import { m } from 'framer-motion';
// react-helmet-async
import { Helmet } from 'react-helmet-async';
// react-router-dom
import { Link } from 'react-router-dom';
// @mui
import { Button, Typography } from '@mui/material';
// layouts
import CompactLayout from '../layouts/compact';
// components
import { MotionContainer, varBounce } from '../components/animate';
// assets
import { ForbiddenIllustration } from '../assets/illustrations';

import { useSettings } from '../hooks/useSettings';
// ----------------------------------------------------------------------

// React layout is handled by route configuration

// ----------------------------------------------------------------------

export default function Page403() {
  const { general } = useSettings();
  return (
    <>
      <Helmet>
        <title> 403 Forbidden |  {general?.app_name ? `${general.app_name} - No Permission` : 'No Permission'} </title>
      </Helmet>

      <MotionContainer>
        <m.div variants={varBounce().in}>
          <Typography variant="h3" paragraph>
            No permission
          </Typography>
        </m.div>

        <m.div variants={varBounce().in}>
          <Typography sx={{ color: 'text.secondary' }}>
            The page you&apos;re trying access has restricted access.
            <br />
            Please refer to your system administrator
          </Typography>
        </m.div>

        <m.div variants={varBounce().in}>
          <ForbiddenIllustration sx={{ height: 260, my: { xs: 5, sm: 10 } }} />
        </m.div>

        <Button component={Link} to="/" size="large" variant="contained">
          Go to Home
        </Button>
      </MotionContainer>
    </>
  );
}
