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
  dataCardLockService,
  type DataCardLock,
} from '../../../../../services/admin/data-card-lock';

// ----------------------------------------------------------------------

type LockKey = keyof DataCardLock;

type NetworkConfig = {
  key: LockKey;
  name: string;
  color: string;
};

const NETWORKS: NetworkConfig[] = [
  { key: 'mtn', name: 'MTN', color: '#FFCC00' },
  { key: 'glo', name: 'GLO', color: '#00A651' },
  { key: 'airtel', name: 'AIRTEL', color: '#ED1C24' },
  { key: 'mobile', name: '9MOBILE', color: '#006F3C' },
];

const DEFAULT_LOCKS: DataCardLock = {
  mtn: true,
  glo: true,
  airtel: true,
  mobile: true,
};

// ----------------------------------------------------------------------

export default function DataCardLockPage() {
  const { themeStretch } = useSettingsContext();
  const { enqueueSnackbar } = useSnackbar();
  const { general } = useSettings();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [locks, setLocks] = useState<DataCardLock>(DEFAULT_LOCKS);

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

        const response = await dataCardLockService.getDataCardLock(userToken);
        if (response.locks) {
          setLocks(response.locks);
        }
      } catch (error: any) {
        console.error('Error fetching data card locks:', error);
        enqueueSnackbar(error.message || 'Error fetching data card locks', {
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

      const response = await dataCardLockService.updateDataCardLock(userToken, locks);
      enqueueSnackbar(response.message || 'Data card locks updated successfully', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' },
      });
    } catch (error: any) {
      console.error('Error updating data card locks:', error);
      enqueueSnackbar(error.message || 'Error updating data card locks', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' },
      });
    } finally {
      setSaving(false);
    }
  };

  const handleToggle =
    (field: LockKey) => (_event: React.ChangeEvent<HTMLInputElement>, checked: boolean) => {
      setLocks((prev) => ({
        ...prev,
        [field]: checked,
      }));
    };

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - Data Card Lock` : 'Data Card Lock'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs
          heading="Data Card Lock"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'Data Card Lock' },
          ]}
          action={
            <Button
              variant="contained"
              onClick={handleSubmit}
              disabled={loading || saving}
              startIcon={
                saving ? (
                  <CircularProgress size={16} color="inherit" />
                ) : (
                  <Iconify icon="eva:save-fill" />
                )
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
            {NETWORKS.map((network) => {
              const enabled = locks[network.key];
              return (
                <Grid key={network.key} xs={12} sm={6} lg={3}>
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
                        <Box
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
                              Data Card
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
                            onChange={handleToggle(network.key)}
                            color="primary"
                          />
                        </Box>
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        )}

        <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
          <Button
            variant="contained"
            size="large"
            onClick={handleSubmit}
            disabled={loading || saving}
            startIcon={
              saving ? (
                <CircularProgress size={18} color="inherit" />
              ) : (
                <Iconify icon="eva:save-fill" />
              )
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
