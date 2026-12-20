// react
import { Helmet } from 'react-helmet-async';
import React, { useState, useEffect } from 'react';
// @mui
import { alpha, useTheme } from '@mui/material/styles';
import {
  Container,
  Grid,
  Stack,
  Button,
  Typography,
  Card,
  Box,
  IconButton,
} from '@mui/material';
// auth
import { useAuthContext } from '../../auth/useAuthContext';
// hooks
import { useSettings } from '../../hooks/useSettings';
import { isOn, isOff } from '../../constants/statusFlags';
import { useOptimizedDashboard } from '../../hooks/useOptimizedDashboard';
import useCopyToClipboard from '../../hooks/useCopyToClipboard';
import NotificationPopup, { useNotificationPopup } from '../../components/notification/NotificationPopup';
// layouts
// components
import { useSettingsContext } from '../../components/settings';
import LoadingScreen from '../../components/loading-screen';
import Iconify from '../../components/iconify';
import { useSnackbar } from '../../components/snackbar';
// sections
import { AppWelcome, AppFeatured, BankingInviteFriends } from '../../sections/@dashboard/general/app';
// routes
import { PATH_ADMIN, PATH_DASHBOARD } from '../../routes/paths';
// assets
import { SeoIllustration } from '../../assets/illustrations';
import {
  iconData,
  iconAirtime,
  iconCable,
  iconBill,
  iconResult,
  iconDataCard,
  iconSms,
  iconBounceTransfer,
  iconAirtime2Cash,
  iconRechargeCard,
  iconPerson,
} from '../../assets/data';



// ----------------------------------------------------------------------

// dasboard layout 

// ----------------------------------------------------------------------

export default function GeneralAppPage() {
  const { user, refreshUser } = useAuthContext();
  const { general, settings, features, bank, refreshSettings } = useSettings();
  const { enqueueSnackbar } = useSnackbar();
  const { copy } = useCopyToClipboard();
  
  // Automated bank transfer tab state
  const [autoFundTab, setAutoFundTab] = useState(0);

  // Copy to clipboard function with snackbar notification
  const handleCopyToClipboard = async (text: string, label: string) => {
    const success = await copy(text);
    if (success) {
      enqueueSnackbar(`${label} copy successful`, { variant: 'success' });
    } else {
      // Fallback for browsers that don't support clipboard API
      try {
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
        textArea.setSelectionRange(0, text.length);

        if (document.execCommand('copy')) {
          enqueueSnackbar(`${label} copy successful`, { variant: 'success' });
        } else {
          enqueueSnackbar('Failed to copy to clipboard', { variant: 'error' });
        }
        document.body.removeChild(textArea);
      } catch (error) {
        console.error('Failed to copy to clipboard:', error);
        enqueueSnackbar('Failed to copy to clipboard', { variant: 'error' });
      }
    }
  };

  // Debug features data
  console.log('🎯 [App] Features data:', features);
  console.log('🎯 [App] Features length:', features?.length);
  const {
    dashboardData,
    loading,
    refetchBackground,
  } = useOptimizedDashboard();

  // Sync wallet balance and funding accounts from DB when opening or returning to dashboard
  // Run once on mount + when tab becomes visible — do not depend on refetchBackground/refreshUser
  // identities (those used to change every fetch and fired thousands of API requests after login/register)
  useEffect(() => {
    const syncFromServer = async () => {
      if (refreshUser) {
        await refreshUser();
      }
      refetchBackground();
    };

    syncFromServer();

    const onVisible = () => {
      if (!document.hidden) {
        syncFromServer();
      }
    };

    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Notification popup hook
  const { showNotification, checkAndShowNotification, closeNotification } = useNotificationPopup();

  // Check and show notification when component mounts and settings are available
  useEffect(() => {
    if (settings?.notif_show && settings?.notif_message) {
      // Small delay to ensure dashboard has loaded
      setTimeout(() => {
        checkAndShowNotification(settings.notif_show, settings.notif_message);
      }, 1000);
    }
  }, [settings?.notif_show, settings?.notif_message, checkAndShowNotification]);


  const theme = useTheme();
  const { themeStretch } = useSettingsContext();

  // State for balance visibility
  const [showBalance, setShowBalance] = useState(true);

  // Create reusable variable for username since it's used in multiple places
  const username = user?.username || 'User';
  const firstName = user?.name?.split(' ')[0] || username;

  const userType = user?.type || 'SMART';
  // Upgrade service tile only while still on SMART package
  const showUpgradeService = userType === 'SMART';

  // Extract real user data from auth context
  const walletBalance = parseFloat(user?.bal?.replace(/,/g, '') || '0');
  const referralBalance = parseFloat(user?.refbal?.replace(/,/g, '') || '0');
  const todayTransactions = dashboardData?.todayTransactions || 0;
  const dataPurchasedToday = dashboardData?.dataPurchasedToday || 0;
  const dataPurchasedTodayGB = dashboardData?.dataPurchasedTodayGB || '0GB';

  // Format currency
  const formatCurrency = (amount: number) => new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 2,
  }).format(amount);

  const summaryMetricCards = [
    {
      id: 'wallet',
      label: 'Wallet Balance',
      value: formatCurrency(walletBalance),
      icon: 'mdi:wallet',
      color: theme.palette.primary.main, // navy blue wash
      wash: 0.12,
    },
    {
      id: 'earning',
      label: 'Earning Balance',
      value: formatCurrency(referralBalance),
      icon: 'mdi:cash-multiple',
      color: theme.palette.secondary.main, // gold icon, lighter wash
      wash: 0.04,
    },
    {
      id: 'data',
      label: 'Data Purchased Today',
      value: dataPurchasedTodayGB,
      icon: 'mdi:chart-donut-variant',
      color: theme.palette.info.main, // cyan wash
      wash: 0.12,
    },
  ];

  // Get time-based greeting
  const getGreeting = () => {
    const hours = new Date().getHours();
    if (hours < 12) return 'Morning';
    if (hours < 18) return 'Afternoon';
    return 'Evening';
  };

  // Show beautiful loading screen for initial critical data load
  if (loading.critical) {
    return <LoadingScreen />;
  }

  // VTU Services — compact white cards + primary-colored mask icons
  const vtuServices = [
    { title: 'Buy Data', iconSrc: iconData, href: '/dashboard/data' },
    { title: 'Buy Airtime', iconSrc: iconAirtime, href: '/dashboard/airtime' },
    { title: 'Airtime 2 Cash', iconSrc: iconAirtime2Cash, href: '/dashboard/airtime-to-cash' },
    { title: 'Electricity Bill', iconSrc: iconBill, href: '/dashboard/electricity' },
    { title: 'Cable Subscription', iconSrc: iconCable, href: '/dashboard/cable' },
    { title: 'Bounce to Wallet', iconSrc: iconBounceTransfer, href: '/dashboard/bonus-to-wallet' },
    { title: 'Bulk SMS', iconSrc: iconSms, href: '/dashboard/bulk-sms' },
    { title: 'Result Checker', iconSrc: iconResult, href: '/dashboard/result-checker' },
    { title: 'Data Card', iconSrc: iconDataCard, href: '/dashboard/data-card' },
    { title: 'Recharge Card', iconSrc: iconRechargeCard, href: '/dashboard/recharge-card' },
    ...(showUpgradeService
      ? [{ title: 'Account Upgrade', iconSrc: iconPerson, href: PATH_DASHBOARD.user.accountUpgrade }]
      : []),
  ];

  // Debug user type for admin button
  console.log('🔍 [Dashboard] User type check:', {
    userType: user?.type,
    isAdmin: user?.type === 'ADMIN',
    user
  });

  // Loading is now handled by the skeleton above

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - Dashboard` : 'Dashboard'}
        </title>
      </Helmet>

      <Container
        maxWidth={themeStretch ? false : 'xl'}
        sx={{ px: { xs: 1.5, sm: 2, md: 3 }, pb: { xs: 3, md: 4 } }}
      >
        <Stack spacing={{ xs: 2, md: 3 }}>
          {/* Welcome Section with Feature Image (respects admin Feature System lock) */}
          <Grid container spacing={{ xs: 2, md: 3 }}>
            <Grid
              item
              xs={12}
              md={isOn(settings?.is_feature) && features?.length > 0 ? 8 : 12}
              sx={{ display: 'flex' }}
            >
              <AppWelcome
                sx={{
                  width: '100%',
                  minHeight: { xs: 'auto', xl: 320 },
                }}
                greeting={getGreeting()}
                userName={firstName}
                needsVerification={isOff(user?.kyc) && user?.type !== 'ADMIN'}
                verifyHref={PATH_DASHBOARD.user.kyc}
                img={
                  <SeoIllustration
                    sx={{
                      display: { xs: 'none', sm: 'block' },
                      p: 1,
                      width: { sm: 200, md: 280 },
                      height: { sm: 120, md: 180 },
                      margin: { xs: 'auto', md: 'inherit' },
                    }}
                  />
                }
                actions={
                  <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    spacing={1.25}
                    sx={{ width: { xs: '100%', sm: 'auto' } }}
                  >
                    <Button
                      variant="contained"
                      color="secondary"
                      href={PATH_DASHBOARD.user.fundWallet}
                      sx={{
                        textTransform: 'none',
                        fontWeight: 700,
                        borderRadius: 2,
                        minWidth: { xs: '100%', sm: 220 },
                        px: { xs: 3, md: 4 },
                        py: { xs: 1.15, md: 1.35 },
                        fontSize: { xs: '0.9rem', md: '0.95rem' },
                        color: 'secondary.contrastText',
                        boxShadow: (t) => `0 4px 12px ${alpha(t.palette.secondary.main, 0.35)}`,
                        '&:hover': {
                          bgcolor: 'secondary.dark',
                          color: '#fff',
                        },
                      }}
                    >
                      Fund Wallet
                    </Button>
                    {user?.type === 'ADMIN' && (
                      <Button
                        variant="contained"
                        href={PATH_ADMIN.root}
                        startIcon={<Iconify icon="mdi:shield-account" width={20} />}
                        size="small"
                        sx={{
                          textTransform: 'none',
                          fontWeight: 600,
                          borderRadius: 2,
                          bgcolor: '#d32f2f',
                          '&:hover': { bgcolor: '#b71c1c' },
                        }}
                      >
                        Admin
                      </Button>
                    )}
                  </Stack>
                }
              />
            </Grid>

            {/* Featured carousel — only when Feature System is ON and images exist */}
            {isOn(settings?.is_feature) && features?.length > 0 && (
              <Grid item xs={12} md={4}>
                <AppFeatured
                  list={features.map((feature, index) => ({
                    id: feature.id?.toString() || index.toString(),
                    title: feature.title,
                    description: feature.description,
                    image: feature.image
                  }))}
                />
              </Grid>
            )}
          </Grid>

          {/* Automated Bank Transfer — VirjuPay first, then Payvessel */}
          {(user?.virjupay_dotmfb || user?.payvessel_9psb || user?.payvessel_palmpay) && (() => {
            const pvChargeRaw = settings?.payvessel_charge || '0';
            const pvChargeType = settings?.payvessel_charge_type || 'fixed';
            const pvChargeText = isOff(pvChargeRaw)
              ? 'FREE'
              : pvChargeType === 'percent' ? `${pvChargeRaw}%` : `₦${pvChargeRaw}`;

            const virjuChargeRaw = settings?.virjupay_charge || '0';
            const virjuChargeText = isOff(virjuChargeRaw)
              ? 'FREE'
              : Number(virjuChargeRaw) <= 20
              ? `${virjuChargeRaw}%`
              : `₦${virjuChargeRaw}`;

            const accounts = [
              user?.virjupay_dotmfb && {
                label: 'DOT MFB',
                number: user.virjupay_dotmfb,
                bank: 'DOT Microfinance Bank',
                chargeText: virjuChargeText,
                color: '#1B4332',
                recommended: true,
              },
              user?.payvessel_palmpay && { label: 'PALMPAY', number: user.payvessel_palmpay, bank: 'PalmPay', chargeText: pvChargeText, color: '#1877F2' },
              user?.payvessel_9psb && { label: '9PSB', number: user.payvessel_9psb, bank: '9 Payment Service Bank', chargeText: pvChargeText, color: '#FF6B00' },
            ].filter(Boolean) as { label: string; number: string; bank: string; chargeText: string; color: string; recommended?: boolean }[];

            const safeTab = Math.min(autoFundTab, accounts.length - 1);
            const active  = accounts[safeTab];

            return (
              <Box sx={{ mt: 2, maxWidth: { xs: '100%', md: 640 }, mx: { xs: 0, md: 'auto' } }}>
                <Typography
                  variant="h6"
                  sx={{ fontWeight: 700, mb: 2, fontSize: { xs: '1.05rem', md: '1.15rem' }, color: 'text.primary' }}
                >
                  Payment Bank Details
                </Typography>

                {/* Pill bank tabs */}
                <Box
                  sx={{
                    display: 'flex',
                    p: 0.5,
                    mb: 2.5,
                    borderRadius: 2,
                    bgcolor: alpha(theme.palette.grey[500], 0.12),
                    overflowX: 'auto',
                    gap: 0.5,
                  }}
                >
                  {accounts.map((a, index) => {
                    const selected = safeTab === index;
                    return (
                      <Box
                        key={`${a.label}-${index}`}
                        component="button"
                        type="button"
                        onClick={() => setAutoFundTab(index)}
                        sx={{
                          flex: 1,
                          minWidth: 88,
                          border: 0,
                          cursor: 'pointer',
                          borderRadius: 1.5,
                          py: 1,
                          px: 1.5,
                          fontWeight: 700,
                          fontSize: '0.78rem',
                          letterSpacing: 0.2,
                          transition: 'all 0.2s ease',
                          bgcolor: selected ? 'primary.main' : 'transparent',
                          color: selected ? '#fff' : 'text.secondary',
                          boxShadow: selected ? `0 2px 8px ${alpha(theme.palette.primary.main, 0.35)}` : 'none',
                          '&:hover': {
                            bgcolor: selected ? 'primary.main' : alpha(theme.palette.grey[500], 0.16),
                          },
                        }}
                      >
                        {a.label}
                      </Box>
                    );
                  })}
                </Box>

                {active && (
                  <Card
                    elevation={0}
                    sx={{
                      p: { xs: 2.25, sm: 3 },
                      borderRadius: 3,
                      bgcolor: 'background.paper',
                      border: `1px solid ${alpha(theme.palette.grey[500], 0.14)}`,
                      boxShadow: (t) =>
                        t.palette.mode === 'light'
                          ? '0 2px 16px rgba(145, 158, 171, 0.12)'
                          : '0 2px 16px rgba(0, 0, 0, 0.28)',
                    }}
                  >
                    <Stack direction="row" spacing={1.5} alignItems="flex-start" sx={{ mb: 2.5 }}>
                      <Box
                        sx={{
                          width: 40,
                          height: 40,
                          borderRadius: '50%',
                          bgcolor: alpha(theme.palette.grey[500], 0.12),
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <Iconify icon="mdi:bank" width={20} sx={{ color: 'text.secondary' }} />
                      </Box>
                      <Box>
                        <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.3 }}>
                          Fund Wallet via Bank Transfer
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                          Transfer to the account below to automatically fund your wallet.
                        </Typography>
                      </Box>
                    </Stack>

                    <Grid container spacing={1.5} sx={{ mb: 2.5 }}>
                      <Grid item xs={6}>
                        <Box
                          sx={{
                            p: 1.75,
                            borderRadius: 2,
                            bgcolor: alpha('#36B37E', 0.08),
                          }}
                        >
                          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                            Bank Name
                          </Typography>
                          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                            {active.bank}
                          </Typography>
                        </Box>
                      </Grid>
                      <Grid item xs={6}>
                        <Box
                          sx={{
                            p: 1.75,
                            borderRadius: 2,
                            bgcolor: alpha('#36B37E', 0.08),
                          }}
                        >
                          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                            Account Name
                          </Typography>
                          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                            {user?.name || 'User'}
                          </Typography>
                        </Box>
                      </Grid>
                    </Grid>

                    <Box
                      sx={{
                        p: { xs: 2, sm: 2.5 },
                        borderRadius: 2.5,
                        border: '2px dashed',
                        borderColor: alpha(theme.palette.primary.main, 0.45),
                        bgcolor: alpha(theme.palette.primary.main, 0.03),
                        textAlign: 'center',
                      }}
                    >
                      <Typography
                        variant="body2"
                        sx={{ color: 'primary.main', fontWeight: 500, mb: 1, fontSize: '0.85rem' }}
                      >
                        Make transfer to the account number below
                      </Typography>
                      <Stack direction="row" alignItems="center" justifyContent="center" spacing={1}>
                        <Typography
                          sx={{
                            fontWeight: 800,
                            fontSize: { xs: '1.65rem', sm: '2rem' },
                            letterSpacing: 1,
                            color: 'primary.main',
                            lineHeight: 1.1,
                          }}
                        >
                          {active.number}
                        </Typography>
                        <IconButton
                          size="small"
                          onClick={() => handleCopyToClipboard(active.number, `${active.bank} account`)}
                          sx={{
                            color: 'primary.main',
                            bgcolor: alpha(theme.palette.primary.main, 0.08),
                            '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.16) },
                          }}
                        >
                          <Iconify icon="mdi:content-copy" width={18} />
                        </IconButton>
                      </Stack>
                    </Box>

                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mt: 1.75, textAlign: 'center', fontSize: '0.8rem' }}
                    >
                      Charges:{' '}
                      <Box component="span" sx={{ fontWeight: 700, color: 'text.primary' }}>
                        {active.chargeText === 'FREE' ? 'FREE' : `${active.chargeText} charge`}
                      </Box>
                    </Typography>
                  </Card>
                )}
              </Box>
            );
          })()}







          {/* Wallet / earning / data summary cards */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(3, 1fr)' },
              gap: { xs: 2, sm: 2, md: 3 },
              mt: { xs: 1, md: 2 },
              width: 1,
            }}
          >
            {summaryMetricCards
              .filter((metric) => metric.id !== 'earning' || isOn(settings?.referral))
              .map((metric) => (
              <Card
                key={metric.id}
                elevation={0}
                sx={{
                  position: 'relative',
                  overflow: 'hidden',
                  width: 1,
                  display: 'flex',
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: { xs: 2, md: 2.25 },
                  p: { xs: 2.75, sm: 3, md: 3 },
                  minHeight: { xs: 100, sm: 108, md: 112 },
                  borderRadius: { xs: 3, md: 4 },
                  bgcolor: 'background.paper',
                  border: 'none',
                  boxShadow: '0 2px 16px rgba(145, 158, 171, 0.16)',
                  transition: 'box-shadow 0.25s ease',
                  '&:hover': {
                    boxShadow: '0 6px 24px rgba(145, 158, 171, 0.24)',
                  },
                }}
              >
                {/* Light colour wash across the whole card */}
                <Box
                  sx={{
                    position: 'absolute',
                    inset: 0,
                    background: `linear-gradient(to right, ${alpha(metric.color, metric.wash)} 0%, ${alpha(metric.color, metric.wash * 0.65)} 100%)`,
                    pointerEvents: 'none',
                  }}
                />

                <Box
                  sx={{
                    position: 'relative',
                    width: { xs: 64, md: 72 },
                    height: { xs: 64, md: 72 },
                    flexShrink: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Box
                    sx={{
                      width: { xs: 52, md: 56 },
                      height: { xs: 52, md: 56 },
                      borderRadius: '50%',
                      bgcolor: alpha(metric.color, 0.16),
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Iconify
                      icon={metric.icon}
                      width={28}
                      sx={{ color: metric.color }}
                    />
                  </Box>
                </Box>

                <Box sx={{ position: 'relative', flex: 1, minWidth: 0 }}>
                  <Typography
                    variant="subtitle2"
                    color="text.secondary"
                    sx={{ fontSize: { xs: '0.8rem', md: '0.875rem' } }}
                  >
                    {metric.label}
                  </Typography>
                  <Typography
                    variant="h3"
                    sx={{
                      mt: 0.5,
                      fontWeight: 700,
                      fontSize: { xs: '1.375rem', md: '1.5rem' },
                      lineHeight: 1.25,
                      color: 'text.primary',
                    }}
                  >
                    {metric.value}
                  </Typography>
                </Box>
              </Card>
            ))}
          </Box>

          {/* VTU Services Section */}
          <Box sx={{ mt: { xs: 1, md: 2 } }}>
            <Typography variant="h5" sx={{ fontWeight: 600, mb: { xs: 1.75, md: 3 }, fontSize: { xs: '1.15rem', md: '1.5rem' } }}>
              Services
            </Typography>

            <Grid container spacing={{ xs: 1.25, sm: 1.5 }}>
              {vtuServices.map((service) => (
                <Grid item xs={6} sm={4} md={3} key={service.title}>
                  <Box
                    component="a"
                    href={service.href}
                    sx={{
                      height: '100%',
                      minHeight: { xs: 112, sm: 108 },
                      px: { xs: 1.25, sm: 1.5 },
                      py: { xs: 1.75, sm: 2 },
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: { xs: 1, sm: 1 },
                      textDecoration: 'none',
                      bgcolor: 'background.paper',
                      borderRadius: 2,
                      border: (t) => `1px solid ${alpha(t.palette.grey[500], 0.12)}`,
                      boxShadow: (t) =>
                        t.palette.mode === 'light'
                          ? '0 1px 6px rgba(0,0,0,0.06)'
                          : '0 1px 8px rgba(0,0,0,0.35)',
                      transition: 'all 0.2s ease',
                      cursor: 'pointer',
                      '&:hover': {
                        transform: 'translateY(-2px)',
                        boxShadow: (t) =>
                          t.palette.mode === 'light'
                            ? '0 4px 14px rgba(0,0,0,0.1)'
                            : '0 4px 16px rgba(0,0,0,0.45)',
                      },
                    }}
                  >
                    <Box
                      role="img"
                      aria-label={service.title}
                      sx={{
                        width: { xs: 40, sm: 40 },
                        height: { xs: 40, sm: 40 },
                        bgcolor: 'primary.main',
                        WebkitMask: `url(${service.iconSrc}) center / contain no-repeat`,
                        mask: `url(${service.iconSrc}) center / contain no-repeat`,
                      }}
                    />
                    <Typography
                      variant="subtitle2"
                      sx={{
                        fontWeight: 600,
                        color: 'text.primary',
                        fontSize: { xs: '0.8rem', sm: '0.8125rem' },
                        lineHeight: 1.2,
                        textAlign: 'center',
                      }}
                    >
                      {service.title}
                    </Typography>
                  </Box>
                </Grid>
              ))}
            </Grid>

            {/* Invite Friends — standalone card below services */}
            {/* eslint-disable-next-line eqeqeq */}
            {(settings?.referral == 1 || settings?.referral == '1') && (
              <Box sx={{ mt: 2.5 }}>
                <BankingInviteFriends
                  title="Invite Friends & Earn"
                  price={`${settings?.referral_price || 1}%`}
                  referralLink={`${window.location.origin}/auth/register/${user?.username}`}
                />
              </Box>
            )}
          </Box>
        </Stack>
      </Container>

      {/* Notification Popup */}
      <NotificationPopup
        message={settings?.notif_message || ''}
        show={showNotification}
        onClose={() => closeNotification(settings?.notif_message)}
        title="Welcome!"
      />
    </>
  );
}
