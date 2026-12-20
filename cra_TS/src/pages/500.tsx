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
import { SeverErrorIllustration } from '../assets/illustrations';

import { useSettings } from '../hooks/useSettings';
// ----------------------------------------------------------------------

// React layout is handled by route configuration
// compact layout 
// ----------------------------------------------------------------------

export default function Page500() {
  const { general } = useSettings();
  return (
    <>
      <Helmet>
        <title> 500 Internal Server Error | {general?.app_name ? `${general.app_name}` : '500'}</title>
      </Helmet>

      <MotionContainer>
        <m.div variants={varBounce().in}>
          <Typography variant="h3" paragraph>
            500 Internal Server Error
          </Typography>
        </m.div>

        <m.div variants={varBounce().in}>
          <Typography sx={{ color: 'text.secondary' }}>
            There was an error, please try again later.
          </Typography>
        </m.div>

        <m.div variants={varBounce().in}>
          <SeverErrorIllustration sx={{ height: 260, my: { xs: 5, sm: 10 } }} />
        </m.div>

        <Button component={Link} to="/" size="large" variant="contained">
          Go to Home
        </Button>
      </MotionContainer>
    </>
  );
}
