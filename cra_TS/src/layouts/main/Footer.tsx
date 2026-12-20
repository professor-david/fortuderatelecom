import { Link as RouterLink, useLocation } from 'react-router-dom';
// @mui
import { Box, Grid, Link, Stack, Divider, Container, Typography, IconButton } from '@mui/material';
// routes
import { PATH_PAGE } from '../../routes/paths';
// hooks
import { useSettings } from '../../hooks/useSettings';
// components
import Logo from '../../components/logo';
import Iconify from '../../components/iconify';

// ----------------------------------------------------------------------

const LINKS = [
  {
    headline: 'Useful Links',
    children: [
      { name: 'Home', href: '/' },
      { name: 'About us', href: '#' },
      { name: 'Documentation', href: '/documentation' },
    ],
  },
  {
    headline: 'Help & Support',
    children: [
      { name: 'FAQs', href: '#' },
      { name: 'Support', href: '#' },
    ],
  },
  {
    headline: 'Legal',
    children: [
      { name: 'Terms and Conditions', href: '/terms-conditions' },
      { name: 'Privacy Policy', href: '/privacy-policy' },
    ],
  },
];

// ----------------------------------------------------------------------

export default function Footer() {
  const { pathname } = useLocation();
  const { general } = useSettings();

  const isHome = pathname === '/';

  const simpleFooter = (
    <Box
      component="footer"
      sx={{
        py: 5,
        textAlign: 'center',
        position: 'relative',
        bgcolor: 'background.default',
      }}
    >
      <Container>
        <Typography variant="h4" sx={{ mb: 1, fontWeight: 'bold', color: 'primary.main' }}>
          {general?.app_name || ''}
        </Typography>
        <Typography variant="body2" sx={{ mb: 2 }}>
          {general?.app_name || ''}, managed by Mavislab Limited, is a robust bill payment platform that facilitates seamless transactions through partnerships with CBN-licensed banks and financial institutions.
        </Typography>


      </Container>
    </Box>
  );

  const mainFooter = (
    <Box
      component="footer"
      sx={{
        position: 'relative',
        bgcolor: 'background.default',
      }}
    >
      <Divider />

      <Container sx={{ pt: 10 }}>
        <Grid
          container
          justifyContent={{
            xs: 'center',
            md: 'space-between',
          }}
          sx={{
            textAlign: {
              xs: 'center',
              md: 'left',
            },
          }}
        >
          <Grid item xs={12} sx={{ mb: 3 }}>
            <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
              {general?.app_name || ''}
            </Typography>
          </Grid>

          <Grid item xs={8} md={3}>
            <Typography variant="body2" sx={{ pr: { md: 5 }, mb: 3 }}>
              {general?.app_name || ''}, managed by Mavislab Limited, is a robust bill payment platform that facilitates seamless transactions through partnerships with CBN-licensed banks and financial institutions.
            </Typography>
            <Stack spacing={1} sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary">
                {general?.app_email || ''}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {general?.app_phone || ''}
              </Typography>
            </Stack>

            <Stack
              spacing={1}
              direction="row"
              justifyContent={{ xs: 'center', md: 'flex-start' }}
              sx={{
                mt: 2,
                mb: { xs: 5, md: 0 },
              }}
            >
              <IconButton component={Link} href={general?.facebook || ''} target="_blank">
                <Iconify icon="eva:facebook-fill" />
              </IconButton>
              <IconButton component={Link} href={general?.tiktok || ''} target="_blank">
                <Iconify icon="simple-icons:tiktok" />
              </IconButton>
              <IconButton component={Link} href={general?.instagram || ''} target="_blank">
                <Iconify icon="simple-icons:instagram" />
              </IconButton>
            </Stack>
          </Grid>

          <Grid item xs={12} md={7}>
            <Stack
              spacing={5}
              justifyContent="space-between"
              direction={{ xs: 'column', md: 'row' }}
            >
              {LINKS.map((list) => (
                <Stack
                  key={list.headline}
                  spacing={2}
                  alignItems={{ xs: 'center', md: 'flex-start' }}
                >
                  <Typography component="div" variant="overline">
                    {list.headline}
                  </Typography>

                  {list.children.map((link) => (
                    <Link
                      key={link.name}
                      component={RouterLink}
                      to={link.href}
                      color="inherit"
                      variant="body2"
                    >
                      {link.name}
                    </Link>
                  ))}
                </Stack>
              ))}
            </Stack>
          </Grid>
        </Grid>

        <Typography
          variant="caption"
          component="div"
          sx={{
            mt: 10,
            pb: 5,
            textAlign: { xs: 'center', md: 'left' },
          }}
        >
          © Copyrights  - {new Date().getFullYear()}. All rights reserved.
          <br />
          Developed by &nbsp;
          <Link href="https://wa.me/+2348061763869" sx={{ color: 'primary.main', textDecoration: 'underline' }}>
            mavislab
          </Link>
        </Typography>
      </Container>
    </Box>
  );

  return isHome ? simpleFooter : mainFooter;
}
