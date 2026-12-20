import { Helmet } from 'react-helmet-async';
import { Link as RouterLink } from 'react-router-dom';
// @mui
import {
  Typography,
  Box,
  Container,
  Alert,
  IconButton,
  Tooltip,
  Stack,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
// hooks
import { useSettings } from '../../hooks/useSettings';
import useResponsive from '../../hooks/useResponsive';
// settings
import { useSettingsContext } from '../../components/settings';
// components
import { useSnackbar } from '../../components/snackbar';
import CustomBreadcrumbs from '../../components/custom-breadcrumbs';
import Iconify from '../../components/iconify';
// routes
import { PATH_DASHBOARD } from '../../routes/paths';

// ----------------------------------------------------------------------

export default function WebhookDocumentationPage() {
  const { general } = useSettings();
  const { themeStretch } = useSettingsContext();
  const { enqueueSnackbar } = useSnackbar();
  const isMobile = useResponsive('down', 'md');
  const isSmallMobile = useResponsive('down', 'sm');
  const isExtraSmall = useResponsive('down', 480);

  const appName = general?.app_name || 'API';

  const payloadSample = `{
  "status": "success",
  "request-id": "Data_12345678900",
  "response": "You have successfully purchased MTN 500MB to 08012345678"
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
        <title>{`${appName} — Webhook API`}</title>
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
          heading="Webhook API"
          links={[
            { name: 'Dashboard', href: PATH_DASHBOARD.root },
            { name: 'Documentation', href: '/documentation' },
            { name: 'Webhook' },
          ]}
          sx={{ mb: 2 }}
        />

        <Typography sx={{ color: 'text.secondary', mb: 2.5, lineHeight: 1.7, maxWidth: 720 }}>
          Configure a callback URL so <strong>{appName}</strong> can POST transaction status updates
          to your system when a purchase completes or fails.
        </Typography>

        <Alert severity="info" sx={{ mb: 3, borderRadius: 1.5 }}>
          Set your webhook URL in account settings before you can receive callbacks.{' '}
          <Box
            component={RouterLink}
            to={`${PATH_DASHBOARD.user.account}#webhook`}
            sx={{ color: 'primary.main', fontWeight: 600, textDecoration: 'none' }}
          >
            Configure webhook
          </Box>
        </Alert>

        <Box sx={{ mb: 4 }}>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
            <Iconify icon="solar:link-round-bold-duotone" width={22} sx={{ color: 'text.secondary' }} />
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              How it works
            </Typography>
          </Stack>
          <Typography sx={{ color: 'text.secondary', mb: 2, lineHeight: 1.7 }}>
            When a transaction status changes, {appName} sends a POST request with a JSON body to
            your webhook URL. Activities include transaction status updates.
          </Typography>

          <List sx={{ py: 0 }}>
            {[
              'Update your callback URL on the dashboard (account settings → webhook).',
              'The payload is JSON with parent keys: "request-id", "status", and "response".',
              '"request-id" is the unique request-id you sent when making the purchase.',
              '"status" is success or fail.',
              '"response" contains the API / provider response message.',
            ].map((text) => (
              <ListItem key={text} sx={{ px: 0, alignItems: 'flex-start' }}>
                <ListItemIcon sx={{ minWidth: 32, mt: 0.5 }}>
                  <Iconify
                    icon="eva:checkmark-circle-2-fill"
                    width={20}
                    sx={{ color: 'success.main' }}
                  />
                </ListItemIcon>
                <ListItemText
                  primary={
                    <Typography sx={{ color: 'text.secondary', lineHeight: 1.7 }}>{text}</Typography>
                  }
                />
              </ListItem>
            ))}
          </List>
        </Box>

        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
          <Iconify icon="mdi:webhook" width={22} sx={{ color: 'text.primary' }} />
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            Expected Payload
          </Typography>
        </Stack>
        <Typography sx={{ color: 'text.secondary', mb: 2, lineHeight: 1.7 }}>
          Example JSON posted to your webhook URL:
        </Typography>

        <Box sx={{ mb: 2 }}>
          <CodeBlock code={payloadSample} label="JSON" />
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
