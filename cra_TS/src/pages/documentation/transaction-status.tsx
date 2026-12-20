import { Helmet } from 'react-helmet-async';
// @mui
import {
  Typography,
  Box,
  Card,
  Container,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Alert,
  IconButton,
  Tooltip,
  Stack,
  Divider,
  Chip,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
// hooks
import { useSettings } from '../../hooks/useSettings';
import useResponsive from '../../hooks/useResponsive';
// auth
import { useAuthContext } from '../../auth/useAuthContext';
// settings
import { useSettingsContext } from '../../components/settings';
// components
import { useSnackbar } from '../../components/snackbar';
import CustomBreadcrumbs from '../../components/custom-breadcrumbs';
import Iconify from '../../components/iconify';
// routes
import { PATH_DASHBOARD } from '../../routes/paths';

// ----------------------------------------------------------------------

export default function TransactionStatusDocumentationPage() {
  const theme = useTheme();
  const { general } = useSettings();
  const { user } = useAuthContext();
  const { themeStretch } = useSettingsContext();
  const { enqueueSnackbar } = useSnackbar();
  const isMobile = useResponsive('down', 'md');
  const isSmallMobile = useResponsive('down', 'sm');
  const isExtraSmall = useResponsive('down', 480);

  const appName = general?.app_name || 'API';
  const baseUrl = process.env.REACT_APP_HOST_API_KEY || '';
  const sampleToken = user?.apikey || 'your_api_token_here';
  const sampleRequestId = 'Data_12345678900';
  const endpointUrl = `${baseUrl}/api/transaction/status?request-id=${sampleRequestId}`;
  const rowAltBg = alpha(theme.palette.primary.main, 0.08);

  const paramsJson = `{
  "request-id": "${sampleRequestId}"
}`;

  const phpSample = `$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, '${endpointUrl}');
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
$headers = [
    "Authorization: Token ${sampleToken}",
    'Content-Type: application/json'
];
curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
$response = curl_exec($ch);
curl_close($ch);`;

  const successResponse = `{
  "status": "success",
  "request-id": "${sampleRequestId}",
  "message": "You have successfully purchased MTN 1GB to 08012345678",
  "amount": 250,
  "oldbal": "110225",
  "newbal": "109975",
  "service": "data",
  "date": "08-Oct-2026 06:30:00 PM"
}`;

  const processResponse = `{
  "status": "process",
  "request-id": "${sampleRequestId}",
  "message": "Transaction on process MTN 1GB to 08012345678",
  "amount": 250,
  "oldbal": "110225",
  "newbal": "109975",
  "service": "data",
  "date": "08-Oct-2026 06:30:00 PM"
}`;

  const failResponse = `{
  "status": "fail",
  "request-id": "${sampleRequestId}",
  "message": "Transaction fail MTN 1GB to 08012345678",
  "amount": 250,
  "oldbal": "110225",
  "newbal": "110225",
  "service": "data",
  "date": "08-Oct-2026 06:30:00 PM"
}`;

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      enqueueSnackbar('Copied to clipboard', { variant: 'success' });
    } catch (err) {
      enqueueSnackbar('Failed to copy', { variant: 'error' });
    }
  };

  const CodeBlock = ({ code, label }: { code: string; label?: string }) => (
    <Box
      sx={{
        position: 'relative',
        bgcolor: '#1e2430',
        borderRadius: 2,
        overflow: 'hidden',
      }}
    >
      {label && (
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          sx={{ px: 2, py: 1, borderBottom: '1px solid', borderColor: 'rgba(255,255,255,0.08)' }}
        >
          <Typography variant="caption" sx={{ color: 'grey.400' }}>
            {label}
          </Typography>
          <Tooltip title="Copy">
            <IconButton size="small" onClick={() => handleCopyCode(code)} sx={{ color: 'grey.300' }}>
              <Iconify icon="eva:copy-outline" width={16} />
            </IconButton>
          </Tooltip>
        </Stack>
      )}
      {!label && (
        <Tooltip title="Copy">
          <IconButton
            size="small"
            onClick={() => handleCopyCode(code)}
            sx={{ position: 'absolute', top: 8, right: 8, color: 'grey.300', zIndex: 1 }}
          >
            <Iconify icon="eva:copy-outline" width={16} />
          </IconButton>
        </Tooltip>
      )}
      <Box
        sx={{
          p: isSmallMobile ? 1.5 : 2.5,
          color: '#e8eaed',
          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
          fontSize: isSmallMobile ? '0.8rem' : '0.9rem',
          overflowX: 'auto',
        }}
      >
        <pre style={{ margin: 0, whiteSpace: 'pre' }}>{code}</pre>
      </Box>
    </Box>
  );

  return (
    <>
      <Helmet>
        <title>{`${appName} — Transaction Status API`}</title>
      </Helmet>

      <Container
        disableGutters={isMobile}
        maxWidth={themeStretch ? false : isMobile ? false : 'lg'}
        sx={{
          px: isExtraSmall ? 1.5 : isSmallMobile ? 2 : 3,
          py: isExtraSmall ? 1.5 : 3,
          width: '100%',
        }}
      >
        <CustomBreadcrumbs
          heading="Transaction Status API"
          links={[
            { name: 'Dashboard', href: PATH_DASHBOARD.root },
            { name: 'Documentation', href: '/documentation' },
            { name: 'Transaction Status' },
          ]}
          sx={{ mb: 2 }}
        />

        <Typography sx={{ color: 'text.secondary', mb: 2.5, lineHeight: 1.7, maxWidth: 720 }}>
          Check the status of any transaction you previously submitted using your unique{' '}
          <strong>request-id</strong>. Works for data, airtime, cable, electricity, exam, bulk SMS,
          data card, recharge card, and other services on <strong>{appName}</strong>.
        </Typography>

        <Alert severity="info" sx={{ mb: 3, borderRadius: 1.5 }}>
          Authenticate with your API key. Use the same request-id you sent at purchase. Only your
          own transactions can be retrieved.
        </Alert>

        <Box sx={{ mb: 4 }}>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
            <Iconify icon="eva:globe-outline" width={20} sx={{ color: 'text.secondary' }} />
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              Available Parameters
            </Typography>
          </Stack>
          <Typography sx={{ color: 'text.secondary', mb: 2, lineHeight: 1.7 }}>
            Pass the following as a query parameter on the GET request:
          </Typography>
          <CodeBlock code={paramsJson} />
        </Box>

        <Typography variant="h5" sx={{ fontWeight: 700, mb: 2 }}>
          Status Values
        </Typography>

        <Card
          sx={{
            mb: 4,
            borderRadius: 2,
            boxShadow: theme.customShadows?.card || theme.shadows[2],
            overflow: 'hidden',
          }}
        >
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700 }}>status</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Meaning</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                <TableRow>
                  <TableCell>
                    <Chip label="success" size="small" color="success" />
                  </TableCell>
                  <TableCell>Transaction completed successfully</TableCell>
                </TableRow>
                <TableRow sx={{ bgcolor: rowAltBg }}>
                  <TableCell>
                    <Chip label="process" size="small" color="warning" />
                  </TableCell>
                  <TableCell>Transaction still processing</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>
                    <Chip label="fail" size="small" color="error" />
                  </TableCell>
                  <TableCell>Transaction failed (may have been refunded)</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        </Card>

        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
          <Iconify icon="solar:magnifer-bold-duotone" width={22} sx={{ color: 'text.primary' }} />
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            Check Transaction Status
          </Typography>
        </Stack>
        <Typography sx={{ color: 'text.secondary', mb: 2, lineHeight: 1.7 }}>
          To look up a transaction, make a GET request to:
        </Typography>

        <Box
          sx={{
            p: 1.75,
            mb: 2.5,
            borderRadius: 1.5,
            bgcolor: '#1e2430',
            color: '#e8eaed',
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
            fontSize: isSmallMobile ? '0.8rem' : '0.9rem',
            overflowX: 'auto',
          }}
        >
          {endpointUrl}
        </Box>

        <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1.25 }}>
          Code Sample
        </Typography>
        <Box sx={{ mb: 2.5 }}>
          <CodeBlock code={phpSample} label="PHP · cURL" />
        </Box>

        <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1.25 }}>
          Expected Response (Success)
        </Typography>
        <Box sx={{ mb: 2.5 }}>
          <CodeBlock code={successResponse} label="JSON" />
        </Box>

        <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1.25 }}>
          Expected Response (Processing)
        </Typography>
        <Box sx={{ mb: 2.5 }}>
          <CodeBlock code={processResponse} label="JSON" />
        </Box>

        <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1.25 }}>
          Expected Response (Failed)
        </Typography>
        <Box sx={{ mb: 2 }}>
          <CodeBlock code={failResponse} label="JSON" />
        </Box>

        <Divider sx={{ my: 3 }} />

        <Typography sx={{ color: 'text.secondary', lineHeight: 1.7 }}>
          For assistance with API integration, please contact support
          {general?.app_email ? (
            <>
              {' '}
              at{' '}
              <Box
                component="a"
                href={`mailto:${general.app_email}`}
                sx={{ color: 'primary.main', fontWeight: 600, textDecoration: 'none' }}
              >
                {general.app_email}
              </Box>
            </>
          ) : (
            '.'
          )}
        </Typography>
      </Container>
    </>
  );
}
