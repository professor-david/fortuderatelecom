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
import { otherLockService, type OtherLock } from '../../../../../services/admin/other-lock';

// ----------------------------------------------------------------------

type VisibleLockKey =
  | 'payvessel'
  | 'payvessel_9psb'
  | 'payvessel_palmpay'
  | 'virjupay'
  | 'bank_transfer'
  | 'referral'
  | 'is_verify_email'
  | 'is_feature'
  | 'allow_pin'
  | 'allow_limit'
  | 'bulksms'
  | 'bill'
  | 'stock';

type SectionConfig = {
  title: string;
  icon: string;
  items: {
    key: VisibleLockKey;
    label: string;
    description?: string;
    /** When true, switch ON means the stored setting is OFF (and vice versa). */
    invert?: boolean;
  }[];
};

const SECTIONS: SectionConfig[] = [
  {
    title: 'Payment Methods',
    icon: 'eva:credit-card-fill',
    items: [
      { key: 'payvessel', label: 'Payvessel' },
      { key: 'payvessel_9psb', label: 'Payvessel 9PSB' },
      { key: 'payvessel_palmpay', label: 'Payvessel PalmPay' },
      { key: 'virjupay', label: 'VirjuPay (DOT MFB)' },
      { key: 'bank_transfer', label: 'Bank Transfer' },
    ],
  },
  {
    title: 'System Features',
    icon: 'eva:settings-2-fill',
    items: [
      { key: 'referral', label: 'Referral System' },
      { key: 'is_verify_email', label: 'Email Verification' },
      { key: 'is_feature', label: 'Feature System' },
      { key: 'allow_pin', label: 'Transaction PIN' },
      {
        key: 'allow_limit',
        label: 'Allow users to bypass transaction limits',
        description: 'When Enabled, unverified users are not limited by their daily/user limit. When Not Enabled, limits are enforced.',
        // Backend allow_limit=1 enforces limits; UI "bypass" is the opposite.
        invert: true,
      },
    ],
  },
  {
    title: 'Services',
    icon: 'eva:cube-fill',
    items: [
      { key: 'bulksms', label: 'Bulk SMS' },
      { key: 'bill', label: 'Bill Payment' },
      {
        key: 'stock',
        label: 'Allow users to use stock balance',
        description: 'When Enabled, purchases can debit the user’s stock wallet. When Not Enabled, only main wallet is used.',
      },
    ],
  },
];

const DEFAULT_LOCKS: OtherLock = {
  payvessel: true,
  payvessel_9psb: true,
  payvessel_palmpay: true,
  virjupay: false,
  bank_transfer: true,
  referral: true,
  is_verify_email: true,
  is_feature: true,
  allow_pin: true,
  allow_limit: true,
  bulksms: true,
  bill: true,
  stock: true,
};

// ----------------------------------------------------------------------

export default function OtherLockPage() {
  const { themeStretch } = useSettingsContext();
  const { enqueueSnackbar } = useSnackbar();
  const { general } = useSettings();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [locks, setLocks] = useState<OtherLock>(DEFAULT_LOCKS);

  useEffect(() => {
    const fetchLocks = async () => {
      try {
        setLoading(true);
        const response = await otherLockService.getOtherLock();
        if (response.locks) {
          setLocks(response.locks);
        }
      } catch (error: any) {
        console.error('Error fetching other locks:', error);
        enqueueSnackbar(error.message || 'Error fetching other locks', {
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

      const response = await otherLockService.updateOtherLock(userToken, locks);
      enqueueSnackbar(response.message || 'Other locks updated successfully', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' },
      });
    } catch (error: any) {
      console.error('Error updating other locks:', error);
      enqueueSnackbar(error.message || 'Error updating other locks', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' },
      });
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = (field: VisibleLockKey, invert?: boolean) => (
    _event: React.ChangeEvent<HTMLInputElement>,
    checked: boolean
  ) => {
    const storedValue = invert ? !checked : checked;
    setLocks((prev) => ({
      ...prev,
      [field]: storedValue,
    }));
  };

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - Other Lock` : 'Other Lock'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs
          heading="Other Lock"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'Other Lock' },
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
            {SECTIONS.map((section) => (
              <Grid key={section.title} xs={12} md={section.title === 'Services' ? 12 : 6}>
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
                    <Iconify icon={section.icon} width={22} sx={{ color: 'primary.main' }} />
                    <Typography variant="subtitle1" fontWeight={700}>
                      {section.title}
                    </Typography>
                  </Box>

                  <CardContent sx={{ p: 0, '&:last-child': { pb: 0 } }}>
                    <Stack divider={<Divider />}>
                      {section.items.map((item) => {
                        const storedEnabled = locks[item.key];
                        const enabled = item.invert ? !storedEnabled : storedEnabled;
                        return (
                          <Box
                            key={item.key}
                            sx={{
                              px: 2.5,
                              py: 1.75,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: 2,
                            }}
                          >
                            <Box sx={{ minWidth: 0, pr: 1 }}>
                              <Typography variant="body2" fontWeight={600}>
                                {item.label}
                              </Typography>
                              {item.description && (
                                <Typography
                                  variant="caption"
                                  color="text.secondary"
                                  sx={{ display: 'block', mt: 0.5, lineHeight: 1.4 }}
                                >
                                  {item.description}
                                </Typography>
                              )}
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
                              onChange={handleToggle(item.key, item.invert)}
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
