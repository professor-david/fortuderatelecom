// react
import { Helmet } from 'react-helmet-async';
import React, { useState, useEffect } from 'react';
// @mui
import { alpha } from '@mui/material/styles';
import {
  Container,
  Card,
  Stack,
  Typography,
  Alert,
  Grid,
  IconButton,
  Tooltip,
  Chip,
  Divider,
  Button,
  Box,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  Tabs,
  Tab,
  Avatar,
} from '@mui/material';
// hooks
import { useSettings } from '../../../hooks/useSettings';
import { useSettingsContext } from '../../../components/settings';
import { useAuthContext } from '../../../auth/useAuthContext';
import { useSnackbar } from '../../../components/snackbar';
// routes
import { PATH_DASHBOARD } from '../../../routes/paths';
// components
import CustomBreadcrumbs from '../../../components/custom-breadcrumbs';
import Iconify from '../../../components/iconify';
import LoadingScreen from '../../../components/loading-screen';
// services
import { apiClient } from '../../../services/api-config';
import { manualFundingService, AdminBankDetails, ManualFundingRequest } from '../../../services/user/manual-funding';
import { isOn, isOff } from '../../../constants/statusFlags';
import DotMfbLogo from '../../../components/logos/DotMfbLogo';

// ----------------------------------------------------------------------

interface VirtualAccount {
  bankName: string;
  accountNumber: string;
  accountName: string;
  bankCode: string;
  logoText: string;
  logoBg: string;
  logoDark?: boolean;
  logoUrl?: string;
  logoElement?: React.ReactNode;
  description: string;
  charges?: string;
  recommended?: boolean;
}

// ----------------------------------------------------------------------

export default function FundWalletPage() {
  const { themeStretch } = useSettingsContext();
  const { general } = useSettings();
  const { enqueueSnackbar } = useSnackbar();
  const { user, refreshUser } = useAuthContext();

  const [loading, setLoading] = useState(true);
  const [systemSettings, setSystemSettings] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  // Manual funding state
  const [showManualFundingDialog, setShowManualFundingDialog] = useState(false);
  const [manualFundingLoading, setManualFundingLoading] = useState(false);
  const [adminBankDetails, setAdminBankDetails] = useState<AdminBankDetails | null>(null);
  const [manualFundingData, setManualFundingData] = useState<ManualFundingRequest>({
    amount: 0,
    bank_name: '',
    account_number: '',
    account_name: '',
    reference: '',
    narration: '',
  });
  const [manualFundingErrors, setManualFundingErrors] = useState<{ [key: string]: string }>({});
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null);

  const [currentTab, setCurrentTab] = useState(0);

  const TABS = [
    { value: 0, label: 'Auto Funding' },
    { value: 1, label: 'Manual Funding' },
  ];

  // Refresh user data when page becomes visible
  useEffect(() => {
    const handleVisibilityChange = async () => {
      if (!document.hidden && refreshUser) {
        await refreshUser();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [refreshUser]);

  // Fetch system settings and account status
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        if (refreshUser) await refreshUser();

        const settingsResponse = await apiClient.get('/website/app/setting');
        if (settingsResponse.data.status === 'success') {
          setSystemSettings(settingsResponse.data);
        }

        const accessToken = localStorage.getItem('accessToken');
        if (user && accessToken) {
          try {
            // with saved KYC the backend asks the providers for any missing account (one attempt per visit)
            await apiClient.get(`/check/account/status/${accessToken}/secure`);
            if (refreshUser) await refreshUser();
          } catch (accountErr: any) {
            // Non-critical — continue without account status
          }
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user?.id, refreshUser]);

  // Load admin bank details when Manual Funding tab is selected
  useEffect(() => {
    if (currentTab === 1 && !adminBankDetails) {
      loadAdminBankDetails();
    }
  }, [currentTab, adminBankDetails]);

  // Manual funding functions
  const loadAdminBankDetails = async () => {
    try {
      const details = await manualFundingService.getAdminBankDetails();
      setAdminBankDetails(details);
    } catch (error: any) {
      enqueueSnackbar('Failed to load bank details', { variant: 'error' });
    }
  };

  const handleManualFundingInputChange =
    (field: string) => (event: React.ChangeEvent<HTMLInputElement | { value: unknown }>) => {
      const value = event.target.value as string;
      setManualFundingData((prev) => ({
        ...prev,
        [field]: field === 'amount' ? parseFloat(value) || 0 : value,
      }));
      if (manualFundingErrors[field]) {
        setManualFundingErrors((prev) => ({ ...prev, [field]: '' }));
      }
    };

  const validateManualFundingForm = () => {
    const errors: { [key: string]: string } = {};

    if (!manualFundingData.amount || manualFundingData.amount < 100) {
      errors.amount = 'Amount must be at least ₦100';
    }

    if (adminBankDetails) {
      const minAmount = parseFloat(adminBankDetails.min);
      const maxAmount = parseFloat(adminBankDetails.max.replace(/,/g, ''));

      if (manualFundingData.amount < minAmount) {
        errors.amount = `Amount must be at least ₦${minAmount.toLocaleString()}`;
      }
      if (manualFundingData.amount > maxAmount) {
        errors.amount = `Amount cannot exceed ₦${maxAmount.toLocaleString()}`;
      }
    }

    if (!manualFundingData.bank_name.trim()) errors.bank_name = 'Bank name is required';
    if (!manualFundingData.account_number.trim()) errors.account_number = 'Account number is required';
    if (!manualFundingData.account_name.trim()) errors.account_name = 'Account name is required';
    if (!manualFundingData.reference.trim()) errors.reference = 'Reference is required';
    if (!receiptFile) errors.receipt = 'Please upload your transfer receipt';

    setManualFundingErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleManualFundingSubmit = async () => {
    if (!validateManualFundingForm()) return;

    try {
      setManualFundingLoading(true);

      const userToken = localStorage.getItem('accessToken');
      if (!userToken) throw new Error('Authentication required');

      const requestData: ManualFundingRequest = {
        ...manualFundingData,
        receipt_file: receiptFile || undefined,
      };

      const response = await manualFundingService.submitManualFundingRequest(userToken, requestData);

      if (response.status === 'success') {
        enqueueSnackbar('Manual funding request submitted successfully! Admin will review and process your request.', {
          variant: 'success',
          anchorOrigin: { vertical: 'top', horizontal: 'right' },
        });

        setManualFundingData({
          amount: 0,
          bank_name: '',
          account_number: '',
          account_name: '',
          reference: '',
          narration: '',
        });
        setReceiptFile(null);
        setReceiptPreview(null);
        setShowManualFundingDialog(false);
      } else {
        throw new Error(response.message || 'Failed to submit manual funding request');
      }
    } catch (error: any) {
      enqueueSnackbar(
        error.response?.data?.message || error.message || 'Failed to submit manual funding request',
        { variant: 'error', anchorOrigin: { vertical: 'top', horizontal: 'right' } }
      );
    } finally {
      setManualFundingLoading(false);
    }
  };

  const handleCloseManualFundingDialog = () => {
    setShowManualFundingDialog(false);
    setManualFundingData({
      amount: 0,
      bank_name: '',
      account_number: '',
      account_name: '',
      reference: '',
      narration: '',
    });
    setReceiptFile(null);
    setReceiptPreview(null);
    setManualFundingErrors({});
  };

  const handleOpenManualFundingDialog = async () => {
    setShowManualFundingDialog(true);
    if (!adminBankDetails) {
      await loadAdminBankDetails();
    }
  };

  // Copy to clipboard with fallback
  const copyToClipboard = async (text: string, label: string) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        enqueueSnackbar(`${label} copied to clipboard!`, { variant: 'success' });
        return;
      }

      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'absolute';
      textArea.style.left = '-9999px';
      textArea.style.top = '-9999px';
      textArea.style.opacity = '0';
      textArea.style.pointerEvents = 'none';
      textArea.setAttribute('readonly', '');
      textArea.setAttribute('tabindex', '-1');
      document.body.appendChild(textArea);
      textArea.select();
      textArea.setSelectionRange(0, 99999);
      const successful = document.execCommand('copy');
      document.body.removeChild(textArea);

      if (successful) {
        enqueueSnackbar(`${label} copied to clipboard!`, { variant: 'success' });
      } else {
        throw new Error('Copy command failed');
      }
    } catch (err) {
      const isMobile = /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/.test(
        navigator.userAgent.toLowerCase()
      );
      if (isMobile) {
        alert(`Please copy this ${label.toLowerCase()} manually:\n\n${text}`);
      } else {
        prompt(`Copy this ${label.toLowerCase()}:`, text);
      }
      enqueueSnackbar(`Please copy the ${label.toLowerCase()} manually`, { variant: 'warning' });
    }
  };

  // ------------------ System settings flags ------------------

  const payvesselEnabled = isOn(systemSettings?.setting?.payvessel);
  const virjupayEnabled = isOn(systemSettings?.setting?.virjupay);

  // Charge display helpers
  const pvChargeRaw = systemSettings?.setting?.payvessel_charge || '0';
  const pvChargeType = systemSettings?.setting?.payvessel_charge_type || 'fixed';
  const payvesselChargeText =
    isOff(pvChargeRaw)
      ? 'Free'
      : pvChargeType === 'percent'
      ? `${pvChargeRaw}% charge`
      : `₦${pvChargeRaw} charge`;

  const virjuChargeRaw = systemSettings?.setting?.virjupay_charge || '0';
  const virjupayChargeText = isOff(virjuChargeRaw)
    ? 'Free'
    : Number(virjuChargeRaw) <= 20
    ? `${virjuChargeRaw}% charge`
    : `₦${virjuChargeRaw} charge`;

  // ------------------ Virtual accounts ------------------

  const virtualAccounts: VirtualAccount[] = user
    ? [
        ...(virjupayEnabled && user.virjupay_dotmfb
          ? [
              {
                bankName: 'DOT MFB',
                accountNumber: user.virjupay_dotmfb,
                accountName: user.name,
                bankCode: '000283',
                logoText: 'DOT',
                logoBg: '#ffffff',
                logoElement: <DotMfbLogo size={32} />,
                description: 'VirjuPay dedicated account (DOT MFB)',
                charges: virjupayChargeText,
                recommended: true,
              },
            ]
          : []),
        // Payvessel (9PSB + PalmPay)
        ...(payvesselEnabled || user.payvessel_9psb || user.payvessel_palmpay
          ? [
              ...(user.payvessel_palmpay
                ? [
                    {
                      bankName: 'PalmPay',
                      accountNumber: user.payvessel_palmpay,
                      accountName: user.name,
                      bankCode: '999991',
                      logoText: 'PP',
                      logoBg: '#f5f5f5',
                      logoUrl: 'https://www.palmpay.com/_next/static/media/logo.0wv~imdq~cwkl.png',
                      description: 'PalmPay Virtual Account (Payvessel)',
                      charges: payvesselChargeText,
                    },
                  ]
                : []),
              ...(user.payvessel_9psb
                ? [
                    {
                      bankName: '9PSB',
                      accountNumber: user.payvessel_9psb,
                      accountName: user.name,
                      bankCode: '120001',
                      logoText: '9PSB',
                      logoBg: '#f5f5f5',
                      logoUrl: 'https://9psb.com.ng/wp-content/uploads/2024/10/9PSB-NEW-logo-GREEN.png',
                      description: '9 Payment Service Bank (Payvessel)',
                      charges: payvesselChargeText,
                    },
                  ]
                : []),
            ]
          : []),
      ]
    : [];

  const hasVirtualAccounts = virtualAccounts.length > 0;

  // ------------------ Render ------------------

  if (loading) return <LoadingScreen />;

  return (
    <>
      <Helmet>
        <title>{general?.app_name ? `${general.app_name} - Fund Wallet` : 'Fund Wallet'}</title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs
          heading="Fund Wallet"
          links={[
            { name: 'Dashboard', href: PATH_DASHBOARD.root },
            { name: 'Fund Wallet' },
          ]}
        />

        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Stack spacing={3}>
              <Card>
                <Tabs
                  value={currentTab}
                  onChange={(e, newValue) => setCurrentTab(newValue)}
                  variant="fullWidth"
                  textColor="primary"
                  indicatorColor="primary"
                  sx={{
                    borderBottom: 1,
                    borderColor: 'divider',
                    '& .MuiTab-root': {
                      minHeight: 64,
                      fontSize: '0.875rem',
                      fontWeight: 600,
                    },
                    '& .Mui-selected': {
                      color: 'primary.main',
                    },
                    '& .MuiTabs-indicator': {
                      bgcolor: 'secondary.main',
                      height: 3,
                    },
                  }}
                >
                  {TABS.map((tab) => (
                    <Tab
                      key={tab.value}
                      label={tab.label}
                      sx={{ alignItems: 'flex-start', py: 2 }}
                    />
                  ))}
                </Tabs>

                <Box sx={{ p: 3 }}>
                  {/* Auto Funding Tab */}
                  {currentTab === 0 && (
                    <Stack spacing={3}>
                      {hasVirtualAccounts ? (
                        <Grid container spacing={2}>
                          {virtualAccounts.map((account, index) => (
                            <Grid item xs={12} sm={6} key={index}>
                              <Card
                                sx={{
                                  p: 3,
                                  height: '100%',
                                  border: '1px solid',
                                  borderColor: 'divider',
                                  transition: 'all 0.3s ease',
                                  cursor: 'pointer',
                                  '&:hover': {
                                    transform: 'translateY(-4px)',
                                    boxShadow: 3,
                                    borderColor: 'primary.main',
                                  },
                                }}
                                onClick={() => copyToClipboard(account.accountNumber, 'Account number')}
                              >
                                <Stack spacing={2}>
                                  {/* Bank Header */}
                                  <Stack
                                    direction="row"
                                    alignItems="center"
                                    justifyContent="space-between"
                                  >
                                    <Stack direction="row" alignItems="center" spacing={1.5}>
                                      <Avatar
                                        src={account.logoUrl}
                                        sx={{
                                          bgcolor: account.logoBg,
                                          width: 48,
                                          height: 48,
                                          fontSize: '0.72rem',
                                          fontWeight: 800,
                                          letterSpacing: 0.5,
                                          border: account.logoUrl ? '1px solid' : 'none',
                                          borderColor: 'divider',
                                          '& img': {
                                            objectFit: 'contain',
                                            padding: '6px',
                                          },
                                        }}
                                      >
                                        {account.logoElement ?? account.logoText}
                                      </Avatar>
                                      <Box>
                                        <Typography
                                          variant="subtitle1"
                                          fontWeight="bold"
                                          lineHeight={1.2}
                                        >
                                          {account.bankName}
                                        </Typography>
                                      </Box>
                                    </Stack>
                                    <Chip
                                      label={account.charges || 'Free'}
                                      size="small"
                                      color={
                                        account.charges === 'Free' || !account.charges
                                          ? 'success'
                                          : 'warning'
                                      }
                                      sx={{ fontWeight: 700, fontSize: '0.7rem' }}
                                    />
                                  </Stack>

                                  {/* Account Details */}
                                  <Stack spacing={1}>
                                    <Box>
                                      <Typography variant="caption" color="text.secondary">
                                        Account Number
                                      </Typography>
                                      <Typography variant="h6" fontWeight="bold" letterSpacing={1.5}>
                                        {account.accountNumber}
                                      </Typography>
                                    </Box>
                                    <Box>
                                      <Typography variant="caption" color="text.secondary">
                                        Account Name
                                      </Typography>
                                      <Typography variant="body2" fontWeight="medium">
                                        {account.accountName}
                                      </Typography>
                                    </Box>
                                  </Stack>

                                  {/* Copy Button */}
                                  <Button
                                    variant="outlined"
                                    startIcon={<Iconify icon="mdi:content-copy" />}
                                    fullWidth
                                    size="small"
                                    sx={{ borderRadius: 1.5 }}
                                  >
                                    Copy Account Number
                                  </Button>
                                </Stack>
                              </Card>
                            </Grid>
                          ))}
                        </Grid>
                      ) : (
                        <Alert severity="info">
                          <Typography variant="body2">
                            No virtual accounts available. Please contact support to set up your
                            accounts.
                          </Typography>
                        </Alert>
                      )}
                    </Stack>
                  )}

                  {/* Manual Funding Tab */}
                  {currentTab === 1 && (
                    <Stack spacing={2}>
                      {adminBankDetails && (
                        <Card
                          sx={{
                            p: { xs: 2, sm: 2.5 },
                            bgcolor: 'primary.lighter',
                            border: '1px solid',
                            borderColor: (theme) => alpha(theme.palette.primary.main, 0.28),
                            backgroundImage: (theme) =>
                              `linear-gradient(135deg, ${theme.palette.primary.lighter} 0%, ${alpha(
                                theme.palette.secondary.lighter,
                                0.65
                              )} 100%)`,
                          }}
                        >
                          <Stack spacing={1.5}>
                            <Stack direction="row" alignItems="center" spacing={1}>
                              <Box
                                sx={{
                                  width: 32,
                                  height: 32,
                                  borderRadius: '50%',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  bgcolor: 'primary.main',
                                  color: 'primary.contrastText',
                                  flexShrink: 0,
                                }}
                              >
                                <Iconify icon="mdi:bank" width={18} />
                              </Box>
                              <Typography variant="subtitle1" color="primary.dark" fontWeight={700}>
                                Transfer to Our Account
                              </Typography>
                            </Stack>

                            <Box
                              sx={{
                                display: 'grid',
                                gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                                gap: 1.25,
                              }}
                            >
                              <Stack spacing={0.25}>
                                <Typography variant="caption" color="text.secondary">
                                  Bank Name
                                </Typography>
                                <Typography variant="body2" fontWeight={700}>
                                  {adminBankDetails.bank_name}
                                </Typography>
                              </Stack>
                              <Stack spacing={0.25}>
                                <Typography variant="caption" color="text.secondary">
                                  Account Name
                                </Typography>
                                <Typography variant="body2" fontWeight={700}>
                                  {adminBankDetails.account_name}
                                </Typography>
                              </Stack>
                              <Stack spacing={0.25} sx={{ gridColumn: { sm: '1 / -1' } }}>
                                <Typography variant="caption" color="text.secondary">
                                  Account Number
                                </Typography>
                                <Stack direction="row" alignItems="center" spacing={0.75}>
                                  <Typography
                                    variant="subtitle1"
                                    fontWeight={800}
                                    letterSpacing={1}
                                    color="primary.main"
                                    sx={{ lineHeight: 1.3 }}
                                  >
                                    {adminBankDetails.account_number}
                                  </Typography>
                                  <IconButton
                                    size="small"
                                    onClick={() =>
                                      copyToClipboard(
                                        adminBankDetails.account_number,
                                        'Account number'
                                      )
                                    }
                                    sx={{
                                      color: 'secondary.dark',
                                      bgcolor: 'secondary.lighter',
                                      width: 28,
                                      height: 28,
                                      '&:hover': {
                                        bgcolor: 'secondary.light',
                                        color: 'secondary.darker',
                                      },
                                    }}
                                  >
                                    <Iconify icon="mdi:content-copy" width={14} />
                                  </IconButton>
                                </Stack>
                              </Stack>
                            </Box>

                            <Divider sx={{ borderColor: (theme) => alpha(theme.palette.primary.main, 0.16) }} />

                            <Stack direction="row" alignItems="center" justifyContent="space-between">
                              <Typography variant="caption" color="text.secondary" fontWeight={600}>
                                Minimum Amount
                              </Typography>
                              <Typography variant="subtitle1" fontWeight={800} color="primary.main">
                                ₦{parseFloat(adminBankDetails.min).toLocaleString()}
                              </Typography>
                            </Stack>
                          </Stack>
                        </Card>
                      )}

                      <Button
                        variant="contained"
                        color="primary"
                        size="large"
                        startIcon={<Iconify icon="mdi:bank-transfer" />}
                        onClick={handleOpenManualFundingDialog}
                        sx={{
                          py: 1.5,
                          fontWeight: 700,
                          bgcolor: 'primary.main',
                          '&:hover': { bgcolor: 'primary.dark' },
                          boxShadow: (theme) => `0 8px 16px ${alpha(theme.palette.primary.main, 0.24)}`,
                        }}
                      >
                        Fill Info
                      </Button>
                    </Stack>
                  )}
                </Box>
              </Card>
            </Stack>
          </Grid>
        </Grid>
      </Container>

      {/* Manual Funding Dialog */}
      <Dialog
        open={showManualFundingDialog}
        onClose={() => !manualFundingLoading && handleCloseManualFundingDialog()}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3, boxShadow: 24 } }}
      >
        <DialogTitle
          sx={{
            pb: 1,
            background: (theme) =>
              `linear-gradient(90deg, ${alpha(theme.palette.primary.main, 0.1)} 0%, ${alpha(
                theme.palette.secondary.main,
                0.08
              )} 100%)`,
          }}
        >
          <Stack direction="row" alignItems="center" spacing={2}>
            <Box
              sx={{
                p: 1.5,
                borderRadius: 2,
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
              }}
            >
              <Iconify icon="mdi:bank-transfer" width={24} />
            </Box>
            <Stack spacing={0.5}>
              <Typography variant="h5" fontWeight="bold" color="primary.dark">
                Manual Funding Request
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Submit your bank transfer details
              </Typography>
            </Stack>
          </Stack>
        </DialogTitle>

        <DialogContent sx={{ pt: 2 }}>
          <Stack spacing={4}>
            <Alert
              severity="warning"
              icon={<Iconify icon="mdi:information" width={22} />}
              sx={{
                borderRadius: 2,
                bgcolor: 'secondary.lighter',
                color: 'secondary.darker',
                border: '1px solid',
                borderColor: (theme) => alpha(theme.palette.secondary.main, 0.35),
                '& .MuiAlert-icon': { color: 'secondary.dark' },
              }}
            >
              <Typography variant="body2">
                <strong>Note:</strong> Make sure you input the correct amount and details else
                payment will be forfeited.
              </Typography>
            </Alert>

            <Stack spacing={2}>
              <Typography variant="h6" fontWeight="bold">
                Transfer Details
              </Typography>

              <Stack spacing={2}>
                <TextField
                  fullWidth
                  label="Amount Sent"
                  placeholder={`Enter amount (min: ₦${adminBankDetails?.min || '1000'})`}
                  value={manualFundingData.amount || ''}
                  onChange={handleManualFundingInputChange('amount')}
                  error={!!manualFundingErrors.amount}
                  helperText={
                    manualFundingErrors.amount ||
                    `Minimum: ₦${adminBankDetails?.min || '1000'}`
                  }
                  disabled={manualFundingLoading}
                  InputProps={{
                    startAdornment: <Typography sx={{ mr: 1 }}>₦</Typography>,
                  }}
                />

                <TextField
                  fullWidth
                  label="Bank you sent from"
                  placeholder="Type the bank name (e.g. Opay, PalmPay, GTBank)"
                  value={manualFundingData.bank_name}
                  onChange={handleManualFundingInputChange('bank_name')}
                  error={!!manualFundingErrors.bank_name}
                  helperText={
                    manualFundingErrors.bank_name ||
                    'Enter the bank or wallet you transferred from'
                  }
                  disabled={manualFundingLoading}
                />

                <TextField
                  fullWidth
                  label="Your Account Number"
                  placeholder="Enter your account number"
                  value={manualFundingData.account_number}
                  onChange={handleManualFundingInputChange('account_number')}
                  error={!!manualFundingErrors.account_number}
                  helperText={manualFundingErrors.account_number}
                  disabled={manualFundingLoading}
                />

                <TextField
                  fullWidth
                  label="Your Account Name"
                  placeholder="Enter your account name"
                  value={manualFundingData.account_name}
                  onChange={handleManualFundingInputChange('account_name')}
                  error={!!manualFundingErrors.account_name}
                  helperText={manualFundingErrors.account_name}
                  disabled={manualFundingLoading}
                />

                <TextField
                  fullWidth
                  label="Reference / Transaction ID"
                  placeholder="Enter transaction reference"
                  value={manualFundingData.reference}
                  onChange={handleManualFundingInputChange('reference')}
                  error={!!manualFundingErrors.reference}
                  helperText={manualFundingErrors.reference}
                  disabled={manualFundingLoading}
                />

                {/* Receipt Upload */}
                <Stack spacing={1}>
                  <Typography variant="subtitle2" color="text.primary">
                    Upload Transfer Receipt *
                  </Typography>

                  <Box
                    sx={{
                      border: '2px dashed',
                      borderColor: manualFundingErrors.receipt
                        ? 'error.main'
                        : receiptFile
                        ? 'primary.light'
                        : 'grey.300',
                      borderRadius: 2,
                      p: 3,
                      textAlign: 'center',
                      bgcolor: receiptFile ? 'primary.lighter' : 'grey.50',
                      cursor: 'pointer',
                      '&:hover': {
                        borderColor: manualFundingErrors.receipt ? 'error.main' : 'primary.main',
                        bgcolor: receiptFile ? 'primary.lighter' : (theme) => alpha(theme.palette.primary.main, 0.06),
                      },
                    }}
                    onClick={() => document.getElementById('receipt-upload')?.click()}
                  >
                    <input
                      id="receipt-upload"
                      type="file"
                      accept="image/*,.pdf"
                      style={{ display: 'none' }}
                      disabled={manualFundingLoading}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;

                        const maxSize = 5 * 1024 * 1024;
                        const allowedTypes = [
                          'image/jpeg',
                          'image/jpg',
                          'image/png',
                          'image/gif',
                          'application/pdf',
                        ];

                        if (file.size > maxSize) {
                          enqueueSnackbar('File size must be less than 5MB', {
                            variant: 'error',
                          });
                          return;
                        }
                        if (!allowedTypes.includes(file.type)) {
                          enqueueSnackbar('File must be an image (JPEG, PNG, GIF) or PDF', {
                            variant: 'error',
                          });
                          return;
                        }

                        setReceiptFile(file);

                        if (file.type.startsWith('image/')) {
                          const reader = new FileReader();
                          reader.onload = (e) =>
                            setReceiptPreview(e.target?.result as string);
                          reader.readAsDataURL(file);
                        } else {
                          setReceiptPreview(null);
                        }

                        if (manualFundingErrors.receipt) {
                          setManualFundingErrors((prev) => ({ ...prev, receipt: '' }));
                        }
                      }}
                    />

                    {receiptFile ? (
                      <Stack spacing={1} alignItems="center">
                        <Iconify icon="mdi:check-circle" width={32} color="primary.main" />
                        <Typography variant="body2" color="primary.main" fontWeight="bold">
                          {receiptFile.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Click to change file
                        </Typography>
                      </Stack>
                    ) : (
                      <Stack spacing={1} alignItems="center">
                        <Iconify icon="mdi:cloud-upload" width={32} color="primary.light" />
                        <Typography variant="body2" color="text.secondary">
                          Click to upload receipt (Image or PDF)
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Max file size: 5MB
                        </Typography>
                      </Stack>
                    )}
                  </Box>

                  {manualFundingErrors.receipt && (
                    <Typography variant="caption" color="error.main">
                      {manualFundingErrors.receipt}
                    </Typography>
                  )}

                  {receiptPreview && (
                    <Box
                      sx={{
                        p: 2,
                        border: '1px solid',
                        borderColor: 'grey.300',
                        borderRadius: 2,
                        bgcolor: 'background.paper',
                      }}
                    >
                      <Typography variant="subtitle2" gutterBottom>
                        Receipt Preview:
                      </Typography>
                      <Box
                        component="img"
                        src={receiptPreview}
                        alt="Receipt preview"
                        sx={{
                          width: '100%',
                          maxWidth: 300,
                          height: 'auto',
                          borderRadius: 1,
                          border: '1px solid',
                          borderColor: 'grey.200',
                        }}
                      />
                    </Box>
                  )}
                </Stack>
              </Stack>
            </Stack>
          </Stack>
        </DialogContent>

        <DialogActions sx={{ p: 3, pt: 0 }}>
          <Button
            onClick={handleCloseManualFundingDialog}
            disabled={manualFundingLoading}
            variant="outlined"
            color="inherit"
            size="large"
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            color="primary"
            onClick={handleManualFundingSubmit}
            disabled={manualFundingLoading}
            startIcon={
              manualFundingLoading ? (
                <CircularProgress size={20} color="inherit" />
              ) : (
                <Iconify icon="mdi:bank-transfer" />
              )
            }
            size="large"
            sx={{
              minWidth: 140,
              fontWeight: 700,
              bgcolor: 'primary.main',
              '&:hover': { bgcolor: 'primary.dark' },
              boxShadow: (theme) => `0 8px 16px ${alpha(theme.palette.secondary.main, 0.28)}`,
            }}
          >
            {manualFundingLoading ? 'Submitting...' : 'Submit Request'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
