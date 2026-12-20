// react
import { Helmet } from 'react-helmet-async';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
// @mui
import { useTheme } from '@mui/material/styles';
import {
  Container,
  Grid,
  Stack,
  Button,
  Typography,
  Card,
  Box,
  TextField,
  InputAdornment,
  Alert,
  useMediaQuery,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Avatar,
  Divider
} from '@mui/material';
// react-icons
import {
  HiOutlineArrowTrendingUp,
  HiOutlineWallet,
  HiOutlineArrowRightOnRectangle,
  HiOutlineCurrencyDollar,
  HiOutlineCheckCircle,
  HiOutlineExclamationTriangle,
  HiOutlineUsers,
  HiOutlineLink,
  HiOutlineClipboardDocument,
  HiOutlineShare
} from 'react-icons/hi2';
// auth
import { useAuthContext } from '../../auth/useAuthContext';
import { handleAuthError } from '../../auth/utils';
// layouts
import DashboardLayout from '../../layouts/dashboard';
// components
import { useSettingsContext } from '../../components/settings';
import LoadingScreen from '../../components/loading-screen';
import { useSnackbar } from '../../components/snackbar';
import CustomBreadcrumbs from '../../components/custom-breadcrumbs';
// routes
import { PATH_DASHBOARD } from '../../routes/paths';
// hooks
import useCopyToClipboard from '../../hooks/useCopyToClipboard';
// services
import bonusTransferApi from '../../services/user/bonusTransfer';
// hooks
import { useSettings } from '../../hooks/useSettings';

// ----------------------------------------------------------------------

const isInvalidTransactionPin = (message: string) =>
  message.toLowerCase().includes('invalid transaction pin');

export default function BonusToWalletPage() {
  const { user } = useAuthContext();
  const theme = useTheme();
  const navigate = useNavigate();
  const { themeStretch } = useSettingsContext();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { enqueueSnackbar } = useSnackbar();
  const { copy } = useCopyToClipboard();

  // State management
  const [amount, setAmount] = useState('');
  const [transactionPin, setTransactionPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [resultDialog, setResultDialog] = useState(false);
  const [resultMessage, setResultMessage] = useState('');
  const [resultType, setResultType] = useState<'success' | 'error'>('success');

  const { general, settings } = useSettings();

  // Extract user data
  const firstName = user?.name?.split(' ')[0] || user?.username;
  const walletBalance = parseFloat(user?.bal?.replace(/,/g, '') || '0');
  const referralBalance = parseFloat(user?.refbal?.replace(/,/g, '') || '0');
  const username = user?.username || '';

  // Generate referral link
  const referralLink = `${window.location.origin}/auth/register/${username}`;
  const referralPercentage = settings?.referral_price; // Default 5% if not set

  // Format currency
  const formatCurrency = (amount: number): string => {
    return bonusTransferApi.formatCurrency(amount);
  };

  // Icon wrapper
  const IconWrapper = ({ icon: Icon, size }: { icon: any; size: number }) => {
    return <Icon size={size} />;
  };

  // Handle amount change
  const handleAmountChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    // Only allow numbers and decimal point
    if (/^\d*\.?\d*$/.test(value)) {
      setAmount(value);
    }
  };

  // Handle transfer
  const handleTransfer = async () => {
    const accessToken = localStorage.getItem('accessToken');
    if (!accessToken) {
      enqueueSnackbar('Access token not available. Please login again.', { variant: 'error' });
      return;
    }

    const transferAmount = parseFloat(amount);

    // Validate amount using service
    const validation = bonusTransferApi.validateAmount(transferAmount, referralBalance);
    if (!validation.isValid) {
      enqueueSnackbar(validation.error!, { variant: 'error' });
      return;
    }

    // Validate transaction PIN
    if (!transactionPin || transactionPin.length !== 4) {
      enqueueSnackbar('Please enter your 4-digit transaction PIN', { variant: 'error' });
      return;
    }

    setLoading(true);

    try {
      console.log('🚀 [BonusToWallet] Starting transfer...');

      const response = await bonusTransferApi.transferToWallet(transferAmount, accessToken, transactionPin);

      console.log('✅ [BonusToWallet] Transfer successful:', response);

      setResultType('success');
      setResultMessage(`Successfully transferred ${formatCurrency(transferAmount)} from referral earnings to your main wallet!`);
      setResultDialog(true);
      setAmount('');
      setTransactionPin('');

      // Refresh user data
      setTimeout(() => {
        window.location.reload();
      }, 2000);

    } catch (err: any) {
      console.error('❌ [BonusToWallet] Transfer failed:', err);

      if (err.response?.status === 401) {
        handleAuthError(err, 'BonusToWallet');
        return;
      }

      const errorMessage = bonusTransferApi.formatErrorMessage(err);
      setResultType('error');
      setResultMessage(errorMessage);
      setResultDialog(true);
      if (isInvalidTransactionPin(errorMessage)) {
        setTransactionPin('');
      }
    } finally {
      setLoading(false);
    }
  };

  // Handle quick amount selection
  const handleQuickAmount = (percentage: number) => {
    const quickAmount = bonusTransferApi.calculatePercentage(referralBalance, percentage);
    setAmount(quickAmount.toString());
  };

  // Handle copy referral link
  const handleCopyReferralLink = () => {
    copy(referralLink);
    enqueueSnackbar('Referral link copied to clipboard!', { variant: 'success' });
  };

  // Handle share referral link
  const handleShareReferralLink = () => {
    if (navigator.share) {
      navigator.share({
        title: `Join ${general?.app_name}`,
        text: `Sign up using my referral link and start earning!`,
        url: referralLink,
      });
    } else {
      handleCopyReferralLink();
    }
  };

  // Show loading screen while user data is being fetched
  if (!user) {
    return <LoadingScreen />;
  }

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - Bonus Transfer` : 'Bonus Transfer'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <Stack spacing={2}>
          {/* Page Header */}
          <Box>
            <Typography variant="h4" sx={{ mb: 1, fontWeight: 700 }}>
              Bonus Transfer
            </Typography>
            <CustomBreadcrumbs
              links={[
                { name: 'Dashboard', href: '/dashboard/app' },
                { name: 'Bonus-wallet-transfer' },
              ]}
              sx={{ mb: 1 }}
            />
          </Box>

          {/* Simple Transfer Form */}
          <Grid container>
            <Grid item xs={12} md={8} lg={6}>
              <Box sx={{ maxWidth: 800, mx: { xs: 'auto', md: 0 } }}>
                <Card sx={{ p: 3 }}>
                  <Stack spacing={2}>
              {/* Amount Input */}
              <TextField
                fullWidth
                label="Amount"
                value={amount}
                onChange={handleAmountChange}
                disabled={loading}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    '&.Mui-focused fieldset': {
                      borderColor: 'primary.main',
                    },
                  },
                  '& .MuiInputLabel-root': {
                    '&.Mui-focused': {
                      color: 'primary.main',
                    },
                  },
                }}
              />

              {/* Transaction PIN Input */}
              <TextField
                fullWidth
                label="Transaction Pin"
                type="password"
                value={transactionPin}
                onChange={(e) => {
                  const value = e.target.value;
                  // Only allow numbers and limit to 4 digits
                  if (/^\d{0,4}$/.test(value)) {
                    setTransactionPin(value);
                  }
                }}
                disabled={loading}
                inputProps={{
                  maxLength: 4,
                  pattern: '[0-9]*',
                  inputMode: 'numeric'
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    '&.Mui-focused fieldset': {
                      borderColor: 'primary.main',
                    },
                  },
                  '& .MuiInputLabel-root': {
                    '&.Mui-focused': {
                      color: 'primary.main',
                    },
                  },
                }}
              />

              {/* Proceed Button */}
              <Button
                variant="contained"
                onClick={handleTransfer}
                disabled={loading}
                sx={{ 
                  py: 1.5
                }}
              >
                {loading ? 'Processing...' : 'Proceed'}
              </Button>
                  </Stack>
                </Card>
              </Box>
            </Grid>
          </Grid>
        </Stack>
      </Container>

      {/* Result Dialog */}
      <Dialog
        open={resultDialog}
        onClose={() => setResultDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          <Stack direction="row" alignItems="center" spacing={1}>
            <Avatar sx={{
              bgcolor: resultType === 'success' ? 'success.lighter' : 'error.lighter',
              color: resultType === 'success' ? 'success.main' : 'error.main'
            }}>
              <IconWrapper
                icon={resultType === 'success' ? HiOutlineCheckCircle : HiOutlineExclamationTriangle}
                size={24}
              />
            </Avatar>
            <Typography variant="h6">
              {resultType === 'success' ? 'Transfer Successful' : 'Transfer Failed'}
            </Typography>
          </Stack>
        </DialogTitle>

        <DialogContent>
          <Card
            sx={{
              p: 3,
              bgcolor: resultType === 'success' ? 'success.lighter' : 'error.lighter',
              border: '1px solid',
              borderColor: resultType === 'success' ? 'success.light' : 'error.light'
            }}
          >
            <Typography
              variant="body1"
              sx={{
                textAlign: 'center',
                lineHeight: 1.6,
                color: resultType === 'success' ? 'success.darker' : 'error.darker'
              }}
            >
              {resultMessage}
            </Typography>
            {resultType === 'error' && isInvalidTransactionPin(resultMessage) && (
              <Typography
                variant="body2"
                sx={{ mt: 1.5, textAlign: 'center', color: 'text.secondary' }}
              >
                Forgot your PIN? You can reset it from your account settings.
              </Typography>
            )}
          </Card>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 3 }}>
          {resultType === 'error' && isInvalidTransactionPin(resultMessage) ? (
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25} sx={{ width: 1 }}>
              <Button
                onClick={() => setResultDialog(false)}
                variant="outlined"
                fullWidth
                sx={{ borderRadius: 1.5, fontWeight: 600, py: 1.5 }}
              >
                Try Again
              </Button>
              <Button
                onClick={() => {
                  setResultDialog(false);
                  navigate(`${PATH_DASHBOARD.user.account}?tab=change_pin`);
                }}
                variant="contained"
                color="secondary"
                fullWidth
                sx={{
                  borderRadius: 1.5,
                  fontWeight: 700,
                  py: 1.5,
                  color: 'secondary.contrastText',
                }}
              >
                Reset Pin
              </Button>
            </Stack>
          ) : (
            <Button
              onClick={() => setResultDialog(false)}
              variant="contained"
              fullWidth
              sx={{
                borderRadius: 1.5,
                fontWeight: 600,
                py: 1.5,
                bgcolor: resultType === 'success' ? 'success.main' : 'primary.main',
                '&:hover': {
                  bgcolor: resultType === 'success' ? 'success.dark' : 'primary.dark'
                }
              }}
            >
              {resultType === 'success' ? 'Great!' : 'Try Again'}
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </>
  );
}
