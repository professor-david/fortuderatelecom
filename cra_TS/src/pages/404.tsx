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
import { PageNotFoundIllustration } from '../assets/illustrations';
// hooks
import { useSettings } from '../hooks/useSettings';

// ----------------------------------------------------------------------

// React layout is handled by route configuration

// ----------------------------------------------------------------------

export default function Page404() {
  const { general } = useSettings();

  return (
    <>
      <Helmet>
        <title> 404 Page Not Found  {general?.app_name ? `${general.app_name}` : ''}</title>
      </Helmet>

      <MotionContainer>
        <m.div variants={varBounce().in}>
          <Typography variant="h3" paragraph>
            Sorry, page not found!
          </Typography>
        </m.div>

        <m.div variants={varBounce().in}>
          <Typography sx={{ color: 'text.secondary' }}>
            Sorry, we couldn’t find the page you’re looking for. Perhaps you’ve mistyped the URL? Be
            sure to check your spelling.
          </Typography>
        </m.div>

        <m.div variants={varBounce().in}>
          <PageNotFoundIllustration
            sx={{
              height: 260,
              my: { xs: 5, sm: 10 },
            }}
          />
        </m.div>

        <Button component={Link} to="/" size="large" variant="contained">
          Go to Home
        </Button>
      </MotionContainer>
    </>
  );
}
