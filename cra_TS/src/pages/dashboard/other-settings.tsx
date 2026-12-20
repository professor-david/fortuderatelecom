// react
import { Helmet } from 'react-helmet-async';
import { useState, useEffect } from 'react';
// @mui
import { useTheme } from '@mui/material/styles';
import {
  Container,
  Grid,
  Stack,
  Typography,
  Card,
  Box,
  Breadcrumbs,
  Link,
  Button,
  Chip,
  Alert,
  CardContent,
  useMediaQuery,
  CircularProgress,
  Divider,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Paper,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Avatar
} from '@mui/material';
// react-icons
import {
  HiOutlineCurrencyDollar,
  HiOutlineUserGroup,
  HiOutlineStar,
  HiOutlineSparkles,
  HiOutlineArrowUp,
  HiOutlineGlobeAlt,
  HiOutlineCog6Tooth,
  HiOutlineShieldCheck,
  HiOutlineCheckCircle,
  HiOutlineDocumentText,
  HiOutlineChatBubbleLeftRight,
  HiOutlinePhone,
  HiOutlineEnvelope,
  HiOutlineComputerDesktop,
  HiOutlineServer,
  HiOutlineLockClosed,
  HiOutlineKey,
  HiOutlineBell
} from 'react-icons/hi2';
// auth
import { useAuthContext } from '../../auth/useAuthContext';
// layouts
import DashboardLayout from '../../layouts/dashboard';
// components
import { useSettingsContext } from '../../components/settings';
import LoadingScreen from '../../components/loading-screen';
import { useSnackbar } from '../../components/snackbar';
// hooks
import { useSettings } from '../../hooks/useSettings';
// services
import { apiClient } from '../../services/api-config';

// ----------------------------------------------------------------------



// ----------------------------------------------------------------------

interface UpgradePricing {
  affliate_price: number;
  agent_price: number;
  awuf_price: number;
}

interface WebsiteRequestForm {
  url: string;
}

export default function OtherSettingsPage() {
  const { user } = useAuthContext();
  const theme = useTheme();
  const { themeStretch } = useSettingsContext();
  const { general } = useSettings();
  const { enqueueSnackbar } = useSnackbar();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  // State management
  const [loading, setLoading] = useState(true);
  const [upgrading, setUpgrading] = useState<string | null>(null);
  const [pricing, setPricing] = useState<UpgradePricing>({
    affliate_price: 0,
    agent_price: 0,
    awuf_price: 0
  });
  const [error, setError] = useState('');

  // Account upgrade states
  const [selectedUpgrade, setSelectedUpgrade] = useState('');
  const [upgradePrice, setUpgradePrice] = useState(0);

  // Website request states
  const [websiteDialogOpen, setWebsiteDialogOpen] = useState(false);
  const [websiteForm, setWebsiteForm] = useState<WebsiteRequestForm>({
    url: ''
  });
  const [submittingWebsite, setSubmittingWebsite] = useState(false);

  // Affiliate upgrade states
  const [affiliateDialogOpen, setAffiliateDialogOpen] = useState(false);
  const [affiliateUrl, setAffiliateUrl] = useState('');

  // Icon wrapper
  const IconWrapper = ({ icon: Icon, size }: { icon: any; size: number }) => {
    return <Icon size={size} />;
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Upgrade options
  const upgradeOptions = [
    {
      value: 'awuf',
      label: 'AWUF Package',
      price: pricing.awuf_price,
      description: 'Perfect for individuals starting their VTU business',
      features: ['All AWUF features',  'Priority support' ]
    },
    {
      value: 'agent',
      label: 'Agent Package',
      price: pricing.agent_price,
      description: 'Enhanced features for growing businesses',
      features: ['All AWUF features',  'Priority support', 'High discounts' ]
    },
    {
      value: 'affiliate',
      label: 'Affiliate Package',
      price: pricing.affliate_price,
      description: 'Premium package with maximum benefits',
      features: ['All Agent features', 'Best pricing rates', '24/7 dedicated support', 'Full API access', 'API WEBSITE']
    }
  ];

  // Website features
  const websiteFeatures = [
    'User Authentication & Registration',
    'VTU Services Integration (Data, Airtime, Cable, Bills, ETC )',
    'Payment Gateway Integration',
    'Admin Dashboard & Management',
    'Transaction History & Reports',
    'API Documentation & Access',
    'Mobile Responsive Design',
    'Custom Domain & SSL Certificate',
    
    'Email & SMS Notifications',
    'Multi-user Support',
    'Security Features & Encryption'
  ];

  // Load upgrade pricing from settings
  const loadUpgradePricing = async () => {
    try {
      setLoading(true);
      setError('');

      // Fetch settings from API using apiClient
      const response = await apiClient.get('/website/app/setting');

      if (response.data.status === 'success' && response.data.setting) {
        setPricing({
          affliate_price: response.data.setting.affliate_price || 30000,
          agent_price: response.data.setting.agent_price || 0,
          awuf_price: response.data.setting.awuf_price || 3000
        });
      } else {
        throw new Error('Failed to load pricing information');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load upgrade pricing');
      enqueueSnackbar('Failed to load upgrade pricing', { variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  // Handle upgrade selection change
  const handleUpgradeChange = (upgradeType: string) => {
    setSelectedUpgrade(upgradeType);
    const selectedOption = upgradeOptions.find(option => option.value === upgradeType);
    setUpgradePrice(selectedOption?.price || 0);
  };

  // Handle account upgrade
  const handleUpgrade = async () => {
    if (!selectedUpgrade) {
      enqueueSnackbar('Please select an upgrade package', { variant: 'error' });
      return;
    }

    if (!user) {
      enqueueSnackbar('Please login to upgrade your account', { variant: 'error' });
      return;
    }

    // Get username from user object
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

      let response;

      switch (selectedUpgrade) {
        case 'affiliate':
          // Affiliate upgrade requires URL input, so open dialog
          setAffiliateDialogOpen(true);
          setUpgrading(null); // Reset upgrading state
          return;
        case 'agent':
          response = await apiClient.get(`/upgrade/agent/${username}/user`);
          break;
        case 'awuf':
          response = await apiClient.get(`/upgrade/awuf/${username}/user`);
          break;
      }

      if (response && response.data.status === 'success') {
        enqueueSnackbar(`${selectedUpgrade.charAt(0).toUpperCase() + selectedUpgrade.slice(1)} upgrade successful!`, {
          variant: 'success'
        });
        // Reset selection
        setSelectedUpgrade('');
        setUpgradePrice(0);
      } else if (response) {
        throw new Error(response.data.message || `Failed to upgrade to ${selectedUpgrade}`);
      } else {
        throw new Error(`Failed to upgrade to ${selectedUpgrade}`);
      }
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || `Failed to upgrade to ${selectedUpgrade}`;
      enqueueSnackbar(errorMessage, { variant: 'error' });
    } finally {
      setUpgrading(null);
    }
  };

  // Format URL helper function
  const formatUrl = (url: string): string => {
    if (!url) return '';

    // Remove any leading/trailing whitespace
    const cleanUrl = url.trim();

    // If URL already has protocol, return as is
    if (cleanUrl.startsWith('http://') || cleanUrl.startsWith('https://')) {
      return cleanUrl;
    }

    // If URL starts with www., add https://
    if (cleanUrl.startsWith('www.')) {
      return `https://${cleanUrl}`;
    }

    // Otherwise, add https://www. prefix
    return `https://www.${cleanUrl}`;
  };

  // Handle website request
  const handleWebsiteRequest = async () => {
    if (!websiteForm.url) {
      enqueueSnackbar('Please enter your website URL', { variant: 'error' });
      return;
    }

    if (!user?.username) {
      enqueueSnackbar('User information not available', { variant: 'error' });
      return;
    }

    try {
      setSubmittingWebsite(true);

      // Format the URL before sending
      const formattedUrl = formatUrl(websiteForm.url);

      const response = await apiClient.post('/website/affliate/user', {
        username: user.username,
        url: formattedUrl
      });

      if (response.data.status === 'success') {
        enqueueSnackbar('Website request submitted successfully! Your account has been debited.', { variant: 'success' });
        setWebsiteDialogOpen(false);
        // Reset form
        setWebsiteForm({
          url: ''
        });
      } else {
        throw new Error(response.data.message || 'Failed to submit website request');
      }
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to submit website request';
      enqueueSnackbar(errorMessage, { variant: 'error' });
    } finally {
      setSubmittingWebsite(false);
    }
  };

  // Handle affiliate upgrade with URL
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

      // Format the URL before sending
      const formattedUrl = formatUrl(affiliateUrl);

      const response = await apiClient.post('/upgrade/api/user', {
        username: username,
        url: formattedUrl
      });

      if (response.data.status === 'success') {
        enqueueSnackbar('Affiliate upgrade request submitted successfully! Admins will review your request.', {
          variant: 'success'
        });
        setAffiliateDialogOpen(false);
        setAffiliateUrl('');
        setSelectedUpgrade('');
        setUpgradePrice(0);
      } else {
        throw new Error(response.data.message || 'Failed to submit affiliate upgrade request');
      }
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to submit affiliate upgrade request';
      enqueueSnackbar(errorMessage, { variant: 'error' });
    } finally {
      setUpgrading(null);
    }
  };

  // Load data on component mount
  useEffect(() => {
    loadUpgradePricing();
  }, []);

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - Other Settings` : 'Other Settings'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'} sx={{ px: { xs: 2, md: 4 } }}>
        <Box sx={{ py: 3 }}>
          {/* Header */}
          <Box sx={{ mb: 1 }}>
            <Typography variant="h4" sx={{ fontWeight: 700 }}>
              Other Settings
            </Typography>
           
          </Box>

          {/* Breadcrumb */}
          <Breadcrumbs separator="." sx={{ mb: 3 }}>
            <Link href="/dashboard" color="inherit" underline="hover">
              Dashboard
            </Link>
            <Typography color="text.primary">Other Settings</Typography>
          </Breadcrumbs>

          {/* Error Alert */}
          {error && (
            <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
              {error}
            </Alert>
          )}

          {/* Current Account Info */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                <Avatar sx={{ bgcolor: 'primary.main' }}>
                  <IconWrapper icon={HiOutlineUserGroup} size={24} />
                </Avatar>
                <Box>
                  <Typography variant="h6">Current Account Status</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {user?.displayName || user?.email}
                  </Typography>
                </Box>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Typography variant="body1">Account Type:</Typography>
                <Chip
                  label={user?.type || 'Basic'}
                  color="primary"
                  size="small"
                  sx={{ fontWeight: 600 }}
                />
              </Box>
            </CardContent>
          </Card>

          {/* Main Services Grid */}
          <Grid container spacing={3}>
            {/* Account Upgrade Section */}
            <Grid item xs={12} md={6}>
              <Card sx={{ height: '100%' }}>
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                    <Avatar sx={{ bgcolor: 'warning.main' }}>
                      <IconWrapper icon={HiOutlineArrowUp} size={24} />
                    </Avatar>
                    <Box>
                      <Typography variant="h6">Account Upgrade</Typography>
                      <Typography variant="body2" color="text.secondary">
                        Upgrade to unlock premium features
                      </Typography>
                    </Box>
                  </Box>

                  <Stack spacing={3}>
                    <FormControl fullWidth>
                      <InputLabel>Select Upgrade Package</InputLabel>
                      <Select
                        value={selectedUpgrade}
                        label="Select Upgrade Package"
                        onChange={(e) => handleUpgradeChange(e.target.value)}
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

                    {selectedUpgrade && (
                      <Paper sx={{ p: 2, bgcolor: 'grey.50' }}>
                        <Typography variant="h6" color="primary" sx={{ mb: 1 }}>
                          {formatCurrency(upgradePrice)}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                          {upgradeOptions.find(opt => opt.value === selectedUpgrade)?.description}
                        </Typography>
                        <List dense>
                          {upgradeOptions.find(opt => opt.value === selectedUpgrade)?.features.map((feature, index) => (
                            <ListItem key={index} sx={{ py: 0.5 }}>
                              <ListItemIcon sx={{ minWidth: 32 }}>
                                <IconWrapper icon={HiOutlineCheckCircle} size={16} />
                              </ListItemIcon>
                              <ListItemText
                                primary={feature}
                                primaryTypographyProps={{ variant: 'body2' }}
                              />
                            </ListItem>
                          ))}
                        </List>
                      </Paper>
                    )}

                    <Button
                      fullWidth
                      variant="contained"
                      size="large"
                      onClick={handleUpgrade}
                      disabled={!selectedUpgrade || upgrading === selectedUpgrade}
                      startIcon={upgrading === selectedUpgrade ? <CircularProgress size={20} /> : <IconWrapper icon={HiOutlineArrowUp} size={20} />}
                      sx={{ fontWeight: 600 }}
                    >
                      {upgrading === selectedUpgrade ? 'Processing...' : 'Upgrade Account'}
                    </Button>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>

            {/* VTU Website Request Section */}
            <Grid item xs={12} md={6}>
              <Card sx={{ height: '100%' }}>
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                    <Avatar sx={{ bgcolor: 'success.main' }}>
                      <IconWrapper icon={HiOutlineGlobeAlt} size={24} />
                    </Avatar>
                    <Box>
                      <Typography variant="h6">VTU Website Request</Typography>
                      <Typography variant="body2" color="text.secondary">
                        Get a custom VTU website built for you
                      </Typography>
                    </Box>
                  </Box>

                  <Stack spacing={3}>
                    <Paper sx={{ p: 2, bgcolor: 'success.lighter' }}>
                      <Typography variant="h6" color="success.dark" sx={{ mb: 1 }}>
                        Starting from {formatCurrency(pricing.affliate_price)}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Professional VTU website with all features included
                      </Typography>
                    </Paper>

                    <Box>
                      <Typography variant="subtitle2" sx={{ mb: 2 }}>
                        What's Included:
                      </Typography>
                      <Grid container spacing={1}>
                        {websiteFeatures.slice(0, 6).map((feature, index) => (
                          <Grid item xs={12} key={index}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <IconWrapper icon={HiOutlineCheckCircle} size={16} />
                              <Typography variant="body2">{feature}</Typography>
                            </Box>
                          </Grid>
                        ))}
                        <Grid item xs={12}>
                          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                            + {websiteFeatures.length - 6} more features...
                          </Typography>
                        </Grid>
                      </Grid>
                    </Box>

                    <Button
                      fullWidth
                      variant="contained"
                      size="large"
                      color="success"
                      onClick={() => setWebsiteDialogOpen(true)}
                      startIcon={<IconWrapper icon={HiOutlineGlobeAlt} size={20} />}
                      sx={{ fontWeight: 600 }}
                    >
                      Request Website
                    </Button>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

        </Box>
      </Container>

      {/* Website Request Dialog */}
      <Dialog open={websiteDialogOpen} onClose={() => setWebsiteDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <IconWrapper icon={HiOutlineGlobeAlt} size={24} />
            Request VTU Website
          </Box>
        </DialogTitle>
        <DialogContent>
          <Stack spacing={3} sx={{ mt: 1 }}>
            <Alert severity="info">
              <Typography variant="body2">
                <strong>Cost:</strong> ₦{formatCurrency(pricing.affliate_price).replace('₦', '')} will be deducted from your wallet balance.
              </Typography>
            </Alert>

            <Alert severity="warning">
              <Typography variant="body2">
                Please provide the domain URL where you want your VTU website to be hosted.
                The URL must include https:// or www. (e.g., https://yourdomain.com or www.yourdomain.com)
              </Typography>
            </Alert>

            <TextField
              fullWidth
              label="Website URL *"
              value={websiteForm.url}
              onChange={(e) => setWebsiteForm({ ...websiteForm, url: e.target.value })}
              placeholder="yourdomain.com"
              helperText={
                websiteForm.url
                  ? `Will be formatted as: ${formatUrl(websiteForm.url)}`
                  : "Enter your domain (we'll automatically add https:// if needed)"
              }
            />

            <Box>
              <Typography variant="subtitle2" sx={{ mb: 2 }}>
                What's Included in Your VTU Website:
              </Typography>
              <Grid container spacing={1}>
                {websiteFeatures.map((feature, index) => (
                  <Grid item xs={12} key={index}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <IconWrapper icon={HiOutlineCheckCircle} size={16} />
                      <Typography variant="body2">{feature}</Typography>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </Box>

            <Alert severity="success">
              <Typography variant="body2">
                <strong>Next Steps:</strong> After payment, our team will contact you within 24 hours to begin development.
                Your website will be ready in 2-4 weeks.
              </Typography>
            </Alert>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={() => setWebsiteDialogOpen(false)}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleWebsiteRequest}
            disabled={submittingWebsite}
            startIcon={submittingWebsite ? <CircularProgress size={20} /> : <IconWrapper icon={HiOutlineGlobeAlt} size={20} />}
          >
            {submittingWebsite ? 'Submitting...' : 'Submit Request'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Affiliate Upgrade Dialog */}
      <Dialog open={affiliateDialogOpen} onClose={() => setAffiliateDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <IconWrapper icon={HiOutlineCurrencyDollar} size={24} />
            Affiliate Package Upgrade
          </Box>
        </DialogTitle>
        <DialogContent>
          <Stack spacing={3} sx={{ mt: 1 }}>
            <Alert severity="info">
              <Typography variant="body2">
                <strong>Cost:</strong> {formatCurrency(pricing.affliate_price)}
              </Typography>
              <Typography variant="body2" sx={{ mt: 1 }}>
                This is a request-based upgrade. Admins will review your application and approve it manually.
              </Typography>
            </Alert>

            <Alert severity="warning">
              <Typography variant="body2">
                Please provide your website URL for verification.
                The URL must include https:// or www. (e.g., https://yourdomain.com or www.yourdomain.com)
              </Typography>
            </Alert>

            <TextField
              fullWidth
              label="Website URL *"
              value={affiliateUrl}
              onChange={(e) => setAffiliateUrl(e.target.value)}
              placeholder="yourdomain.com"
              helperText={
                affiliateUrl
                  ? `Will be formatted as: ${formatUrl(affiliateUrl)}`
                  : "Enter your website domain (we'll automatically add https:// if needed)"
              }
            />

            <Box>
              <Typography variant="subtitle2" sx={{ mb: 2 }}>
                Affiliate/API Package Benefits:
              </Typography>
              <List dense>
                {upgradeOptions.find(opt => opt.value === 'affiliate')?.features.map((feature, index) => (
                  <ListItem key={index} sx={{ py: 0.5 }}>
                    <ListItemIcon sx={{ minWidth: 32 }}>
                      <IconWrapper icon={HiOutlineCheckCircle} size={16} />
                    </ListItemIcon>
                    <ListItemText
                      primary={feature}
                      primaryTypographyProps={{ variant: 'body2' }}
                    />
                  </ListItem>
                ))}
              </List>
            </Box>

            <Alert severity="success">
              <Typography variant="body2">
                <strong>Next Steps:</strong> After submitting, admins will review your request and contact you within 24-48 hours.
              </Typography>
            </Alert>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={() => setAffiliateDialogOpen(false)}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleAffiliateUpgrade}
            disabled={upgrading === 'affiliate'}
            startIcon={upgrading === 'affiliate' ? <CircularProgress size={20} /> : <IconWrapper icon={HiOutlineCurrencyDollar} size={20} />}
          >
            {upgrading === 'affiliate' ? 'Submitting...' : 'Submit Request'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
