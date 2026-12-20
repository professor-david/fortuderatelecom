// react-helmet-async
import { Helmet } from 'react-helmet-async';
import { useState, useEffect } from 'react';
// @mui
import {
  Container,
  Card,
  CardContent,
  Typography,
  Box,
  Stack,
  Alert,
  Button,
  TextField,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  MenuItem,
  Chip,
  Divider,
} from '@mui/material';
// react-icons
import {
  HiOutlineInformationCircle,
  HiOutlineTrash,
  HiOutlineDevicePhoneMobile,
} from 'react-icons/hi2';
// components
import { useSettingsContext } from '../../../../../components/settings';
import CustomBreadcrumbs from '../../../../../components/custom-breadcrumbs';
import LoadingScreen from '../../../../../components/loading-screen';
// hooks
import { useSettings } from '../../../../../hooks/useSettings';
// routes
import { PATH_ADMIN } from '../../../../../routes/paths';
// services
import { siteInfoService, SystemInfoData } from '../../../../../services/admin/site-info';
import appDownloadService, {
  AppDownload,
  AppDownloadFormData,
} from '../../../../../services/admin/app-download';
// components
import { useSnackbar } from '../../../../../components/snackbar';

// ----------------------------------------------------------------------

const IconWrapper = ({ icon: Icon, size = 24, color }: { icon: any; size?: number; color?: string }) => (
  <Icon size={size} color={color} />
);

const EMPTY_APP_FORM: AppDownloadFormData = {
  app_name: '',
  app_version: '',
  platform: 'Android',
  app_link: '',
};

export default function SystemInfoPage() {
  const { general } = useSettings();
  const { themeStretch } = useSettingsContext();
  const { enqueueSnackbar } = useSnackbar();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [appSubmitting, setAppSubmitting] = useState(false);
  const [apps, setApps] = useState<AppDownload[]>([]);
  const [formData, setFormData] = useState<SystemInfoData>({
    app_name: '',
    app_phone: '',
    app_email: '',
    app_address: '',
    app_whatsapp: '',
    app_group: '',
    facebook: '',
    instagram: '',
    tiktok: '',
  });
  const [appForm, setAppForm] = useState<AppDownloadFormData>(EMPTY_APP_FORM);
  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => {
    loadSystemInfo();
    loadApps();
  }, []);

  const loadSystemInfo = async () => {
    try {
      setLoading(true);
      const data = await siteInfoService.getCurrentSystemInfo();
      setFormData(data);
    } catch (error: any) {
      setErrors([error.message || 'Failed to load system information']);
    } finally {
      setLoading(false);
    }
  };

  const loadApps = async () => {
    try {
      const data = await appDownloadService.getApps();
      setApps(data);
    } catch (error: any) {
      enqueueSnackbar(error.message || 'Failed to load app download links', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' },
      });
    }
  };

  const handleInputChange = (field: keyof SystemInfoData, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
    if (errors.length > 0) {
      setErrors([]);
    }
  };

  const handleAppFormChange = (field: keyof AppDownloadFormData, value: string) => {
    setAppForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validation = siteInfoService.validateSystemInfo(formData);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    try {
      setSubmitting(true);
      setErrors([]);

      const formattedData = {
        ...formData,
        app_whatsapp: siteInfoService.formatSocialMediaUrl(formData.app_whatsapp),
        app_group: siteInfoService.formatSocialMediaUrl(formData.app_group),
        facebook: siteInfoService.formatSocialMediaUrl(formData.facebook),
        instagram: siteInfoService.formatSocialMediaUrl(formData.instagram),
        tiktok: siteInfoService.formatSocialMediaUrl(formData.tiktok),
      };

      await siteInfoService.updateSystemInfo(formattedData);

      enqueueSnackbar('Updated success!', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' },
      });
    } catch (error: any) {
      enqueueSnackbar(error.message || 'Failed to update system information', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' },
      });
      setErrors([error.message || 'Failed to update system information']);
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddApp = async (e: React.FormEvent) => {
    e.preventDefault();

    const userToken = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
    if (!userToken) {
      enqueueSnackbar('Please login again', { variant: 'error' });
      return;
    }

    if (!appForm.app_name.trim() || !appForm.app_version.trim() || !appForm.app_link.trim()) {
      enqueueSnackbar('App name, version, and download link are required', { variant: 'warning' });
      return;
    }

    const link = siteInfoService.formatSocialMediaUrl(appForm.app_link);
    if (!/^https?:\/\/.+/.test(link)) {
      enqueueSnackbar('Download link must be a valid URL', { variant: 'warning' });
      return;
    }

    try {
      setAppSubmitting(true);
      await appDownloadService.addApp(userToken, {
        ...appForm,
        app_link: link,
      });
      setAppForm(EMPTY_APP_FORM);
      await loadApps();
      enqueueSnackbar('App download link added. Users can see it on Dashboard → Device.', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' },
      });
    } catch (error: any) {
      enqueueSnackbar(error.message || 'Failed to add app download link', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' },
      });
    } finally {
      setAppSubmitting(false);
    }
  };

  const handleDeleteApp = async (appId: number) => {
    const userToken = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
    if (!userToken) {
      enqueueSnackbar('Please login again', { variant: 'error' });
      return;
    }

    try {
      await appDownloadService.deleteApp(userToken, appId);
      await loadApps();
      enqueueSnackbar('App download link removed', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' },
      });
    } catch (error: any) {
      enqueueSnackbar(error.message || 'Failed to delete app download link', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' },
      });
    }
  };

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - System Information` : 'System Information'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs
          heading="System Information"
          links={[
            { name: 'Admin Panel', href: PATH_ADMIN.root },
            { name: 'mavislab-SYSTEM' },
          ]}
        />

        {errors.length > 0 && (
          <Alert severity="error" sx={{ mb: 3 }}>
            <Typography variant="subtitle2" gutterBottom>
              Please fix the following errors:
            </Typography>
            <Box component="ul" sx={{ m: 0, pl: 2 }}>
              {errors.map((error, index) => (
                <li key={index}>
                  <Typography variant="body2">{error}</Typography>
                </li>
              ))}
            </Box>
          </Alert>
        )}

        <Card sx={{ mb: 3 }}>
          <CardContent sx={{ p: 4 }}>
            <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 3 }}>
              <Box
                sx={{
                  width: 48,
                  height: 48,
                  borderRadius: 2,
                  bgcolor: 'primary.lighter',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <IconWrapper icon={HiOutlineInformationCircle} size={24} color="#1976d2" />
              </Box>
              <Box>
                <Typography variant="h6">Basic Information</Typography>
                <Typography variant="body2" color="text.secondary">
                  Update your system&apos;s basic information and social media links
                </Typography>
              </Box>
            </Stack>

            <Box component="form" onSubmit={handleSubmit} sx={{ maxWidth: 600 }}>
              <Stack spacing={3}>
                <Box>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mb: 1, textTransform: 'uppercase', fontSize: '0.75rem', fontWeight: 600 }}
                  >
                    System Name
                  </Typography>
                  <TextField
                    fullWidth
                    value={formData.app_name}
                    onChange={(e) => handleInputChange('app_name', e.target.value)}
                    placeholder="Enter system name"
                    disabled={submitting}
                  />
                </Box>

                <Box>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mb: 1, textTransform: 'uppercase', fontSize: '0.75rem', fontWeight: 600 }}
                  >
                    System Phone Number
                  </Typography>
                  <TextField
                    fullWidth
                    value={formData.app_phone}
                    onChange={(e) => handleInputChange('app_phone', e.target.value)}
                    placeholder="Enter phone number"
                    disabled={submitting}
                  />
                </Box>

                <Box>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mb: 1, textTransform: 'uppercase', fontSize: '0.75rem', fontWeight: 600 }}
                  >
                    System Email
                  </Typography>
                  <TextField
                    fullWidth
                    type="email"
                    value={formData.app_email}
                    onChange={(e) => handleInputChange('app_email', e.target.value)}
                    placeholder="Enter email address"
                    disabled={submitting}
                  />
                </Box>

                <Box>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mb: 1, textTransform: 'uppercase', fontSize: '0.75rem', fontWeight: 600 }}
                  >
                    System Address
                  </Typography>
                  <TextField
                    fullWidth
                    multiline
                    rows={2}
                    value={formData.app_address}
                    onChange={(e) => handleInputChange('app_address', e.target.value)}
                    placeholder="Enter system address"
                    disabled={submitting}
                  />
                </Box>

                <Box>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mb: 1, textTransform: 'uppercase', fontSize: '0.75rem', fontWeight: 600 }}
                  >
                    WhatsApp URL
                  </Typography>
                  <TextField
                    fullWidth
                    value={formData.app_whatsapp}
                    onChange={(e) => handleInputChange('app_whatsapp', e.target.value)}
                    placeholder="https://wa.me/1234567890 or https://chat.whatsapp.com/..."
                    disabled={submitting}
                  />
                </Box>

                <Box>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mb: 1, textTransform: 'uppercase', fontSize: '0.75rem', fontWeight: 600 }}
                  >
                    Community Group URL
                  </Typography>
                  <TextField
                    fullWidth
                    value={formData.app_group}
                    onChange={(e) => handleInputChange('app_group', e.target.value)}
                    placeholder="https://chat.whatsapp.com/..."
                    disabled={submitting}
                  />
                </Box>

                <Box>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mb: 1, textTransform: 'uppercase', fontSize: '0.75rem', fontWeight: 600 }}
                  >
                    System Facebook URL
                  </Typography>
                  <TextField
                    fullWidth
                    value={formData.facebook}
                    onChange={(e) => handleInputChange('facebook', e.target.value)}
                    placeholder="https://facebook.com/yourpage"
                    disabled={submitting}
                  />
                </Box>

                <Box>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mb: 1, textTransform: 'uppercase', fontSize: '0.75rem', fontWeight: 600 }}
                  >
                    System Instagram URL
                  </Typography>
                  <TextField
                    fullWidth
                    value={formData.instagram}
                    onChange={(e) => handleInputChange('instagram', e.target.value)}
                    placeholder="https://instagram.com/yourpage"
                    disabled={submitting}
                  />
                </Box>

                <Box>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mb: 1, textTransform: 'uppercase', fontSize: '0.75rem', fontWeight: 600 }}
                  >
                    System TikTok URL
                  </Typography>
                  <TextField
                    fullWidth
                    value={formData.tiktok}
                    onChange={(e) => handleInputChange('tiktok', e.target.value)}
                    placeholder="https://tiktok.com/@yourpage"
                    disabled={submitting}
                  />
                </Box>

                <Box sx={{ pt: 2 }}>
                  <Button
                    type="submit"
                    variant="contained"
                    size="large"
                    fullWidth
                    disabled={submitting}
                    sx={{
                      py: 1.5,
                      fontSize: '1rem',
                      fontWeight: 600,
                    }}
                  >
                    {submitting ? (
                      <Stack direction="row" alignItems="center" spacing={1}>
                        <CircularProgress size={20} color="inherit" />
                        <span>Processing...</span>
                      </Stack>
                    ) : (
                      'Proceed'
                    )}
                  </Button>
                </Box>
              </Stack>
            </Box>
          </CardContent>
        </Card>

        <Card>
          <CardContent sx={{ p: 4 }}>
            <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 1 }}>
              <Box
                sx={{
                  width: 48,
                  height: 48,
                  borderRadius: 2,
                  bgcolor: 'success.lighter',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <IconWrapper icon={HiOutlineDevicePhoneMobile} size={24} color="#2e7d32" />
              </Box>
              <Box>
                <Typography variant="h6">App Download Links</Typography>
                <Typography variant="body2" color="text.secondary">
                  Add Play Store / App Store links shown to users on Dashboard → Device
                </Typography>
              </Box>
            </Stack>

            <Alert severity="info" sx={{ mb: 3 }}>
              Links added here appear on <strong>/dashboard/device</strong> for users to download the
              app.
            </Alert>

            <Box component="form" onSubmit={handleAddApp} sx={{ maxWidth: 700, mb: 4 }}>
              <Stack spacing={2.5}>
                <TextField
                  fullWidth
                  label="App Name"
                  value={appForm.app_name}
                  onChange={(e) => handleAppFormChange('app_name', e.target.value)}
                  placeholder="e.g. Fortuderatelecom Android"
                  disabled={appSubmitting}
                />
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                  <TextField
                    fullWidth
                    label="App Version"
                    value={appForm.app_version}
                    onChange={(e) => handleAppFormChange('app_version', e.target.value)}
                    placeholder="e.g. 1.0.0"
                    disabled={appSubmitting}
                  />
                  <TextField
                    select
                    fullWidth
                    label="Platform"
                    value={appForm.platform}
                    onChange={(e) => handleAppFormChange('platform', e.target.value)}
                    disabled={appSubmitting}
                  >
                    <MenuItem value="Android">Android</MenuItem>
                    <MenuItem value="iOS">iOS</MenuItem>
                    <MenuItem value="Both">Both</MenuItem>
                  </TextField>
                </Stack>
                <TextField
                  fullWidth
                  label="Download URL"
                  value={appForm.app_link}
                  onChange={(e) => handleAppFormChange('app_link', e.target.value)}
                  placeholder="https://play.google.com/store/apps/details?id=... or App Store URL"
                  disabled={appSubmitting}
                />
                <Button
                  type="submit"
                  variant="contained"
                  disabled={appSubmitting}
                  sx={{ alignSelf: 'flex-start', minWidth: 180 }}
                >
                  {appSubmitting ? (
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <CircularProgress size={18} color="inherit" />
                      <span>Adding...</span>
                    </Stack>
                  ) : (
                    'Add App Link'
                  )}
                </Button>
              </Stack>
            </Box>

            <Divider sx={{ mb: 2 }} />

            <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
              Current App Links
            </Typography>

            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600 }}>App Name</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Version</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Platform</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Download Link</TableCell>
                    <TableCell sx={{ fontWeight: 600 }} align="right">
                      Action
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {apps.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                        <Typography variant="body2" color="text.secondary">
                          No app download links yet. Add Play Store or App Store links above.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    apps.map((app) => (
                      <TableRow key={app.id} hover>
                        <TableCell>{app.app_name}</TableCell>
                        <TableCell>
                          <Chip label={app.app_version || 'N/A'} size="small" variant="outlined" />
                        </TableCell>
                        <TableCell>{app.platform || 'N/A'}</TableCell>
                        <TableCell>
                          <Typography
                            variant="body2"
                            component="a"
                            href={app.app_link || app.download_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            sx={{
                              color: 'primary.main',
                              textDecoration: 'none',
                              maxWidth: 280,
                              display: 'block',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {app.app_link || app.download_url || 'N/A'}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <IconButton
                            color="error"
                            size="small"
                            onClick={() => handleDeleteApp(app.id)}
                            aria-label="Delete app link"
                          >
                            <IconWrapper icon={HiOutlineTrash} size={18} />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      </Container>
    </>
  );
}
