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

export default function PrivacyPolicyPage() {
  const { general } = useSettings();
  const appName = general?.app_name || 'fortuderatelecom';

  return (
    <>
      <Helmet>
        <title>{`Privacy Policy - ${appName}`}</title>
        <meta name="description" content={`Privacy Policy for ${appName} - Learn how we protect your personal information`} />
      </Helmet>

      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Paper elevation={3} sx={{ p: 4 }}>
          <Stack spacing={4}>
            <Box textAlign="center">
              <Typography variant="h3" component="h1" gutterBottom>
                Privacy Policy
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Last updated: {new Date().toLocaleDateString()}
              </Typography>
            </Box>

            <Stack spacing={3}>
              <Box>
                <Typography variant="h5" component="h2" gutterBottom>
                  1. Information We Collect
                </Typography>
                <Typography variant="body1" paragraph>
                  We collect information you provide directly to us, such as when you create an account,
                  make a purchase, or contact us for support. This may include:
                </Typography>
                <Typography component="ul" variant="body1" sx={{ pl: 2 }}>
                  <li>Personal information (name, email address, phone number)</li>
                  <li>Account credentials (username, password)</li>
                  <li>Transaction information and payment details</li>
                  <li>Communication preferences</li>
                </Typography>
              </Box>

              <Box>
                <Typography variant="h5" component="h2" gutterBottom>
                  2. How We Use Your Information
                </Typography>
                <Typography variant="body1" paragraph>
                  We use the information we collect to:
                </Typography>
                <Typography component="ul" variant="body1" sx={{ pl: 2 }}>
                  <li>Provide, maintain, and improve our services</li>
                  <li>Process transactions and send related information</li>
                  <li>Send technical notices and support messages</li>
                  <li>Respond to your comments and questions</li>
                  <li>Prevent fraud and enhance security</li>
                </Typography>
              </Box>

              <Box>
                <Typography variant="h5" component="h2" gutterBottom>
                  3. Information Sharing
                </Typography>
                <Typography variant="body1" paragraph>
                  We do not sell, trade, or otherwise transfer your personal information to third parties
                  without your consent, except as described in this policy. We may share information:
                </Typography>
                <Typography component="ul" variant="body1" sx={{ pl: 2 }}>
                  <li>With service providers who assist in our operations</li>
                  <li>To comply with legal obligations</li>
                  <li>To protect our rights and prevent fraud</li>
                  <li>In connection with a business transfer</li>
                </Typography>
              </Box>

              <Box>
                <Typography variant="h5" component="h2" gutterBottom>
                  4. Data Security
                </Typography>
                <Typography variant="body1" paragraph>
                  We implement appropriate security measures to protect your personal information against
                  unauthorized access, alteration, disclosure, or destruction. However, no method of
                  transmission over the internet is 100% secure.
                </Typography>
              </Box>

              <Box>
                <Typography variant="h5" component="h2" gutterBottom>
                  5. Your Rights
                </Typography>
                <Typography variant="body1" paragraph>
                  You have the right to:
                </Typography>
                <Typography component="ul" variant="body1" sx={{ pl: 2 }}>
                  <li>Access and update your personal information</li>
                  <li>Request deletion of your account and data</li>
                  <li>Opt out of marketing communications</li>
                  <li>Request a copy of your data</li>
                </Typography>
              </Box>

              <Box>
                <Typography variant="h5" component="h2" gutterBottom>
                  6. Cookies and Tracking
                </Typography>
                <Typography variant="body1" paragraph>
                  We use cookies and similar technologies to enhance your experience, analyze usage,
                  and assist in our marketing efforts. You can control cookie settings through your
                  browser preferences.
                </Typography>
              </Box>

              <Box>
                <Typography variant="h5" component="h2" gutterBottom>
                  7. Changes to This Policy
                </Typography>
                <Typography variant="body1" paragraph>
                  We may update this Privacy Policy from time to time. We will notify you of any
                  changes by posting the new policy on this page and updating the "Last updated" date.
                </Typography>
              </Box>

              <Box>
                <Typography variant="h5" component="h2" gutterBottom>
                  8. Contact Us
                </Typography>
                <Typography variant="body1" paragraph>
                  If you have any questions about this Privacy Policy, please contact us at:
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
