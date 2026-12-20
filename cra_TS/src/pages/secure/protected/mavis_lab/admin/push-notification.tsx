import { useState } from 'react';
import { Helmet } from 'react-helmet-async';

// @mui
import { Alert, Box, Button, Card, Container, Stack, TextField } from '@mui/material';

// components
import { useSettingsContext } from '../../../../../components/settings';
import CustomBreadcrumbs from '../../../../../components/custom-breadcrumbs';
import { useSnackbar } from '../../../../../components/snackbar';
import Iconify from '../../../../../components/iconify';

// routes
import { PATH_ADMIN } from '../../../../../routes/paths';

// services
import { pushNotificationService } from '../../../../../services/admin/push-notification';

// App routing map (initialPageName) — disabled; broadcast is title/body/image only.
// import { PUSH_ROUTE_TEMPLATES, PushRouteTemplate } from '../../../../../constants/push-routes';

export default function AdminPushNotificationPage() {
  const { themeStretch } = useSettingsContext();
  const { enqueueSnackbar } = useSnackbar();

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [lastError, setLastError] = useState<string | null>(null);
  // const [selectedRoute, setSelectedRoute] = useState<PushRouteTemplate | null>(PUSH_ROUTE_TEMPLATES[0] ?? null);

  const handleSend = async () => {
    setLastError(null);

    if (!title.trim()) {
      enqueueSnackbar('Please enter a title', { variant: 'error' });
      return;
    }
    if (!body.trim()) {
      enqueueSnackbar('Please enter a message body', { variant: 'error' });
      return;
    }

    const userToken = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
    if (!userToken) {
      enqueueSnackbar('No access token found. Please login again.', { variant: 'error' });
      return;
    }

    setLoading(true);
    try {
      const res = await pushNotificationService.broadcast(userToken, {
        title: title.trim(),
        body: body.trim(),
        image_url: imageUrl.trim() ? imageUrl.trim() : undefined,
      });

      if (res?.status === 'success') {
        enqueueSnackbar(res.message || 'Broadcast push sent', { variant: 'success' });
      } else {
        enqueueSnackbar(res?.message || 'Broadcast push sent', { variant: 'success' });
      }
    } catch (e: any) {
      setLastError(e?.message || 'Failed to send push notification');
      enqueueSnackbar(e?.message || 'Failed to send push notification', { variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title> Push Notification | Admin </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs
          heading="Push Notification (FCM)"
          links={[
            { name: 'Admin', href: PATH_ADMIN.root },
            { name: 'Notification Sending', href: PATH_ADMIN.systemNotification },
            { name: 'Push Notification' },
          ]}
          action={
            <Button
              variant="contained"
              onClick={handleSend}
              disabled={loading}
              startIcon={<Iconify icon="eva:paper-plane-fill" />}
            >
              Send Broadcast
            </Button>
          }
        />

        <Card sx={{ p: 3 }}>
          <Stack spacing={2.5}>
            {lastError ? <Alert severity="error">{lastError}</Alert> : null}

            {/* App route picker — commented out; tap opens app home only.
            <Alert severity="info">
              Tip: <code>initialPageName</code> controls what screen opens when the user taps the notification.
            </Alert>

            <Box>
              <Typography variant="subtitle2" sx={{ mb: 1 }}>
                App route (initialPageName)
              </Typography>
              <Autocomplete
                options={PUSH_ROUTE_TEMPLATES}
                value={selectedRoute}
                onChange={(_, v) => {
                  setSelectedRoute(v);
                }}
                getOptionLabel={(o) => `${o.label} (${o.initialPageName})`}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    placeholder="Select a screen to open on tap"
                    helperText={selectedRoute?.note ? selectedRoute.note : 'App routing map.'}
                  />
                )}
              />

              <Stack direction="row" spacing={1} sx={{ mt: 1, flexWrap: 'wrap' }}>
                {PUSH_ROUTE_TEMPLATES.slice(0, 10).map((r) => (
                  <Chip
                    key={r.initialPageName}
                    label={r.label}
                    size="small"
                    onClick={() => {
                      setSelectedRoute(r);
                    }}
                    sx={{ mb: 1 }}
                  />
                ))}
              </Stack>
            </Box>
            */}

            <TextField
              label="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              fullWidth
            />

            <TextField
              label="Message"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              fullWidth
              multiline
              minRows={3}
            />

            <TextField
              label="Image URL (optional)"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              fullWidth
              placeholder="https://example.com/banner.png"
              helperText="If provided, supported devices will show the image in the notification."
            />

            <Stack direction="row" spacing={1} justifyContent="flex-end">
              <Button
                variant="outlined"
                onClick={() => {
                  setTitle('');
                  setBody('');
                  setImageUrl('');
                  setLastError(null);
                }}
                disabled={loading}
              >
                Reset
              </Button>
              <Button variant="contained" onClick={handleSend} disabled={loading}>
                {loading ? 'Sending...' : 'Send Broadcast'}
              </Button>
            </Stack>
          </Stack>
        </Card>
      </Container>
    </>
  );
}
