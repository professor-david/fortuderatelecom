import { Helmet } from 'react-helmet-async';
import { Link as RouterLink } from 'react-router-dom';
// @mui
import {
  Typography,
  Box,
  Card,
  CardContent,
  Container,
  IconButton,
  Tooltip,
  Stack,
  Button,
  Divider,
  Grid,
} from '@mui/material';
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

const DOC_LINKS = [
  { title: 'Buy Data', path: '/documentation/data', icon: 'solar:wi-fi-router-bold-duotone', hint: 'Data bundles' },
  { title: 'Buy Airtime', path: '/documentation/airtime', icon: 'solar:smartphone-bold-duotone', hint: 'VTU top-up' },
  { title: 'Buy Cable', path: '/documentation/cable', icon: 'solar:tv-bold-duotone', hint: 'TV subscriptions' },
  { title: 'IUC Verify', path: '/documentation/iuc-verification', icon: 'solar:shield-check-bold-duotone', hint: 'Cable decode' },
  { title: 'Meter Verify', path: '/documentation/meter-verification', icon: 'solar:electric-refueling-bold-duotone', hint: 'Meter check' },
  { title: 'Electricity', path: '/documentation/electricity', icon: 'solar:bolt-bold-duotone', hint: 'Disco bills' },
  { title: 'Result Checker', path: '/documentation/result-checker', icon: 'solar:diploma-verified-bold-duotone', hint: 'Exam pins' },
  { title: 'Bulk SMS', path: '/documentation/bulk-sms', icon: 'solar:chat-round-dots-bold-duotone', hint: 'SMS API' },
  { title: 'Data Card', path: '/documentation/data-card', icon: 'solar:card-bold-duotone', hint: 'PIN cards' },
  { title: 'Recharge Card', path: '/documentation/recharge-card', icon: 'solar:card-transfer-bold-duotone', hint: 'Airtime PINs' },
  { title: 'Txn Status', path: '/documentation/transaction-status', icon: 'solar:magnifer-bold-duotone', hint: 'Lookup by request-id' },
  { title: 'Webhook', path: '/documentation/webhook', icon: 'solar:link-round-bold-duotone', hint: 'Callbacks' },
];

// ----------------------------------------------------------------------

export default function DocumentationPage() {
  const { general } = useSettings();
  const { user } = useAuthContext();
  const { themeStretch } = useSettingsContext();
  const { enqueueSnackbar } = useSnackbar();
  const isMobile = useResponsive('down', 'md');
  const isSmallMobile = useResponsive('down', 'sm');
  const isExtraSmall = useResponsive('down', 480);

  const appName = general?.app_name || 'API';
  const baseUrl = process.env.REACT_APP_HOST_API_KEY || '';
  const sampleUsername = user?.username || 'your_username';
  const sampleToken = user?.apikey || 'your_api_token_here';
  const sampleBalance = user?.bal || '0.00';

  const phpSample = `$username = "${sampleUsername}";
$password = "your_password";
$auth = base64_encode($username . ':' . $password);

$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, "${baseUrl}/api/user");
curl_setopt($ch, CURLOPT_POST, 1);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, 1);
curl_setopt($ch, CURLOPT_HTTPHEADER, array(
    'Authorization: Basic ' . $auth
));
$json = curl_exec($ch);
curl_close($ch);`;

  const responseSample = `{
  "status": "success",
  "AccessToken": "${sampleToken}",
  "balance": "${sampleBalance}",
  "username": "${sampleUsername}"
}`;

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      enqueueSnackbar('Copied to clipboard', { variant: 'success' });
    } catch (err) {
      enqueueSnackbar('Failed to copy', { variant: 'error' });
    }
  };

  const CodePanel = ({ code, label }: { code: string; label: string }) => (
    <Box
      sx={{
        position: 'relative',
        bgcolor: '#1e2430',
        borderRadius: 2,
        overflow: 'hidden',
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{
          px: 2,
          py: 1,
          borderBottom: '1px solid',
          borderColor: 'rgba(255,255,255,0.08)',
        }}
      >
        <Typography variant="caption" sx={{ color: 'grey.400', letterSpacing: 0.4 }}>
          {label}
        </Typography>
        <Tooltip title="Copy">
          <IconButton size="small" onClick={() => handleCopyCode(code)} sx={{ color: 'grey.300' }}>
            <Iconify icon="solar:copy-bold" width={16} />
          </IconButton>
        </Tooltip>
      </Stack>
      <Box
        sx={{
          p: isSmallMobile ? 1.5 : 2,
          color: '#e8eaed',
          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
          fontSize: isSmallMobile ? '0.8rem' : '0.875rem',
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
        <title>{`${appName} — API Documentation`}</title>
        <meta name="description" content={`API documentation for ${appName}`} />
      </Helmet>

      <Container
        disableGutters={isMobile}
        maxWidth={themeStretch ? false : isMobile ? false : 'lg'}
        sx={{
          px: isExtraSmall ? 1.5 : isSmallMobile ? 2 : isMobile ? 2.5 : 4,
          py: isExtraSmall ? 1.5 : 3,
          width: '100%',
        }}
      >
        <CustomBreadcrumbs
          heading="API Documentation"
          links={[
            { name: 'Dashboard', href: PATH_DASHBOARD.root },
            { name: 'Documentation' },
          ]}
          sx={{ mb: isExtraSmall ? 2 : 3 }}
        />

        {/* Hero */}
        <Box
          sx={{
            mb: 3,
            p: isExtraSmall ? 2.5 : 3.5,
            borderRadius: 2,
            position: 'relative',
            overflow: 'hidden',
            bgcolor: 'background.paper',
            border: '1px solid',
            borderColor: 'divider',
            backgroundImage: (theme) =>
              `radial-gradient(1200px 400px at -10% -40%, ${theme.palette.primary.main}18, transparent 55%),
               radial-gradient(800px 300px at 110% 0%, ${theme.palette.info.main}12, transparent 50%)`,
          }}
        >
          <Typography
            variant="overline"
            sx={{ color: 'text.secondary', letterSpacing: 1.2, display: 'block', mb: 1 }}
          >
            Developer docs
          </Typography>
          <Typography
            variant={isMobile ? 'h4' : 'h3'}
            sx={{
              fontWeight: 700,
              mb: 1.25,
              letterSpacing: -0.5,
              fontSize: isExtraSmall ? '1.5rem' : undefined,
            }}
          >
            {appName} API
          </Typography>
          <Typography
            sx={{
              color: 'text.secondary',
              maxWidth: 640,
              lineHeight: 1.7,
              mb: 2.5,
              fontSize: isSmallMobile ? '0.95rem' : '1.05rem',
            }}
          >
            Authenticate once, then call any service endpoint with your Access Token. Use the menu
            or the links below to open each integration guide.
          </Typography>
          <Button
            variant="outlined"
            color="inherit"
            startIcon={<Iconify icon="solar:copy-bold" />}
            onClick={() => handleCopyCode(baseUrl)}
            disabled={!baseUrl}
          >
            Copy base URL
          </Button>
        </Box>

        {/* Browse */}
        <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1.5 }}>
          Browse endpoints
        </Typography>
        <Grid container spacing={1.5} sx={{ mb: 3 }}>
          {DOC_LINKS.map((item) => (
            <Grid item xs={6} sm={4} md={3} key={item.path}>
              <Card
                component={RouterLink}
                to={item.path}
                sx={{
                  height: '100%',
                  textDecoration: 'none',
                  color: 'inherit',
                  border: '1px solid',
                  borderColor: 'divider',
                  boxShadow: 'none',
                  transition: 'border-color 0.2s, transform 0.2s',
                  '&:hover': {
                    borderColor: 'primary.main',
                    transform: 'translateY(-2px)',
                  },
                }}
              >
                <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                  <Box
                    sx={{
                      width: 40,
                      height: 40,
                      borderRadius: 1.25,
                      display: 'grid',
                      placeItems: 'center',
                      mb: 1.25,
                      bgcolor: (theme) => `${theme.palette.primary.main}14`,
                      color: 'primary.main',
                    }}
                  >
                    <Iconify icon={item.icon} width={22} />
                  </Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.25 }}>
                    {item.title}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    {item.hint}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* Auth */}
        <Card
          sx={{
            mb: 3,
            border: '1px solid',
            borderColor: 'divider',
            boxShadow: 'none',
          }}
        >
          <CardContent sx={{ p: isExtraSmall ? 2 : 3 }}>
            <Stack direction="row" spacing={1.25} alignItems="center" sx={{ mb: 2 }}>
              <Box
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: 1,
                  display: 'grid',
                  placeItems: 'center',
                  bgcolor: (theme) => `${theme.palette.primary.main}14`,
                  color: 'primary.main',
                }}
              >
                <Iconify icon="solar:key-bold-duotone" width={20} />
              </Box>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
                  Authentication
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  Generate your Access Token
                </Typography>
              </Box>
            </Stack>

            <Typography sx={{ color: 'text.secondary', mb: 2, lineHeight: 1.7 }}>
              Use Basic Auth with <strong>username:password</strong>, base64-encoded, to generate
              your token. Send that token on later requests as{' '}
              <Box component="code" sx={{ px: 0.75, py: 0.25, bgcolor: 'grey.100', borderRadius: 0.75, fontSize: '0.85em' }}>
                Authorization: Token {'{AccessToken}'}
              </Box>
              .
            </Typography>

            <Stack spacing={1} sx={{ mb: 2.5 }}>
              <Typography variant="body2">
                <strong>Username:</strong> your {appName} username
              </Typography>
              <Typography variant="body2">
                <strong>Password:</strong> your {appName} password
              </Typography>
            </Stack>

            <Box
              sx={{
                p: 1.5,
                mb: 2.5,
                borderRadius: 1.5,
                bgcolor: '#1e2430',
                color: '#e8eaed',
                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                fontSize: isSmallMobile ? '0.8rem' : '0.875rem',
                overflowX: 'auto',
              }}
            >
              Example: base64(&quot;{sampleUsername}:your_password&quot;)
            </Box>

            <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
              Base URL
            </Typography>
            <Stack
              direction="row"
              alignItems="center"
              spacing={1}
              sx={{
                p: 1.5,
                mb: 2.5,
                borderRadius: 1.5,
                bgcolor: '#1e2430',
                color: '#e8eaed',
              }}
            >
              <Typography
                sx={{
                  flex: 1,
                  color: '#e8eaed',
                  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                  fontSize: isSmallMobile ? '0.8rem' : '0.875rem',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {baseUrl || '—'}
              </Typography>
              <IconButton
                size="small"
                onClick={() => handleCopyCode(baseUrl)}
                disabled={!baseUrl}
                sx={{ color: 'grey.300' }}
              >
                <Iconify icon="solar:copy-bold" width={16} />
              </IconButton>
            </Stack>

            <Divider sx={{ mb: 2.5 }} />

            <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.25 }}>
              Code sample
            </Typography>
            <Box sx={{ mb: 2.5 }}>
              <CodePanel code={phpSample} label="PHP · cURL" />
            </Box>

            <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.25 }}>
              Expected response
            </Typography>
            <CodePanel code={responseSample} label="JSON" />
          </CardContent>
        </Card>

        {/* Support */}
        <Card
          sx={{
            mb: 1,
            border: '1px solid',
            borderColor: 'divider',
            boxShadow: 'none',
          }}
        >
          <CardContent sx={{ p: isExtraSmall ? 2 : 3 }}>
            <Stack direction="row" spacing={1.25} alignItems="flex-start">
              <Box
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: 1,
                  display: 'grid',
                  placeItems: 'center',
                  bgcolor: (theme) => `${theme.palette.primary.main}14`,
                  color: 'primary.main',
                  flexShrink: 0,
                }}
              >
                <Iconify icon="solar:chat-round-call-bold-duotone" width={20} />
              </Box>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.75 }}>
                  Need assistance?
                </Typography>
                <Typography sx={{ color: 'text.secondary', lineHeight: 1.7 }}>
                  For help with API integration or account issues, please contact support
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
              </Box>
            </Stack>
          </CardContent>
        </Card>
      </Container>
    </>
  );
}
