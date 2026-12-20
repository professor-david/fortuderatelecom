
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
  Switch,
  FormControlLabel,
  Tooltip
} from '@mui/material';
// auth
import { useAuthContext } from '../../auth/useAuthContext';
import { handleAuthError } from '../../auth/utils';
// layouts
import DashboardLayout from '../../layouts/dashboard';
// components
import { useSettingsContext } from '../../components/settings';
import LoadingScreen from '../../components/loading-screen';
import CustomBreadcrumbs from '../../components/custom-breadcrumbs';
import {
  PurchaseConfirmDialog,
  PurchaseResultDialog,
} from '../../components/purchase-result-dialog';
// routes
import { PATH_DASHBOARD } from '../../routes/paths';
// hooks
import { useSettings } from '../../hooks/useSettings';
// services
import airtimeFetchApi, { Network, NetworkType } from '../../services/user/airtimeFetch';
import { isOn } from '../../constants/statusFlags';
import airtimeBuyApi from '../../services/user/airtimeBuy';
// utils
import { detectNetwork } from '../../utils/networkDetection';

const isInvalidTransactionPin = (message: string) =>
  message.toLowerCase().includes('invalid transaction pin');

// This function will be moved inside the component where theme and resultType are available

const renderVerificationIcon = (
  isVerified: boolean,
  detectedNetwork: string | null,
  theme: any
) => {
  if (isVerified) {
    return (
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
            color: 'white'
          }}
        >
          ✓
        </Box>
      </Tooltip>
    );
  }
  if (detectedNetwork) {
    return (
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
            color: 'white'
          }}
        >
          !
        </Box>
      </Tooltip>
    );
  }
  return null;
};
// ----------------------------------------------------------------------


// ----------------------------------------------------------------------

export default function AirtimePage() {
  const { user } = useAuthContext();
  const navigate = useNavigate();
  const theme = useTheme();
  const { themeStretch } = useSettingsContext();

  // Log component mount and user data
  useEffect(() => {
    console.log('🎯 [AirtimePage] Component mounted');
    console.log('👤 [AirtimePage] User data:', {
      id: user?.id,
      username: user?.username,
      name: user?.name,
      hasApiKey: !!user?.apikey,
      balance: user?.bal,
      status: user?.status
    });
  }, [user?.id, user?.username, user?.name, user?.apikey, user?.bal, user?.status]);

  // Log user changes and handle authentication state
  useEffect(() => {
    if (user) {
      console.log('👤 [AirtimePage] User data updated:', {
        id: user.id,
        username: user.username,
        hasApiKey: !!user.apikey,
        balance: user.bal,
        status: user.status,
        name: user.name
      });
    }
  }, [user]);

  // State management
  const [selectedNetwork, setSelectedNetwork] = useState('');
  const [networkType, setNetworkType] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [amount, setAmount] = useState('');
  const [transactionPin, setTransactionPin] = useState('');
  const [bypassPhoneNumber, setBypassPhoneNumber] = useState(false);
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

  // API data state
  const [networks, setNetworks] = useState<Network[]>([]);
  const [networkTypes, setNetworkTypes] = useState<NetworkType[]>([]);
  const [loadingNetworks, setLoadingNetworks] = useState(false);
  const [loadingNetworkTypes, setLoadingNetworkTypes] = useState(false);

  // Charge rate from admin airtime_discount (e.g. 99 = user pays 99% of face value)
  const [chargeRate, setChargeRate] = useState<number>(0);
  const [amountToPay, setAmountToPay] = useState<number>(0);
  const [savingsAmount, setSavingsAmount] = useState<number>(0);

  // Extract user data
  const walletBalance = parseFloat(user?.bal?.replace(/,/g, '') || '0');
  const firstName = user?.name?.split(' ')[0] || user?.username || 'User';
  const { general } = useSettings();

  // Get all network types (available and unavailable) for selected network
  const getAllNetworkTypes = useCallback(() => {
    if (!selectedNetwork || !networks.length) {
      return { available: [], unavailable: [] };
    }

    const selectedNetworkData = networks.find(n => n.plan_id === selectedNetwork);
    if (!selectedNetworkData) {
      return { available: [], unavailable: [] };
    }

    const allTypes = [
      { id: 'vtu', name: 'VTU', value: 'vtu', enabled: isOn(selectedNetworkData.network_vtu) },
      { id: 'sns', name: 'SHARE AND SELL', value: 'sns', enabled: isOn(selectedNetworkData.network_share) }
    ];

    const available = allTypes.filter(type => type.enabled);
    const unavailable = allTypes.filter(type => !type.enabled);

    console.log('📊 [AirtimePage] All network types for network:', selectedNetworkData.network, { available, unavailable });
    return { available, unavailable };
  }, [selectedNetwork, networks]);

  // Format currency
  const formatCurrency = useCallback((value: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 2,
    }).format(value);
  }, []);

  // Handle phone number change with network detection
  const handlePhoneNumberChange = useCallback((value: string) => {
    const digitsOnly = value.replace(/\D/g, '').slice(0, 11);
    setPhoneNumber(digitsOnly);

    // Detect network if phone number is valid length
    if (digitsOnly.length >= 4) {
      const detected = detectNetwork(digitsOnly);
      if (detected) {
        setDetectedNetwork(detected.displayName);
        setDetectedNetworkData(detected);
        console.log('🔍 [AirtimePage] Network detected:', detected.displayName, 'for number:', digitsOnly);

        // Auto-select network if it matches available networks and no network is selected
        const matchingNetwork = networks.find(network =>
          network.network.toLowerCase() === detected.network.toLowerCase()
        );

        if (matchingNetwork && !selectedNetwork) {
          setSelectedNetwork(matchingNetwork.plan_id);
          console.log('✅ [AirtimePage] Auto-selected network:', matchingNetwork.network);
        }
      } else {
        setDetectedNetwork(null);
        setDetectedNetworkData(null);
      }
    } else {
      setDetectedNetwork(null);
      setDetectedNetworkData(null);
    }
  }, [networks, selectedNetwork, setSelectedNetwork, setDetectedNetwork, setDetectedNetworkData]);

  const handleTransactionPinChange = useCallback((value: string) => {
    setTransactionPin(value.replace(/\D/g, '').slice(0, 4));
  }, []);

  // Check if selected network matches detected network
  const isNetworkVerified = () => {
    if (!selectedNetwork || !detectedNetworkData || !networks.length) return false;

    const selectedNetworkData = networks.find(n => n.plan_id === selectedNetwork);
    if (!selectedNetworkData) return false;

    const isMatch = selectedNetworkData.network.toLowerCase() === detectedNetworkData.network.toLowerCase();
    console.log('🔍 [AirtimePage] Network verification:', {
      selected: selectedNetworkData.network,
      detected: detectedNetworkData.network,
      isMatch
    });

    return isMatch;
  };

  // Load networks on component mount
  useEffect(() => {
    const loadNetworks = async () => {
      console.log('🚀 [AirtimePage] Loading networks on component mount...');
      setLoadingNetworks(true);
      try {
        const response = await airtimeFetchApi.getNetworks();
        console.log('✅ [AirtimePage] Networks loaded successfully:', response);
        setNetworks(response.network);
      } catch (err) {
        console.error('❌ [AirtimePage] Failed to load networks:', err);
        setError('Failed to load networks. Please refresh the page.');
      } finally {
        setLoadingNetworks(false);
        console.log('🔄 [AirtimePage] Networks loading state set to false');
      }
    };

    loadNetworks();
  }, []);

  // Calculate amount to pay from admin rate (rate% of face value is debited)
  useEffect(() => {
    if (!amount || !chargeRate || parseFloat(amount) <= 0) {
      setAmountToPay(0);
      setSavingsAmount(0);
      return;
    }

    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      setAmountToPay(0);
      setSavingsAmount(0);
      return;
    }

    // Backend: discount_amount = (amount / 100) * rate  → this is what gets debited
    const charged = (amountNum / 100) * chargeRate;
    const savings = Math.max(0, amountNum - charged);

    setAmountToPay(charged);
    setSavingsAmount(savings);
  }, [amount, chargeRate]);

  // Load network types when network is selected
  useEffect(() => {
    const loadNetworkTypes = async () => {
      console.log('🔧 [AirtimePage] Network types useEffect triggered');
      console.log('📍 [AirtimePage] Selected network:', selectedNetwork);
      console.log('🔑 [AirtimePage] Access token available:', !!localStorage.getItem('accessToken'));
      
      if (!selectedNetwork) {
        console.log('⚠️ [AirtimePage] No network selected, clearing network types');
        setNetworkTypes([]);
        return;
      }

      // Check if access token is available
      const accessToken = localStorage.getItem('accessToken');
      if (!accessToken) {
        console.log('⚠️ [AirtimePage] No access token found');
        setError('Access token not available. Please login again.');
        return;
      }

      console.log('🚀 [AirtimePage] Loading network types...');
      setLoadingNetworkTypes(true);
      
      try {
        // Find the selected network from the loaded networks
        const selectedNetworkData = networks.find(n => n.plan_id === selectedNetwork);
        console.log('🔍 [AirtimePage] Selected network data:', selectedNetworkData);
        
        if (!selectedNetworkData) {
          console.log('❌ [AirtimePage] Network not found in loaded data');
          setError('Selected network not found. Please try again.');
          return;
        }

        // Fetch network types with discount percentages from API
        const response = await airtimeFetchApi.getNetworkTypes(selectedNetwork, accessToken);
        console.log('📦 [AirtimePage] Network types response:', response);

        // Format network types using the API response (includes discount percentages)
        const formattedTypes = airtimeFetchApi.formatNetworkTypes(response);
        console.log('📝 [AirtimePage] Formatted network types:', formattedTypes);
        
        setNetworkTypes(formattedTypes);
        console.log('✅ [AirtimePage] Network types set successfully');

      } catch (err) {
        console.error('❌ [AirtimePage] Failed to process network types:', err);
        setError('Failed to load network types. Please try again.');
      } finally {
        setLoadingNetworkTypes(false);
        console.log('🔄 [AirtimePage] Network types loading state set to false');
      }
    };

    loadNetworkTypes();
  }, [selectedNetwork, networks]);

  // Update charge rate when network type changes
  useEffect(() => {
    if (!networkType || !networkTypes.length) {
      setChargeRate(0);
      return;
    }

    const selectedType = networkTypes.find(t => t.value === networkType);
    if (selectedType && selectedType.amount) {
      // amount field = admin rate (% of face value user will be debited)
      setChargeRate(selectedType.amount);
      console.log('💰 [AirtimePage] Charge rate set to:', selectedType.amount);
    } else {
      setChargeRate(0);
    }
  }, [networkType, networkTypes]);

  // Handle purchase button click (show confirmation)
  const handlePurchaseClick = useCallback(() => {
    setError('');
    setSuccess('');

    // Validation
    if (!selectedNetwork) {
      setError('Please select a network');
      return;
    }
    if (!networkType) {
      setError('Please select network type');
      return;
    }
    if (!airtimeBuyApi.validatePhoneNumber(phoneNumber)) {
      setError('Please enter a valid 11-digit phone number');
      return;
    }
    if (!airtimeBuyApi.validateAmount(parseFloat(amount))) {
      setError('Minimum amount is ₦50');
      return;
    }
    if (parseFloat(amount) > 0 && amountToPay > walletBalance) {
      setError('Insufficient wallet balance');
      return;
    }
    if (!transactionPin) {
      setError('Please enter transaction PIN');
      return;
    }
    if (!airtimeBuyApi.validateTransactionPin(transactionPin)) {
      setError('Transaction PIN must be exactly 4 digits');
      return;
    }

    // Show confirmation dialog
    setConfirmDialog(true);
  }, [selectedNetwork, networkType, phoneNumber, amount, amountToPay, walletBalance, transactionPin, setError, setSuccess]);

  // Handle actual purchase after confirmation
  const handlePurchase = useCallback(async () => {
    setConfirmDialog(false);
    setLoading(true);

    try {
      // Get the correct token from localStorage (this is the adex_key token)
      const accessToken = localStorage.getItem('accessToken');
      
      if (!accessToken) {
        throw new Error('No access token found. Please login again.');
      }

      // Format the purchase request
      console.log('📋 [AirtimePage] Formatting purchase request...');
      console.log('🔍 [AirtimePage] User data for purchase:', {
        accessToken: accessToken ? `${accessToken.substring(0, 10)}...` : 'undefined',
        pin: user?.pin,
        username: user?.username,
        id: user?.id
      });
      
      const purchaseRequest = airtimeBuyApi.formatPurchaseRequest(
        selectedNetwork,
        networkType,
        phoneNumber,
        parseFloat(amount),
        transactionPin,
        accessToken, // Use accessToken instead of user.apikey
        bypassPhoneNumber
      );
      console.log('📦 [AirtimePage] Purchase request formatted:', {
        ...purchaseRequest,
        token: purchaseRequest.token ? `${purchaseRequest.token.substring(0, 10)}...` : 'undefined',
        pin: purchaseRequest.pin ? '****' : 'undefined'
      });

      // Make the purchase
      console.log('🚀 [AirtimePage] Making purchase request...');
      const response = await airtimeBuyApi.purchaseAirtimeWeb(purchaseRequest);

      // Parse the response
      console.log('📝 [AirtimePage] Parsing purchase response...');
      const result = airtimeBuyApi.parseResponse(response);
      console.log('📊 [AirtimePage] Parsed result:', result);

      if (result.success) {
        console.log('✅ [AirtimePage] Purchase successful!');
        setResultType('success');
        setResultMessage(result.message);
        setResultDialog(true);
        // Clear form on success
        console.log('🧹 [AirtimePage] Clearing form data...');
        setPhoneNumber('');
        setAmount('');
        setSelectedNetwork('');
        setNetworkType('');
        setTransactionPin('');
      } else {
        console.log('❌ [AirtimePage] Purchase failed:', result.message);
        setResultType('error');
        setResultMessage(result.message);
        setResultDialog(true);
        if (isInvalidTransactionPin(result.message)) {
          setTransactionPin('');
        }
      }
    } catch (err: any) {
      console.error('❌ [AirtimePage] Purchase failed with exception:', err);
      console.error('🔍 [AirtimePage] Exception details:', {
        message: err.message,
        status: err.response?.status,
        statusText: err.response?.statusText,
        data: err.response?.data
      });

      // Get the error message from backend
      const errorMessage = err.response?.data?.message || 'Transaction failed. Please try again.';

      // Check if it's a business logic error (should show to user)
      const businessLogicErrors = [
        'invalid transaction pin',
        'insufficient balance',
        'insufficient account',  // Add this to catch "Insufficient Account" messages
        'kindly fund your wallet', // Add this to catch fund wallet messages
        'invalid phone number',
        'invalid amount',
        'transaction failed',
        'airtime purchase failed',
        'invalid network',
        'service unavailable',
        'minimum amount',
        'phone number blocked',  // Add this to catch "Phone Number Blocked" messages
        'number blocked',        // Alternative format
        'blocked number',        // Alternative format
        'account suspended',     // Add account suspension messages
        'service not available', // Service availability messages
        'network error',         // Network related errors
        'api error',            // API related errors
        'server error',         // Server errors that should be shown
        'maintenance mode',     // Maintenance messages
        'temporarily unavailable', // Temporary issues
        'limit exceeded',       // Usage limit messages
        'quota exceeded'        // Quota related messages
      ];

      const isBusinessLogicError = businessLogicErrors.some(businessError =>
        errorMessage.toLowerCase().includes(businessError)
      );

      if (isBusinessLogicError) {
        // Show error message to user for business logic errors
        console.log('💼 [AirtimePage] Business logic error - showing to user:', errorMessage);
        setResultType('error');
        setResultMessage(errorMessage);
        setResultDialog(true);
        if (isInvalidTransactionPin(errorMessage)) {
          setTransactionPin('');
        }
      } else if (err.response?.status === 401 || err.response?.status === 403) {
        // Handle real authentication errors
        handleAuthError(err, 'AirtimePage Purchase');
        return; // Don't show error dialog, user will be redirected
      } else {
        // For other errors, show generic error message
        setResultType('error');
        setResultMessage(errorMessage);
        setResultDialog(true);
        if (isInvalidTransactionPin(errorMessage)) {
          setTransactionPin('');
        }
      }
    } finally {
      setLoading(false);
      console.log('🔄 [AirtimePage] Purchase loading state set to false');
    }
  }, [selectedNetwork, networkType, phoneNumber, amount, transactionPin, bypassPhoneNumber, user, setResultType, setResultMessage, setResultDialog, setPhoneNumber, setAmount, setSelectedNetwork, setNetworkType, setTransactionPin]);

  // Show loading screen while networks are being fetched initially
  if (loadingNetworks && networks.length === 0) {
    return <LoadingScreen />;
  }

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - Buy Airtime` : 'Airtime'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'} sx={{ px: { xs: 1.5, sm: 2, md: 3 }, pb: 4 }}>
        <CustomBreadcrumbs
          heading="Buy Airtime"
          links={[
            { name: 'Dashboard', href: PATH_DASHBOARD.general.app },
            { name: 'Airtime' },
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
                      onChange={(e) => {
                        setSelectedNetwork(e.target.value);
                        setNetworkType(''); // Reset network type when network changes
                      }}
                      label="Network"
                      displayEmpty
                      disabled={loadingNetworks}
                      endAdornment={
                        selectedNetwork && phoneNumber && (
                          <Box sx={{ position: 'absolute', right: 40, top: '50%', transform: 'translateY(-50%)', zIndex: 1 }}>
                            {renderVerificationIcon(isNetworkVerified(), detectedNetwork, theme)}
                          </Box>
                        )
                      }
                    >
                      <MenuItem value="" disabled>
                        {loadingNetworks ? 'Loading networks...' : ''}
                      </MenuItem>
                      {networks && networks.length > 0 && networks.map((network, index) => (
                        <MenuItem key={network.plan_id || index} value={network.plan_id}>
                          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                            <span>{network.network}</span>
                            {detectedNetworkData && network.network.toLowerCase() === detectedNetworkData.network.toLowerCase() && (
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
                                  ml: 1
                                }}
                              >
                                ✓
                              </Box>
                            )}
                          </Box>
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  {/* Network Type */}
                  <FormControl fullWidth disabled={!selectedNetwork || loadingNetworkTypes}>
                    <InputLabel shrink>Network Type</InputLabel>
                    <Select
                      value={networkType}
                      onChange={(e) => setNetworkType(e.target.value)}
                      label="Network Type"
                      displayEmpty
                      notched
                      renderValue={(value) => {
                        if (!selectedNetwork) {
                          return (
                            <Typography component="span" sx={{ color: 'text.disabled' }}>
                              Select a network first
                            </Typography>
                          );
                        }
                        if (loadingNetworkTypes) {
                          return (
                            <Typography component="span" sx={{ color: 'text.secondary' }}>
                              Loading types...
                            </Typography>
                          );
                        }
                        if (!value) {
                          return (
                            <Typography component="span" sx={{ color: 'text.secondary' }}>
                              Choose a network type
                            </Typography>
                          );
                        }
                        const { available, unavailable } = getAllNetworkTypes();
                        const match = [...available, ...unavailable].find((type) => type.value === value);
                        return match?.name || String(value);
                      }}
                    >
                      {selectedNetwork &&
                        (() => {
                          if (loadingNetworkTypes) {
                            return (
                              <MenuItem value="" disabled>
                                Loading types...
                              </MenuItem>
                            );
                          }

                          const { available, unavailable } = getAllNetworkTypes();
                          const menuItems: React.ReactNode[] = [];

                          if (available.length === 0 && unavailable.length === 0) {
                            menuItems.push(
                              <MenuItem key="no-types" value="" disabled>
                                No network types available
                              </MenuItem>
                            );
                          }

                          available.forEach((type) => {
                            menuItems.push(
                              <MenuItem key={type.id} value={type.value}>
                                {type.name}
                              </MenuItem>
                            );
                          });

                          if (unavailable.length > 0) {
                            menuItems.push(
                              <MenuItem
                                key="network-type-separator"
                                disabled
                                sx={{ borderTop: '1px solid #e0e0e0', mt: 1 }}
                              >
                                <Typography variant="caption" color="text.secondary">
                                  Temporarily unavailable
                                </Typography>
                              </MenuItem>
                            );

                            unavailable.forEach((type) => {
                              menuItems.push(
                                <MenuItem key={`disabled-${type.id}`} disabled>
                                  <Typography variant="body2" color="text.secondary">
                                    {type.name}
                                  </Typography>
                                </MenuItem>
                              );
                            });
                          }

                          return menuItems;
                        })()}
                    </Select>
                    <Typography variant="caption" sx={{ mt: 0.75, ml: 1.5, color: 'text.secondary' }}>
                      {!selectedNetwork
                        ? 'Select a network first'
                        : loadingNetworkTypes
                        ? 'Fetching available types...'
                        : !networkType
                        ? 'Choose a network type'
                        : ' '}
                    </Typography>
                  </FormControl>

                  {/* Show message if all network types are unavailable for selected network */}
                  {selectedNetwork && (() => {
                    const { available } = getAllNetworkTypes();
                    return available.length === 0 && !loadingNetworkTypes ? (
                      <Alert severity="warning">
                        <Typography variant="body2">
                          All airtime services are currently unavailable for this network. Please try another network.
                        </Typography>
                      </Alert>
                    ) : null;
                  })()}

                  {/* Phone Number */}
                  <TextField
                    fullWidth
                    label="Phone Number"
                    value={phoneNumber}
                    onChange={(e) => handlePhoneNumberChange(e.target.value)}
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
                              display: 'inline-block'
                            }}
                          />
                          Network is: {detectedNetwork}
                        </Box>
                      ) : phoneNumber.length >= 4 ? (
                        <Box component="span" sx={{ color: 'error.main' }}>
                          ⚠️ Network not recognized - Please check number
                        </Box>
                      ) : null
                    }
                  />

                  {/* Network Verification Display */}
                  {detectedNetwork && phoneNumber.length >= 4 && (
                    <Box sx={{ mt: -1, mb: 2 }}>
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
                              fontWeight: 'bold'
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
                              fontWeight: 'bold'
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
                    onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ''))}
                    placeholder="Enter amount"
                    type="tel"
                    inputMode="decimal"
                    variant="outlined"
                    inputProps={{
                      inputMode: 'decimal',
                      pattern: '[0-9]*',
                    }}
                  />

                  {/* Amount to pay = admin rate% of face value (what wallet is debited) */}
                  {amount && selectedNetwork && networkType && parseFloat(amount) > 0 && chargeRate > 0 && (
                    <>
                      <TextField
                        fullWidth
                        label="Amount to Pay"
                        value={amountToPay > 0 ? `₦${Number(amountToPay).toFixed(2)}` : '₦0.00'}
                        variant="outlined"
                        disabled
                        sx={{
                          '& .MuiInputBase-input.Mui-disabled': {
                            WebkitTextFillColor: theme.palette.primary.main,
                            fontWeight: 600
                          }
                        }}
                      />
                      {savingsAmount > 0 && (
                        <Alert severity="success">
                          <Typography variant="body2" fontWeight="medium">
                            You&apos;ll get ₦{Number(parseFloat(amount)).toFixed(2)} airtime and pay only ₦
                            {Number(amountToPay).toFixed(2)} (save ₦{Number(savingsAmount).toFixed(2)})
                          </Typography>
                        </Alert>
                      )}
                    </>
                  )}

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

                  {/* Bypass Phone Number Toggle */}
                  <FormControlLabel
                    control={
                      <Switch
                        checked={bypassPhoneNumber}
                        onChange={(e) => setBypassPhoneNumber(e.target.checked)}
                        color="primary"
                      />
                    }
                    label="Bypass Phone Number"
                    sx={{ alignSelf: 'flex-start' }}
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

                  {/* Purchase Button */}
                  <Button
                    variant="contained"
                    size="large"
                    onClick={handlePurchaseClick}
                    disabled={!selectedNetwork || !networkType || !phoneNumber || !amount || !transactionPin || loading || !localStorage.getItem('accessToken')}
                    sx={{
                      py: 2,
                      bgcolor: 'primary.main',
                      '&:hover': {
                        bgcolor: 'primary.dark'
                      }
                    }}
                  >
                    {loading ? 'Processing...' : 'Purchase'}
                  </Button>
              </Stack>
            </Card>
          </Grid>
        </Grid>
      </Container>

      <PurchaseConfirmDialog
        open={confirmDialog}
        onClose={() => setConfirmDialog(false)}
        onConfirm={handlePurchase}
        loading={loading}
        title="Confirm Purchase"
        subtitle="Review your airtime details"
        rows={[
          {
            label: 'Network',
            value: airtimeFetchApi.getNetworkName(networks, selectedNetwork),
          },
          {
            label: 'Type',
            value: airtimeFetchApi.getNetworkTypeName(networkTypes, networkType),
          },
          {
            label: 'Phone',
            value: phoneNumber,
          },
          {
            label: 'Airtime',
            value: `₦${amount}`,
          },
        ]}
        note={savingsAmount > 0 ? `You save ₦${Number(savingsAmount).toFixed(2)}` : undefined}
        amountLabel="Amount to Pay"
        amount={amountToPay > 0 ? `₦${Number(amountToPay).toFixed(2)}` : `₦${amount}`}
      />

      <PurchaseResultDialog
        open={resultDialog}
        onClose={() => setResultDialog(false)}
        type={resultType}
        message={resultMessage}
        subtitle={
          resultType === 'success'
            ? 'Your airtime purchase has been completed'
            : 'There was an issue with your purchase'
        }
        onResetPin={() => {
          setResultDialog(false);
          navigate(`${PATH_DASHBOARD.user.account}?tab=change_pin`);
        }}
      />
    </>
  );
}
