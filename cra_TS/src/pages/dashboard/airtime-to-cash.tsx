// react
import { Helmet } from 'react-helmet-async';
import React, { useState, useEffect, useCallback } from 'react';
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
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tooltip,
} from '@mui/material';
// auth
import { useAuthContext } from '../../auth/useAuthContext';
import { handleAuthError } from '../../auth/utils';
// components
import { useSettingsContext } from '../../components/settings';
import LoadingScreen from '../../components/loading-screen';
import CustomBreadcrumbs from '../../components/custom-breadcrumbs';
// routes
import { PATH_DASHBOARD } from '../../routes/paths';
// services
import airtimeToCashFetchApi, { Network, CashNumbersResponse } from '../../services/user/airtimeToCashFetch';
import airtimeToCashBuyApi from '../../services/user/airtimeToCashBuy';
// utils
import { detectNetwork } from '../../utils/networkDetection';

// hooks
import { useSettings } from '../../hooks/useSettings';
import { isOn } from '../../constants/statusFlags';
// ----------------------------------------------------------------------

const isInvalidTransactionPin = (message: string) =>
  message.toLowerCase().includes('invalid transaction pin');

export default function AirtimeToCashPage() {
  const { user } = useAuthContext();
  const navigate = useNavigate();
  const theme = useTheme();
  const { themeStretch } = useSettingsContext();

  // Log component mount and user data
  useEffect(() => {
    console.log('🎯 [AirtimeToCashPage] Component mounted');
    console.log('👤 [AirtimeToCashPage] User data:', {
      id: user?.id,
      username: user?.username,
      name: user?.name,
      hasApiKey: !!user?.apikey,
      balance: user?.bal,
      status: user?.status
    });
  }, []);

  // State management
  const [selectedNetwork, setSelectedNetwork] = useState('');
  const [selectedNetworkName, setSelectedNetworkName] = useState('');
  const [senderNumber, setSenderNumber] = useState('');
  const [amount, setAmount] = useState<number | ''>('');
  const [paymentType, setPaymentType] = useState<'wallet' | 'bank'>('wallet');
  const [transactionPin, setTransactionPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Network detection state
  const [detectedNetwork, setDetectedNetwork] = useState<string | null>(null);
  const [detectedNetworkData, setDetectedNetworkData] = useState<any>(null);

  // Dialog states
  const [confirmDialog, setConfirmDialog] = useState(false);
  const [resultDialog, setResultDialog] = useState(false);
  const [resultMessage, setResultMessage] = useState('');
  const [resultType, setResultType] = useState<'success' | 'error'>('success');
  const [conversionResult, setConversionResult] = useState<any>(null);

  // API data state
  const [networks, setNetworks] = useState<Network[]>([]);
  const [cashNumbers, setCashNumbers] = useState<CashNumbersResponse['numbers'] | null>(null);
  const [creditAmount, setCreditAmount] = useState<number | null>(null);
  const [loadingNetworks, setLoadingNetworks] = useState(false);
  const [loadingCredit, setLoadingCredit] = useState(false);

  // Settings
  const { general, settings } = useSettings();
  const walletBalance = user?.bal ? parseFloat(user.bal.toString()) : 0;

  // Check if airtime to cash service is enabled
  // Note: There's no general 'cash' field in settings table
  // Control is only per-network via network.cash field
  // Service is enabled if at least one network has cash === 1
  const isAirtimeToCashEnabled = networks.some(n => isOn(n.cash));

  // Debug logging for settings
  useEffect(() => {
    console.log('🔧 [AirtimeToCashPage] General settings:', general);
    console.log('🔧 [AirtimeToCashPage] Main settings:', settings);
    console.log('🔧 [AirtimeToCashPage] Networks with cash enabled:', networks.filter(n => isOn(n.cash)));
    console.log('🔧 [AirtimeToCashPage] Is airtime to cash enabled:', isAirtimeToCashEnabled);
  }, [general, settings, networks, isAirtimeToCashEnabled]);

  // Load networks on component mount
  useEffect(() => {
    const loadNetworks = async () => {
      console.log('🚀 [AirtimeToCashPage] Loading networks on component mount...');
      setLoadingNetworks(true);
      try {
        const response = await airtimeToCashFetchApi.getNetworks();
        console.log('✅ [AirtimeToCashPage] Networks loaded successfully:', response);
        
        // Filter networks that support airtime to cash
        // Handle both string and number values from API
        const cashEnabledNetworks = response.network.filter(n => isOn(n.cash));
        console.log('🔍 [AirtimeToCashPage] Cash enabled networks:', cashEnabledNetworks);
        
        setNetworks(response.network); // Store all networks for filtering in UI
      } catch (err) {
        console.error('❌ [AirtimeToCashPage] Failed to load networks:', err);
        setError('Failed to load networks. Please refresh the page.');
      } finally {
        setLoadingNetworks(false);
        console.log('🔄 [AirtimeToCashPage] Networks loading state set to false');
      }
    };

    loadNetworks();
  }, []);

  // Load cash numbers
  useEffect(() => {
    const loadCashNumbers = async () => {
      console.log('🚀 [AirtimeToCashPage] Loading cash numbers...');
      try {
        const response = await airtimeToCashFetchApi.getCashNumbers();
        console.log('✅ [AirtimeToCashPage] Cash numbers loaded:', response);
        setCashNumbers(response.numbers);
      } catch (err) {
        console.error('❌ [AirtimeToCashPage] Failed to load cash numbers:', err);
        // Don't show error, just log it
      }
    };

    loadCashNumbers();
  }, []);

  // Calculate credit amount when network or amount changes
  useEffect(() => {
    const calculateCredit = async () => {
      if (selectedNetworkName && amount && typeof amount === 'number' && amount > 0) {
        console.log('💰 [AirtimeToCashPage] Calculating credit amount...');
        setLoadingCredit(true);
        try {
          const response = await airtimeToCashFetchApi.getCashDiscount(selectedNetworkName, amount);
          console.log('✅ [AirtimeToCashPage] Credit amount calculated:', response);
          setCreditAmount(response.amount);
        } catch (err) {
          console.error('❌ [AirtimeToCashPage] Failed to calculate credit:', err);
          setCreditAmount(null);
        } finally {
          setLoadingCredit(false);
        }
      } else {
        setCreditAmount(null);
      }
    };

    calculateCredit();
  }, [selectedNetworkName, amount]);

  // Get selected network details
  const selectedNetworkDetails = networks.find(n => n.plan_id === selectedNetwork);

  const handleSenderNumberChange = (value: string) => {
    const digitsOnly = value.replace(/\D/g, '').slice(0, 11);
    setSenderNumber(digitsOnly);

    if (digitsOnly.length >= 4) {
      const detected = detectNetwork(digitsOnly);
      if (detected) {
        setDetectedNetwork(detected.displayName);
        setDetectedNetworkData(detected);

        const matchingNetwork = networks.find(
          (network) =>
            isOn(network.cash) &&
            network.network.toLowerCase() === detected.network.toLowerCase()
        );

        if (matchingNetwork && !selectedNetwork) {
          setSelectedNetwork(matchingNetwork.plan_id);
          setSelectedNetworkName(matchingNetwork.network);
        }
      } else {
        setDetectedNetwork(null);
        setDetectedNetworkData(null);
      }
    } else {
      setDetectedNetwork(null);
      setDetectedNetworkData(null);
    }
  };

  const handleTransactionPinChange = (value: string) => {
    setTransactionPin(value.replace(/\D/g, '').slice(0, 4));
  };

  const isNetworkVerified = () => {
    if (!selectedNetwork || !detectedNetworkData || !networks.length) return false;
    const selected = networks.find((n) => n.plan_id === selectedNetwork);
    if (!selected) return false;
    return selected.network.toLowerCase() === detectedNetworkData.network.toLowerCase();
  };

  const showConversionError = (message: string) => {
    setResultType('error');
    setResultMessage(message);
    setResultDialog(true);
    if (isInvalidTransactionPin(message)) {
      setTransactionPin('');
    }
  };

  // Handle purchase click
  const handleConvertClick = () => {
    setError('');
    setSuccess('');

    if (!selectedNetwork) {
      setError('Please select a network');
      return;
    }
    if (!senderNumber) {
      setError('Please enter sender phone number');
      return;
    }
    if (!airtimeToCashBuyApi.validatePhoneNumber(senderNumber)) {
      setError('Please enter a valid 11-digit phone number');
      return;
    }
    const amountNum = typeof amount === 'number' ? amount : 0;
    if (!airtimeToCashBuyApi.validateAmount(amountNum, 500)) {
      setError('Please enter a valid amount (minimum ₦500)');
      return;
    }
    if (!transactionPin) {
      setError('Please enter your transaction PIN');
      return;
    }
    if (!airtimeToCashBuyApi.validateTransactionPin(transactionPin)) {
      setError('Transaction PIN must be exactly 4 digits');
      return;
    }

    // Show confirmation dialog
    setConfirmDialog(true);
  };

  // Handle actual conversion after confirmation
  const handleConvert = useCallback(async () => {
    setConfirmDialog(false);
    setLoading(true);

    try {
      // Get the correct token from localStorage (this is the adex_key token)
      const accessToken = localStorage.getItem('accessToken');
      
      if (!accessToken) {
        throw new Error('No access token found. Please login again.');
      }

      // Format the conversion request
      console.log('📋 [AirtimeToCashPage] Formatting conversion request...');
      
      const amountNum = typeof amount === 'number' ? amount : 0;
      const conversionRequest = airtimeToCashBuyApi.formatConversionRequest(
        selectedNetworkName,
        senderNumber,
        amountNum,
        paymentType,
        transactionPin,
        accessToken,
        false // Always use phone validation
      );
      
      console.log('📦 [AirtimeToCashPage] Conversion request formatted:', {
        ...conversionRequest,
        token: conversionRequest.token ? `${conversionRequest.token.substring(0, 10)}...` : 'undefined',
        pin: conversionRequest.pin ? '****' : 'undefined'
      });

      // Make the conversion
      console.log('🚀 [AirtimeToCashPage] Making conversion request...');
      const response = await airtimeToCashBuyApi.convertAirtimeToCash(conversionRequest);

      // Parse the response
      console.log('📝 [AirtimeToCashPage] Parsing conversion response...');
      const result = airtimeToCashBuyApi.parseResponse(response);
      console.log('📊 [AirtimeToCashPage] Parsed result:', result);

      if (result.success) {
        console.log('✅ [AirtimeToCashPage] Conversion successful:', result);
        setConversionResult(result.details);
        setResultMessage(result.message);
        setResultType('success');
        setResultDialog(true);
        
        // Reset form
        setSelectedNetwork('');
        setSelectedNetworkName('');
        setSenderNumber('');
        setAmount('');
        setPaymentType('wallet');
        setTransactionPin('');
      } else if (result.processing) {
        console.log('🔄 [AirtimeToCashPage] Conversion processing:', result.message);
        setConversionResult(result.details);
        setResultMessage(result.message);
        setResultType('success');
        setResultDialog(true);
        
        // Reset form
        setSelectedNetwork('');
        setSelectedNetworkName('');
        setSenderNumber('');
        setAmount('');
        setPaymentType('wallet');
        setTransactionPin('');
      } else {
        console.error('❌ [AirtimeToCashPage] Conversion failed:', result);
        showConversionError(result.message);
      }
    } catch (err: any) {
      console.error('❌ [AirtimeToCashPage] Conversion error:', err);
      
      // Handle errors
      const errorMessage = err.response?.data?.message || err.message || 'Conversion failed. Please try again.';
      
      // Business logic errors that should NOT log out the user
      const businessLogicErrors = [
        'invalid transaction pin',
        'insufficient balance',
        'insufficient account',
        'kindly fund your wallet',
        'invalid amount',
        'invalid quantity',
        'network required',
        'amount required',
        'sender_number',
        'payment type',
        'number block',
        'add your account number',
        'daily transaction limit',
        'invalid phone number',
        'transaction failed',
        'conversion failed'
      ];
      
      const isBusinessLogicError = businessLogicErrors.some(businessError =>
        errorMessage.toLowerCase().includes(businessError)
      );
      
      if (isBusinessLogicError) {
        console.log('💼 [AirtimeToCashPage] Business logic error - showing to user:', errorMessage);
        showConversionError(errorMessage);
      } else if (err.response?.status === 401) {
        console.log('🔐 [AirtimeToCashPage] Authentication error - redirecting to login');
        handleAuthError(err, 'AirtimeToCashPage Conversion');
        return;
      } else {
        console.log('⚠️ [AirtimeToCashPage] Other error - showing to user:', errorMessage);
        showConversionError(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  }, [selectedNetworkName, senderNumber, amount, paymentType, transactionPin]);

  // Handle network selection
  const handleNetworkChange = (networkId: string) => {
    setSelectedNetwork(networkId);
    const network = networks.find(n => n.plan_id === networkId);
    if (network) {
      setSelectedNetworkName(network.network);
    } else {
      setSelectedNetworkName('');
    }
    setCreditAmount(null); // Reset credit amount when network changes
  };

  // Get cash number for selected network
  const getCashNumber = () => {
    if (!cashNumbers || !selectedNetworkName) return '';
    
    const networkUpper = selectedNetworkName.toUpperCase();
    if (networkUpper === 'MTN') return cashNumbers.mtn_number || '';
    if (networkUpper === 'GLO') return cashNumbers.glo_number || '';
    if (networkUpper === 'AIRTEL') return cashNumbers.airtel_number || '';
    if (networkUpper === '9MOBILE' || networkUpper === 'MOBILE') return cashNumbers.mobile_number || '';
    return '';
  };

  if (!user) {
    return <LoadingScreen />;
  }

  return (
    <>
      <Helmet>
        <title> Airtime to Cash | {general?.app_name || 'Dashboard'}</title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'} sx={{ px: { xs: 1.5, sm: 2, md: 3 }, pb: 4 }}>
        <CustomBreadcrumbs
          heading="Airtime to Cash"
          links={[
            { name: 'Dashboard', href: PATH_DASHBOARD.general.app },
            { name: 'Airtime to Cash' },
          ]}
          sx={{ mb: 3 }}
        />

        {/* Purchase Form */}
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
                {/* Network Selection */}
                <FormControl fullWidth>
                  <InputLabel>Network</InputLabel>
                  <Select
                    value={selectedNetwork}
                    onChange={(e) => handleNetworkChange(e.target.value)}
                    label="Network"
                    displayEmpty
                    disabled={loadingNetworks}
                    endAdornment={
                      selectedNetwork && senderNumber ? (
                        <Box sx={{ position: 'absolute', right: 40, top: '50%', transform: 'translateY(-50%)', zIndex: 1 }}>
                          {isNetworkVerified() ? (
                            <Tooltip title="Network verified! Selected network matches phone number">
                              <Box
                                sx={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  width: 24,
                                  height: 24,
                                  borderRadius: '50%',
                                  bgcolor: 'success.main',
                                  color: 'white',
                                }}
                              >
                                ✓
                              </Box>
                            </Tooltip>
                          ) : detectedNetwork ? (
                            <Tooltip title={`Warning: Selected network doesn't match detected network (${detectedNetwork})`}>
                              <Box
                                sx={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  width: 24,
                                  height: 24,
                                  borderRadius: '50%',
                                  bgcolor: 'warning.main',
                                  color: 'white',
                                }}
                              >
                                ⚠
                              </Box>
                            </Tooltip>
                          ) : null}
                        </Box>
                      ) : null
                    }
                  >
                    <MenuItem value="" disabled>
                      {loadingNetworks ? 'Loading networks...' : ''}
                    </MenuItem>
                    {(() => {
                      if (!networks || networks.length === 0) {
                        return null;
                      }

                      const availableNetworks = networks.filter((n) => isOn(n.cash));
                      const unavailableNetworks = networks.filter((n) => !isOn(n.cash));
                      const menuItems: React.ReactNode[] = [];

                      availableNetworks.forEach((network, index) => {
                        menuItems.push(
                          <MenuItem key={network.plan_id || index} value={network.plan_id}>
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                              <span>{network.network}</span>
                              {detectedNetworkData &&
                                network.network.toLowerCase() === detectedNetworkData.network.toLowerCase() && (
                                  <Box
                                    sx={{
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      width: 20,
                                      height: 20,
                                      borderRadius: '50%',
                                      bgcolor: 'success.main',
                                      color: 'white',
                                      fontSize: '12px',
                                      ml: 1,
                                    }}
                                  >
                                    ✓
                                  </Box>
                                )}
                            </Box>
                          </MenuItem>
                        );
                      });

                      if (unavailableNetworks.length > 0) {
                        menuItems.push(
                          <MenuItem key="separator" disabled sx={{ borderTop: '1px solid #e0e0e0', mt: 1 }}>
                            <Typography variant="caption" color="text.secondary">
                              Temporarily unavailable
                            </Typography>
                          </MenuItem>
                        );

                        unavailableNetworks.forEach((network, index) => {
                          menuItems.push(
                            <MenuItem key={`disabled-${network.plan_id || index}`} disabled>
                              <Typography variant="body2" color="text.secondary">
                                {network.network}
                              </Typography>
                            </MenuItem>
                          );
                        });
                      }
                      return menuItems;
                    })()}
                  </Select>
                </FormControl>

                {/* Cash Number Display */}
                {selectedNetworkName && getCashNumber() && (
                  <Alert severity="info">
                    <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>
                      Send Airtime to:
                    </Typography>
                    <Typography variant="h6" sx={{ color: 'primary.main' }}>
                      {getCashNumber()}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                      Send the airtime amount from {senderNumber || 'your number'} to this number
                    </Typography>
                  </Alert>
                )}

                {/* Sender Number */}
                <TextField
                  fullWidth
                  label="Sender Phone Number"
                  value={senderNumber}
                  onChange={(e) => handleSenderNumberChange(e.target.value)}
                  placeholder="Enter 11-digit phone number"
                  variant="outlined"
                  type="tel"
                  inputMode="numeric"
                  inputProps={{
                    maxLength: 11,
                    inputMode: 'numeric',
                    pattern: '[0-9]*',
                    autoComplete: 'tel',
                  }}
                  helperText={
                    detectedNetwork ? (
                      <Box component="span" sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'success.main' }}>
                        <Box
                          component="span"
                          sx={{
                            width: 8,
                            height: 8,
                            borderRadius: '50%',
                            bgcolor: 'success.main',
                            display: 'inline-block',
                          }}
                        />
                        Network is: {detectedNetwork}
                      </Box>
                    ) : senderNumber.length >= 4 ? (
                      <Box component="span" sx={{ color: 'error.main' }}>
                        ⚠️ Network not recognized - Please check number
                      </Box>
                    ) : null
                  }
                />

                {/* Network Verification Display */}
                {detectedNetwork && senderNumber.length >= 4 && (
                  <Box sx={{ mt: -1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                      <Typography variant="body2" sx={{ fontWeight: 500, color: 'text.primary' }}>
                        Network is: {detectedNetwork}
                      </Typography>
                      {isNetworkVerified() ? (
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: 20,
                            height: 20,
                            borderRadius: '50%',
                            bgcolor: 'success.main',
                            color: 'white',
                            fontSize: '12px',
                            fontWeight: 'bold',
                          }}
                        >
                          ✓
                        </Box>
                      ) : (
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: 20,
                            height: 20,
                            borderRadius: '50%',
                            bgcolor: 'warning.main',
                            color: 'white',
                            fontSize: '12px',
                            fontWeight: 'bold',
                          }}
                        >
                          !
                        </Box>
                      )}
                    </Box>
                    <Typography variant="body2" sx={{ color: 'text.secondary', fontStyle: 'italic' }}>
                      NB: Ignore this warning for Ported Numbers
                    </Typography>
                  </Box>
                )}

                {/* Amount */}
                <TextField
                  fullWidth
                  label="Amount"
                  value={amount}
                  onChange={(e) => {
                    const raw = e.target.value.replace(/[^\d.]/g, '');
                    if (raw === '') {
                      setAmount('');
                      return;
                    }
                    const numValue = parseFloat(raw);
                    if (!Number.isNaN(numValue)) {
                      setAmount(numValue);
                    }
                  }}
                  placeholder="Enter amount"
                  variant="outlined"
                  type="tel"
                  inputMode="decimal"
                  inputProps={{
                    min: 500,
                    inputMode: 'decimal',
                    pattern: '[0-9]*',
                  }}
                  helperText="Minimum amount: ₦500"
                />

                {/* Credit Amount Display */}
                {creditAmount !== null && !loadingCredit && (
                  <Alert severity="success">
                    <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>
                      Amount to be Credited:
                    </Typography>
                    <Typography variant="h6" sx={{ color: 'success.main' }}>
                      {airtimeToCashFetchApi.formatCurrency(creditAmount)}
                    </Typography>
                  </Alert>
                )}

                {/* Payment Type */}
                <FormControl fullWidth>
                  <InputLabel shrink>Payment Method</InputLabel>
                  <Select
                    value={paymentType}
                    onChange={(e) => setPaymentType(e.target.value as 'wallet' | 'bank')}
                    label="Payment Method"
                    displayEmpty
                    notched
                    renderValue={(value) => (value === 'bank' ? 'Bank Account' : 'Wallet')}
                  >
                    <MenuItem value="wallet">Wallet</MenuItem>
                    <MenuItem value="bank">Bank Account</MenuItem>
                  </Select>
                  <Typography variant="caption" sx={{ mt: 0.75, ml: 1.5, color: 'text.secondary' }}>
                    Choose where to receive the cash
                  </Typography>
                </FormControl>

                {/* Transaction PIN */}
                <TextField
                  fullWidth
                  label="Transaction Pin"
                  value={transactionPin}
                  onChange={(e) => handleTransactionPinChange(e.target.value)}
                  placeholder="4-digit PIN"
                  type="password"
                  variant="outlined"
                  inputMode="numeric"
                  inputProps={{
                    maxLength: 4,
                    inputMode: 'numeric',
                    pattern: '[0-9]*',
                    autoComplete: 'one-time-code',
                  }}
                />

                {/* Error/Success Messages */}
                {error && (
                  <Alert severity="error" onClose={() => setError('')}>
                    {error}
                  </Alert>
                )}
                {success && (
                  <Alert severity="success" onClose={() => setSuccess('')}>
                    {success}
                  </Alert>
                )}

                {/* Convert Button */}
                <Button
                  variant="contained"
                  size="large"
                  onClick={handleConvertClick}
                  disabled={
                    !isAirtimeToCashEnabled ||
                    !selectedNetwork ||
                    !senderNumber ||
                    (typeof amount === 'number' ? amount : 0) === 0 ||
                    !transactionPin ||
                    loading ||
                    !localStorage.getItem('accessToken')
                  }
                  sx={{
                    py: 2,
                    bgcolor: !isAirtimeToCashEnabled ? 'grey.400' : 'primary.main',
                    '&:hover': {
                      bgcolor: !isAirtimeToCashEnabled ? 'grey.400' : 'primary.dark',
                    },
                  }}
                >
                  {!isAirtimeToCashEnabled
                    ? 'Airtime to Cash Service Not Available'
                    : loading
                    ? 'Processing...'
                    : 'Convert Airtime to Cash'}
                </Button>
              </Stack>
            </Card>
          </Grid>
        </Grid>

        {/* Confirmation Dialog */}
        <Dialog open={confirmDialog} onClose={() => setConfirmDialog(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Confirm Airtime to Cash Conversion</DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ mt: 1 }}>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Network
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    {selectedNetworkName}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Sender Number
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    {senderNumber}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Amount
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    {typeof amount === 'number' && amount > 0
                      ? airtimeToCashFetchApi.formatCurrency(amount)
                      : 'N/A'}
                  </Typography>
                </Grid>
                {creditAmount !== null && (
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Amount to be Credited
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: 500, color: 'success.main' }}>
                      {airtimeToCashFetchApi.formatCurrency(creditAmount)}
                    </Typography>
                  </Grid>
                )}
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Payment Method
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    {paymentType === 'wallet' ? 'Wallet' : 'Bank Account'}
                  </Typography>
                </Grid>
              </Grid>
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setConfirmDialog(false)}>Cancel</Button>
            <Button onClick={handleConvert} variant="contained" disabled={loading}>
              {loading ? 'Processing...' : 'Confirm'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Result Dialog */}
        <Dialog
          open={resultDialog}
          onClose={() => setResultDialog(false)}
          maxWidth="sm"
          fullWidth
          PaperProps={{
            sx: {
              borderRadius: 2,
              px: 1,
              py: 1,
            },
          }}
        >
          <DialogTitle sx={{ pb: 2 }}>
            <Box display="flex" alignItems="center" gap={2}>
              <Box
                sx={{
                  width: 48,
                  height: 48,
                  borderRadius: '50%',
                  bgcolor: resultType === 'success' ? 'success.lighter' : 'error.lighter',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Box
                  component="span"
                  sx={{
                    width: 24,
                    height: 24,
                    bgcolor: resultType === 'success' ? 'success.main' : 'error.main',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontWeight: 'bold',
                    fontSize: 16,
                  }}
                >
                  {resultType === 'success' ? '✓' : '✕'}
                </Box>
              </Box>
              <Box>
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 600,
                    mb: 0.5,
                    color: resultType === 'success' ? 'success.main' : 'error.main',
                  }}
                >
                  {resultType === 'success' ? 'Conversion Successful!' : 'Conversion Failed'}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {resultType === 'success'
                    ? 'Your airtime to cash conversion has been completed'
                    : 'There was an issue with your conversion'}
                </Typography>
              </Box>
            </Box>
          </DialogTitle>
          <DialogContent sx={{ pt: 0 }}>
            <Card
              sx={{
                p: 3,
                bgcolor: resultType === 'success' ? 'success.lighter' : 'error.lighter',
                border: '1px solid',
                borderColor: resultType === 'success' ? 'success.light' : 'error.light',
              }}
            >
              <Typography
                variant="body1"
                sx={{
                  textAlign: 'center',
                  lineHeight: 1.6,
                  color: resultType === 'success' ? 'success.darker' : 'error.darker',
                }}
              >
                {resultMessage}
              </Typography>
              {conversionResult && resultType === 'success' && (
                <Stack spacing={1} sx={{ mt: 2 }}>
                  {conversionResult.transid && (
                    <Typography variant="body2" sx={{ textAlign: 'center' }}>
                      <strong>Transaction ID:</strong> {conversionResult.transid}
                    </Typography>
                  )}
                  {conversionResult.amountCredited && (
                    <Typography variant="body2" sx={{ textAlign: 'center' }}>
                      <strong>Amount Credited:</strong>{' '}
                      {airtimeToCashFetchApi.formatCurrency(conversionResult.amountCredited)}
                    </Typography>
                  )}
                </Stack>
              )}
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
          <DialogActions sx={{ px: 3, pb: 3, pt: 1 }}>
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
                    bgcolor: resultType === 'success' ? 'success.dark' : 'primary.dark',
                  },
                }}
              >
                {resultType === 'success' ? 'Great!' : 'Try Again'}
              </Button>
            )}
          </DialogActions>
        </Dialog>
      </Container>
    </>
  );
}

