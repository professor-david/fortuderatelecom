// react
import { Helmet } from 'react-helmet-async';
// @mui
import { Container, Typography, Box, Stack, Paper } from '@mui/material';
// layouts
import MainLayout from '../layouts/main';
// hooks
import { useSettings } from '../hooks/useSettings';

// ----------------------------------------------------------------------

// Layout will be handled by routing

// ----------------------------------------------------------------------

export default function TermsConditionsPage() {
  const { general } = useSettings();
  const appName = general?.app_name || 'Terms & Conditions';

  return (
    <>
      <Helmet>
        <title>{`Terms & Conditions - ${appName}`}</title>
        <meta name="description" content={`Terms and Conditions for ${appName} - Read our service terms and user agreement`} />
      </Helmet>

      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Paper elevation={3} sx={{ p: 4 }}>
          <Stack spacing={4}>
            <Box textAlign="center">
              <Typography variant="h3" component="h1" gutterBottom>
                Terms & Conditions
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Last updated: {new Date().toLocaleDateString()}
              </Typography>
            </Box>

            <Stack spacing={3}>
              <Box>
                <Typography variant="h5" component="h2" gutterBottom>
                  1. Acceptance of Terms
                </Typography>
                <Typography variant="body1" paragraph>
                  By accessing and using {appName}, you accept and agree to be bound by the terms 
                  and provision of this agreement. If you do not agree to abide by the above, 
                  please do not use this service.
                </Typography>
              </Box>

              <Box>
                <Typography variant="h5" component="h2" gutterBottom>
                  2. Service Description
                </Typography>
                <Typography variant="body1" paragraph>
                  {appName} provides digital services including but not limited to:
                </Typography>
                <Typography component="ul" variant="body1" sx={{ pl: 2 }}>
                  <li>Mobile data and airtime top-up services</li>
                  <li>Cable TV subscription services</li>
                  <li>Electricity bill payment services</li>
                  <li>Educational result checking services</li>
                  <li>Social media marketing services</li>
                </Typography>
              </Box>

              <Box>
                <Typography variant="h5" component="h2" gutterBottom>
                  3. User Account and Registration
                </Typography>
                <Typography variant="body1" paragraph>
                  To use our services, you must:
                </Typography>
                <Typography component="ul" variant="body1" sx={{ pl: 2 }}>
                  <li>Provide accurate and complete registration information</li>
                  <li>Maintain the security of your account credentials</li>
                  <li>Be at least 18 years old or have parental consent</li>
                  <li>Use the service only for lawful purposes</li>
                </Typography>
              </Box>

              <Box>
                <Typography variant="h5" component="h2" gutterBottom>
                  4. Payment and Billing
                </Typography>
                <Typography variant="body1" paragraph>
                  Payment terms and conditions:
                </Typography>
                <Typography component="ul" variant="body1" sx={{ pl: 2 }}>
                  <li>All payments must be made in advance</li>
                  <li>Prices are subject to change without notice</li>
                  <li>Refunds are processed according to our refund policy</li>
                  <li>Failed transactions may take 24-48 hours to reverse</li>
                </Typography>
              </Box>

              <Box>
                <Typography variant="h5" component="h2" gutterBottom>
                  5. Service Availability
                </Typography>
                <Typography variant="body1" paragraph>
                  While we strive to provide uninterrupted service, we do not guarantee 100% uptime. 
                  Services may be temporarily unavailable due to maintenance, technical issues, or 
                  third-party provider limitations.
                </Typography>
              </Box>

              <Box>
                <Typography variant="h5" component="h2" gutterBottom>
                  6. User Responsibilities
                </Typography>
                <Typography variant="body1" paragraph>
                  Users are responsible for:
                </Typography>
                <Typography component="ul" variant="body1" sx={{ pl: 2 }}>
                  <li>Providing accurate transaction details</li>
                  <li>Verifying recipient information before transactions</li>
                  <li>Reporting any unauthorized account access immediately</li>
                  <li>Complying with all applicable laws and regulations</li>
                </Typography>
              </Box>

              <Box>
                <Typography variant="h5" component="h2" gutterBottom>
                  7. Prohibited Activities
                </Typography>
                <Typography variant="body1" paragraph>
                  Users may not:
                </Typography>
                <Typography component="ul" variant="body1" sx={{ pl: 2 }}>
                  <li>Use the service for fraudulent or illegal activities</li>
                  <li>Attempt to hack or compromise system security</li>
                  <li>Share account credentials with unauthorized parties</li>
                  <li>Use automated systems to abuse our services</li>
                </Typography>
              </Box>

              <Box>
                <Typography variant="h5" component="h2" gutterBottom>
                  8. Limitation of Liability
                </Typography>
                <Typography variant="body1" paragraph>
                  {appName} shall not be liable for any indirect, incidental, special, or consequential 
                  damages resulting from the use or inability to use our services, even if we have been 
                  advised of the possibility of such damages.
                </Typography>
              </Box>

              <Box>
                <Typography variant="h5" component="h2" gutterBottom>
                  9. Termination
                </Typography>
                <Typography variant="body1" paragraph>
                  We reserve the right to terminate or suspend your account at any time for violation 
                  of these terms or for any other reason deemed necessary for the protection of our 
                  service and other users.
                </Typography>
              </Box>

              <Box>
                <Typography variant="h5" component="h2" gutterBottom>
                  10. Changes to Terms
                </Typography>
                <Typography variant="body1" paragraph>
                  We reserve the right to modify these terms at any time. Changes will be effective 
                  immediately upon posting. Your continued use of the service constitutes acceptance 
                  of the modified terms.
                </Typography>
              </Box>

              <Box>
                <Typography variant="h5" component="h2" gutterBottom>
                  11. Contact Information
                </Typography>
                <Typography variant="body1" paragraph>
                  For questions about these Terms & Conditions, please contact us at:
                </Typography>
                <Typography variant="body1">
                  Email: {general?.app_email}<br />
                  Phone: {general?.app_phone}<br />
                  Address: {general?.app_address} 
                </Typography>
              </Box>
            </Stack>
          </Stack>
        </Paper>
      </Container>
    </>
  );
}
