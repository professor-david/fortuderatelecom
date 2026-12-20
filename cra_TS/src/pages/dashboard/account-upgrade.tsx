// react
import { Helmet } from 'react-helmet-async';
import { useState, useEffect } from 'react';
// @mui
import {
  Container,
  Grid,
  Stack,
  Button,
  Typography,
  Card,
  Box,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Chip,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
// auth
import { useAuthContext } from '../../auth/useAuthContext';
// components
import { useSettingsContext } from '../../components/settings';
import LoadingScreen from '../../components/loading-screen';
import CustomBreadcrumbs from '../../components/custom-breadcrumbs';
import { useSnackbar } from '../../components/snackbar';
import Iconify from '../../components/iconify';
// routes
import { PATH_DASHBOARD } from '../../routes/paths';
// hooks
import { useSettings } from '../../hooks/useSettings';
// services
import { apiClient } from '../../services/api-config';

// ----------------------------------------------------------------------

type UpgradeOption = {
  value: string;
  label: string;
  price: number;
  description: string;
  features: string[];
};

export default function AccountUpgradePage() {
  const { user } = useAuthContext();
  const { themeStretch } = useSettingsContext();
  const { general } = useSettings();
  const { enqueueSnackbar } = useSnackbar();

  const [loading, setLoading] = useState(true);
  const [upgrading, setUpgrading] = useState<string | null>(null);
  const [selectedUpgrade, setSelectedUpgrade] = useState('');
  const [upgradePrice, setUpgradePrice] = useState(0);
  const [pricing, setPricing] = useState({
    affliate_price: 0,
    agent_price: 0,
    awuf_price: 0,
  });

  const [affiliateDialogOpen, setAffiliateDialogOpen] = useState(false);
  const [affiliateUrl, setAffiliateUrl] = useState('');

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);

  const upgradeOptions: UpgradeOption[] = [
    {
      value: 'awuf',
      label: 'AWUF Package',
      price: pricing.awuf_price,
      description: 'Perfect for individuals starting their VTU business',
      features: ['All AWUF features', 'Priority support'],
    },
    {
      value: 'agent',
      label: 'Agent Package',
      price: pricing.agent_price,
      description: 'Enhanced features for growing businesses',
      features: ['All AWUF features', 'Priority support', 'High discounts'],
    },
    {
      value: 'affiliate',
      label: 'Affiliate Package',
      price: pricing.affliate_price,
      description: 'Premium package with maximum benefits',
      features: [
        'All Agent features',
        'Best pricing rates',
        '24/7 dedicated support',
        'Full API access',
        'API WEBSITE',
      ],
    },
  ];

  const selectedOption = upgradeOptions.find((option) => option.value === selectedUpgrade);

  const formatUrl = (url: string): string => {
    const cleanUrl = url.trim();
    if (!cleanUrl) return '';
    if (cleanUrl.startsWith('http://') || cleanUrl.startsWith('https://')) return cleanUrl;
    if (cleanUrl.startsWith('www.')) return `https://${cleanUrl}`;
    return `https://www.${cleanUrl}`;
  };

  useEffect(() => {
    const loadUpgradePricing = async () => {
      try {
        setLoading(true);
        const response = await apiClient.get('/website/app/setting');
        if (response.data.status === 'success' && response.data.setting) {
          setPricing({
            affliate_price: response.data.setting.affliate_price || 30000,
            agent_price: response.data.setting.agent_price || 0,
            awuf_price: response.data.setting.awuf_price || 3000,
          });
        } else {
          throw new Error('Failed to load pricing information');
        }
      } catch (err: any) {
        enqueueSnackbar(err.message || 'Failed to load upgrade pricing', { variant: 'error' });
      } finally {
        setLoading(false);
      }
    };

    loadUpgradePricing();
  }, [enqueueSnackbar]);

  const handleUpgradeChange = (upgradeType: string) => {
    setSelectedUpgrade(upgradeType);
    const option = upgradeOptions.find((item) => item.value === upgradeType);
    setUpgradePrice(option?.price || 0);
  };

  const handleUpgrade = async () => {
    if (!selectedUpgrade) {
      enqueueSnackbar('Please select an upgrade package', { variant: 'error' });
      return;
    }

    if (!user) {
      enqueueSnackbar('Please login to upgrade your account', { variant: 'error' });
      return;
    }

    const username = user.username || user.email;
    if (!username) {
      enqueueSnackbar('User information not available. Please login again.', { variant: 'error' });
      return;
    }

    const accessToken = localStorage.getItem('accessToken');
    if (!accessToken) {
      enqueueSnackbar('Authentication required. Please login again.', { variant: 'error' });
      return;
    }

    try {
      setUpgrading(selectedUpgrade);

      if (selectedUpgrade === 'affiliate') {
        setAffiliateDialogOpen(true);
        setUpgrading(null);
        return;
      }

      let response;
      if (selectedUpgrade === 'agent') {
        response = await apiClient.get(`/upgrade/agent/${username}/user`);
      } else if (selectedUpgrade === 'awuf') {
        response = await apiClient.get(`/upgrade/awuf/${username}/user`);
      }

      if (response?.data?.status === 'success') {
        enqueueSnackbar(
          `${selectedUpgrade.charAt(0).toUpperCase() + selectedUpgrade.slice(1)} upgrade successful!`,
          { variant: 'success' }
        );
        setSelectedUpgrade('');
        setUpgradePrice(0);
      } else {
        throw new Error(response?.data?.message || `Failed to upgrade to ${selectedUpgrade}`);
      }
    } catch (err: any) {
      enqueueSnackbar(
        err.response?.data?.message || err.message || `Failed to upgrade to ${selectedUpgrade}`,
        { variant: 'error' }
      );
    } finally {
      setUpgrading(null);
    }
  };

  const handleAffiliateUpgrade = async () => {
    if (!affiliateUrl) {
      enqueueSnackbar('Please enter your website URL', { variant: 'error' });
      return;
    }

    if (!user) {
      enqueueSnackbar('Please login to upgrade your account', { variant: 'error' });
      return;
    }

    const username = user.username || user.email;
    if (!username) {
      enqueueSnackbar('User information not available. Please login again.', { variant: 'error' });
      return;
    }

    try {
      setUpgrading('affiliate');
      const response = await apiClient.post('/upgrade/api/user', {
        username,
        url: formatUrl(affiliateUrl),
      });

      if (response.data.status === 'success') {
        enqueueSnackbar(
          'Affiliate upgrade request submitted successfully! Admins will review your request.',
          { variant: 'success' }
        );
        setAffiliateDialogOpen(false);
        setAffiliateUrl('');
        setSelectedUpgrade('');
        setUpgradePrice(0);
      } else {
        throw new Error(response.data.message || 'Failed to submit affiliate upgrade request');
      }
    } catch (err: any) {
      enqueueSnackbar(
        err.response?.data?.message || err.message || 'Failed to submit affiliate upgrade request',
        { variant: 'error' }
      );
    } finally {
      setUpgrading(null);
    }
  };

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - Account Upgrade` : 'Account Upgrade'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'} sx={{ px: { xs: 1.5, sm: 2, md: 3 }, pb: 4 }}>
        <CustomBreadcrumbs
          heading="Account Upgrade"
          links={[
            { name: 'Dashboard', href: PATH_DASHBOARD.general.app },
            { name: 'Account Upgrade' },
          ]}
          sx={{ mb: 3 }}
        />

        <Grid container>
          <Grid item xs={12} md={8} lg={6}>
            <Card
              elevation={0}
              sx={{
                maxWidth: 560,
                mx: { xs: 'auto', md: 0 },
                p: { xs: 2.5, sm: 3.5 },
                borderRadius: 3,
                bgcolor: '#FFFFFF',
                border: '1px solid',
                borderColor: 'divider',
                boxShadow: '0 2px 16px rgba(145, 158, 171, 0.14)',
              }}
            >
              <Stack spacing={3}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                    Current Package
                  </Typography>
                  <Chip
                    label={user?.type || 'SMART'}
                    color="primary"
                    size="small"
                    sx={{ fontWeight: 700 }}
                  />
                </Box>

                <FormControl fullWidth>
                  <InputLabel shrink>Upgrade Package</InputLabel>
                  <Select
                    value={selectedUpgrade}
                    label="Upgrade Package"
                    onChange={(e) => handleUpgradeChange(e.target.value)}
                    displayEmpty
                    notched
                    renderValue={(value) => {
                      if (!value) {
                        return (
                          <Typography component="span" sx={{ color: 'text.secondary' }}>
                            Choose a package
                          </Typography>
                        );
                      }
                      const option = upgradeOptions.find((item) => item.value === value);
                      return option
                        ? `${option.label} - ${formatCurrency(option.price)}`
                        : String(value);
                    }}
                  >
                    {upgradeOptions.map((option) => (
                      <MenuItem key={option.value} value={option.value}>
                        <Box>
                          <Typography variant="subtitle2">{option.label}</Typography>
                          <Typography variant="caption" color="text.secondary">
                            {formatCurrency(option.price)}
                          </Typography>
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                {selectedOption && (
                  <Box
                    sx={{
                      p: 2.5,
                      borderRadius: 2,
                      bgcolor: 'background.neutral',
                      border: '1px solid',
                      borderColor: 'divider',
                    }}
                  >
                    <Typography variant="h5" color="primary.main" sx={{ fontWeight: 700, mb: 1 }}>
                      {formatCurrency(upgradePrice)}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                      {selectedOption.description}
                    </Typography>
                    <List dense disablePadding>
                      {selectedOption.features.map((feature) => (
                        <ListItem key={feature} sx={{ px: 0, py: 0.35 }}>
                          <ListItemIcon sx={{ minWidth: 28 }}>
                            <Iconify icon="eva:checkmark-circle-2-outline" width={16} />
                          </ListItemIcon>
                          <ListItemText
                            primary={feature}
                            primaryTypographyProps={{ variant: 'body2' }}
                          />
                        </ListItem>
                      ))}
                    </List>
                  </Box>
                )}

                <Button
                  fullWidth
                  variant="contained"
                  size="large"
                  onClick={handleUpgrade}
                  disabled={!selectedUpgrade || upgrading === selectedUpgrade}
                  startIcon={
                    upgrading === selectedUpgrade ? (
                      <CircularProgress size={20} color="inherit" />
                    ) : (
                      <Iconify icon="eva:arrow-upward-fill" width={20} />
                    )
                  }
                  sx={{
                    py: 2,
                    fontWeight: 600,
                    bgcolor: 'primary.main',
                    '&:hover': { bgcolor: 'primary.dark' },
                  }}
                >
                  {upgrading === selectedUpgrade ? 'Processing...' : 'Upgrade Account'}
                </Button>
              </Stack>
            </Card>
          </Grid>
        </Grid>
      </Container>

      <Dialog
        open={affiliateDialogOpen}
        onClose={() => setAffiliateDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Affiliate Package Upgrade</DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ mt: 1 }}>
            <Alert severity="info">
              Cost: {formatCurrency(pricing.affliate_price)}. This is a request-based upgrade —
              admins will review and approve manually.
            </Alert>
            <TextField
              fullWidth
              label="Website URL"
              value={affiliateUrl}
              onChange={(e) => setAffiliateUrl(e.target.value)}
              placeholder="yourdomain.com"
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={() => setAffiliateDialogOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleAffiliateUpgrade}
            disabled={upgrading === 'affiliate'}
            startIcon={
              upgrading === 'affiliate' ? <CircularProgress size={20} color="inherit" /> : undefined
            }
          >
            {upgrading === 'affiliate' ? 'Submitting...' : 'Submit Request'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
