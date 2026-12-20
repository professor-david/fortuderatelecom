import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';

// @mui
import {
  Container,
  Typography,
  Stack,
  Card,
  CardContent,
  Box,
  Button,
  Switch,
  Chip,
  Alert,
  CircularProgress,
  Divider,
} from '@mui/material';
import Grid from '@mui/material/Unstable_Grid2';

// hooks
import { useSettings } from '../../../../../hooks/useSettings';
import { useSettingsContext } from '../../../../../components/settings';
import CustomBreadcrumbs from '../../../../../components/custom-breadcrumbs';
import { useSnackbar } from '../../../../../components/snackbar';
import Iconify from '../../../../../components/iconify';

// routes
import { PATH_ADMIN } from '../../../../../routes/paths';

// services
import {
  airtimeLockService,
  type AirtimeLock,
} from '../../../../../services/admin/airtime-lock';

// ----------------------------------------------------------------------

type LockKey = keyof AirtimeLock;

type NetworkConfig = {
  name: string;
  color: string;
  services: { key: LockKey; label: string }[];
};

const NETWORKS: NetworkConfig[] = [
  {
    name: 'MTN',
    color: '#FFCC00',
    services: [
      { key: 'mtn_vtu', label: 'VTU' },
      { key: 'mtn_share', label: 'Share & Sell' },
      { key: 'mtn_airtime_cash', label: 'Airtime to Cash' },
    ],
  },
  {
    name: 'GLO',
    color: '#00A651',
    services: [
      { key: 'glo_vtu', label: 'VTU' },
      { key: 'glo_share', label: 'Share & Sell' },
      { key: 'glo_airtime_cash', label: 'Airtime to Cash' },
    ],
  },
  {
    name: 'AIRTEL',
    color: '#ED1C24',
    services: [
      { key: 'airtel_vtu', label: 'VTU' },
      { key: 'airtel_share', label: 'Share & Sell' },
      { key: 'airtel_airtime_cash', label: 'Airtime to Cash' },
    ],
  },
  {
    name: '9MOBILE',
    color: '#006F3C',
    services: [
      { key: 'mobile_vtu', label: 'VTU' },
      { key: 'mobile_share', label: 'Share & Sell' },
      { key: 'mobile_airtime_cash', label: 'Airtime to Cash' },
    ],
  },
];

const DEFAULT_LOCKS: AirtimeLock = {
  mtn_vtu: true,
  glo_vtu: true,
  airtel_vtu: true,
  mobile_vtu: true,
  mtn_share: true,
  glo_share: true,
  airtel_share: true,
  mobile_share: true,
  mtn_airtime_cash: true,
  glo_airtime_cash: true,
  airtel_airtime_cash: true,
  mobile_airtime_cash: true,
};

// ----------------------------------------------------------------------

export default function AirtimeLockPage() {
  const { themeStretch } = useSettingsContext();
  const { enqueueSnackbar } = useSnackbar();
  const { general } = useSettings();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [locks, setLocks] = useState<AirtimeLock>(DEFAULT_LOCKS);

  useEffect(() => {
    const fetchLocks = async () => {
      try {
        setLoading(true);
        const userToken = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;

        if (!userToken) {
          enqueueSnackbar('User authentication required', {
            variant: 'error',
            anchorOrigin: { vertical: 'top', horizontal: 'right' },
          });
          return;
        }

        const response = await airtimeLockService.getAirtimeLocks(userToken);
        if (response.locks) {
          setLocks(response.locks);
        }
      } catch (error: any) {
        console.error('Error fetching airtime locks:', error);
        enqueueSnackbar(error.message || 'Error fetching airtime locks', {
          variant: 'error',
          anchorOrigin: { vertical: 'top', horizontal: 'right' },
        });
      } finally {
        setLoading(false);
      }
    };

    fetchLocks();
  }, [enqueueSnackbar]);

  const handleSubmit = async () => {
    try {
      setSaving(true);
      const userToken = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;

      if (!userToken) {
        enqueueSnackbar('User authentication required', {
          variant: 'error',
          anchorOrigin: { vertical: 'top', horizontal: 'right' },
        });
        return;
      }

      const response = await airtimeLockService.updateAirtimeLocks(userToken, locks);
      enqueueSnackbar(response.message || 'Airtime locks updated successfully', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' },
      });
    } catch (error: any) {
      console.error('Error updating airtime locks:', error);
      enqueueSnackbar(error.message || 'Error updating airtime locks', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' },
      });
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = (field: LockKey) => (_event: React.ChangeEvent<HTMLInputElement>, checked: boolean) => {
    setLocks((prev) => ({
      ...prev,
      [field]: checked,
    }));
  };

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - Airtime Lock` : 'Airtime Lock'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs
          heading="Airtime Lock"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'Airtime Lock' },
          ]}
          action={
            <Button
              variant="contained"
              onClick={handleSubmit}
              disabled={loading || saving}
              startIcon={
                saving ? <CircularProgress size={16} color="inherit" /> : <Iconify icon="eva:save-fill" />
              }
            >
              {saving ? 'Saving…' : 'Save Changes'}
            </Button>
          }
        />

        <Alert severity="info" sx={{ mb: 3 }}>
          Toggle ON = Enabled. Toggle OFF = Not Enabled.
        </Alert>

        {loading ? (
          <Card>
            <Box sx={{ py: 8, display: 'flex', justifyContent: 'center' }}>
              <CircularProgress />
            </Box>
          </Card>
        ) : (
          <Grid container spacing={3}>
            {NETWORKS.map((network) => (
              <Grid key={network.name} xs={12} sm={6} lg={3}>
                <Card sx={{ height: '100%' }}>
                  <Box
                    sx={{
                      px: 2.5,
                      py: 2,
                      borderBottom: 1,
                      borderColor: 'divider',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1.5,
                    }}
                  >
                    <Box
                      sx={{
                        width: 10,
                        height: 10,
                        borderRadius: '50%',
                        bgcolor: network.color,
                        flexShrink: 0,
                      }}
                    />
                    <Typography variant="subtitle1" fontWeight={700}>
                      {network.name}
                    </Typography>
                  </Box>

                  <CardContent sx={{ p: 0, '&:last-child': { pb: 0 } }}>
                    <Stack divider={<Divider />}>
                      {network.services.map((service) => {
                        const enabled = locks[service.key];
                        return (
                          <Box
                            key={service.key}
                            sx={{
                              px: 2.5,
                              py: 1.75,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: 2,
                            }}
                          >
                            <Box sx={{ minWidth: 0 }}>
                              <Typography variant="body2" fontWeight={600} noWrap>
                                {service.label}
                              </Typography>
                              <Chip
                                size="small"
                                label={enabled ? 'Enabled' : 'Not Enabled'}
                                color={enabled ? 'success' : 'default'}
                                variant="outlined"
                                sx={{ mt: 0.75, height: 22, fontSize: '0.7rem' }}
                              />
                            </Box>
                            <Switch
                              checked={enabled}
                              onChange={handleToggle(service.key)}
                              color="primary"
                            />
                          </Box>
                        );
                      })}
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}

        <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
          <Button
            variant="contained"
            size="large"
            onClick={handleSubmit}
            disabled={loading || saving}
            startIcon={
              saving ? <CircularProgress size={18} color="inherit" /> : <Iconify icon="eva:save-fill" />
            }
            sx={{ minWidth: 200 }}
          >
            {saving ? 'Saving…' : 'Save Changes'}
          </Button>
        </Box>
      </Container>
    </>
  );
}
