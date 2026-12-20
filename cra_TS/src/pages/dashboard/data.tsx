// react
import { Helmet } from 'react-helmet-async';
import React, { useState, useEffect } from 'react';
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
  Chip,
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
// services
import dataFetchApi, { Network, DataPlan } from '../../services/user/dataFetch';
import { isOn } from '../../constants/statusFlags';
import dataBuyApi from '../../services/user/dataBuy';
// utils
import { detectNetwork, getNetworkDisplayName, isValidPhoneNumber } from '../../utils/networkDetection';

// hooks
import { useSettings } from '../../hooks/useSettings';
// ----------------------------------------------------------------------

// Layout will be handled by routing

// ----------------------------------------------------------------------

const isInvalidTransactionPin = (message: string) =>
  message.toLowerCase().includes('invalid transaction pin');

export default function DataPage() {
  const { user } = useAuthContext();
  const navigate = useNavigate();
  const theme = useTheme();
  const { themeStretch } = useSettingsContext();

  // Log component mount and user data
  useEffect(() => {
    console.log('🎯 [DataPage] Component mounted');
    console.log('👤 [DataPage] User data:', {
      id: user?.id,
      username: user?.username,
      name: user?.name,
      hasApiKey: !!user?.apikey,
      balance: user?.bal,
      status: user?.status
    });
  }, []);

  // Log user changes and handle authentication state
  useEffect(() => {
    console.log('👤 [DataPage] User data updated:', {
      id: user?.id,
      username: user?.username,
      hasApiKey: !!user?.apikey,
      balance: user?.bal
    });
  }, [user]);

  // State management
  const [selectedNetwork, setSelectedNetwork] = useState('');
  const [selectedDataType, setSelectedDataType] = useState('');
  const [selectedDataPlan, setSelectedDataPlan] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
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
  const [resultType, setResultType] = useState<'success' | 'error' | 'processing'>('success');

  // API data state
  const [networks, setNetworks] = useState<Network[]>([]);
  const [dataPlans, setDataPlans] = useState<DataPlan[]>([]);
  const [filteredDataPlans, setFilteredDataPlans] = useState<DataPlan[]>([]);
  const [loadingNetworks, setLoadingNetworks] = useState(false);
  const [loadingDataPlans, setLoadingDataPlans] = useState(false);

  const { general } = useSettings();


  // Extract user data
  const walletBalance = parseFloat(user?.bal?.replace(/,/g, '') || '0');
  const firstName = user?.name?.split(' ')[0] || user?.username || 'User';

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  // Handle phone number change with network detection
  const handlePhoneNumberChange = (value: string) => {
    const digitsOnly = value.replace(/\D/g, '').slice(0, 11);
    setPhoneNumber(digitsOnly);

    // Detect network if phone number is valid length
    if (digitsOnly.length >= 4) {
      const detected = detectNetwork(digitsOnly);
      if (detected) {
        setDetectedNetwork(detected.displayName);
        setDetectedNetworkData(detected);
        console.log('🔍 [DataPage] Network detected:', detected.displayName, 'for number:', digitsOnly);

        // Auto-select network if it matches available networks and no network is selected
        const matchingNetwork = networks.find(network =>
          network.network.toLowerCase() === detected.network.toLowerCase()
        );

        if (matchingNetwork && !selectedNetwork) {
          setSelectedNetwork(matchingNetwork.plan_id);
          console.log('✅ [DataPage] Auto-selected network:', matchingNetwork.network);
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

  // Check if selected network matches detected network
  const isNetworkVerified = () => {
    if (!selectedNetwork || !detectedNetworkData || !networks.length) return false;

    const selectedNetworkData = networks.find(n => n.plan_id === selectedNetwork);
    if (!selectedNetworkData) return false;

    const isMatch = selectedNetworkData.network.toLowerCase() === detectedNetworkData.network.toLowerCase();
    console.log('🔍 [DataPage] Network verification:', {
      selected: selectedNetworkData.network,
      detected: detectedNetworkData.network,
      isMatch
    });

    return isMatch;
  };



  // Get available data types for selected network
  const getAvailableDataTypes = () => {
    if (!selectedNetwork || !networks.length) return [];

    const network = networks.find(n => n.plan_id === selectedNetwork);
    if (!network) return [];

    const types = [];
    if (isOn(network.network_sme)) types.push({ id: 'sme', name: 'SME', value: 'SME' });
    if (isOn(network.network_cg)) types.push({ id: 'cg', name: 'COOPERATE GIFTING', value: 'COOPERATE GIFTING' });
    if (isOn(network.network_g)) types.push({ id: 'g', name: 'GIFTING', value: 'GIFTING' });

    console.log('📊 [DataPage] Available data types for network:', network.network, types);
    console.log('📊 [DataPage] Network flags:', {
      sme: network.network_sme,
      cg: network.network_cg,
      g: network.network_g
    });
    return types;
  };

  // Get all data types (available and unavailable) for selected network
  const getAllDataTypes = () => {
    if (!selectedNetwork || !networks.length) return { available: [], unavailable: [] };

    const network = networks.find(n => n.plan_id === selectedNetwork);
    if (!network) return { available: [], unavailable: [] };

    const allTypes = [
      { id: 'sme', name: 'SME', value: 'SME', enabled: isOn(network.network_sme) },
      { id: 'cg', name: 'COOPERATE GIFTING', value: 'COOPERATE GIFTING', enabled: isOn(network.network_cg) },
      { id: 'g', name: 'GIFTING', value: 'GIFTING', enabled: isOn(network.network_g) }
    ];

    const available = allTypes.filter(type => type.enabled);
    const unavailable = allTypes.filter(type => !type.enabled);

    console.log('📊 [DataPage] All data types for network:', network.network, { available, unavailable });
    return { available, unavailable };
  };

  // Get selected plan details
  const selectedPlanDetails = dataPlans.find(plan => plan.plan_id === selectedDataPlan);
  const selectedPlanAmount = selectedPlanDetails ? dataBuyApi.parseAmount(selectedPlanDetails.amount) : 0;

  // Load networks on component mount
  useEffect(() => {
    const loadNetworks = async () => {
      console.log('🚀 [DataPage] Loading networks on component mount...');
      setLoadingNetworks(true);
      try {
        const response = await dataFetchApi.getNetworks();
        console.log('✅ [DataPage] Networks loaded successfully:', response);
        // Filter networks that support data (network_data === 1)
        console.log('🔍 [DataPage] All networks before filtering:', response.network);
        response.network.forEach((network, index) => {
          console.log(`🔍 [DataPage] Network ${index}:`, network);
          console.log(`🔍 [DataPage] Network ${network.network} - network_data value:`, network.network_data, typeof network.network_data);
        });

        // Show all networks but we'll handle disabled ones in the UI
        console.log('🔍 [DataPage] Setting all networks (will handle disabled in UI):', response.network);
        setNetworks(response.network);
      } catch (err) {
        console.error('❌ [DataPage] Failed to load networks:', err);
        setError('Failed to load networks. Please refresh the page.');
      } finally {
        setLoadingNetworks(false);
        console.log('🔄 [DataPage] Networks loading state set to false');
      }
    };

    loadNetworks();
  }, []);

  // Load data plans when network is selected
  useEffect(() => {
    const loadDataPlansForNetwork = async () => {
      if (!selectedNetwork) {
        console.log('⚠️ [DataPage] No network selected, clearing data plans');
        setFilteredDataPlans([]);
        return;
      }

      const accessToken = localStorage.getItem('accessToken');
      if (!accessToken) {
        console.log('⚠️ [DataPage] No access token found for data plans');
        setError('Access token not available. Please login again.');
        return;
      }

      console.log('🚀 [DataPage] Loading data plans for selected network...');
      setLoadingDataPlans(true);

      try {
        const response = await dataFetchApi.getDataPlans(accessToken);
        console.log('✅ [DataPage] Data plans loaded successfully:', response);

        // Get the network name for the selected network
        const networkName = dataFetchApi.getNetworkName(networks, selectedNetwork);
        console.log('🔍 [DataPage] Selected network name:', networkName);

        // Filter plans for the selected network
        const filtered = dataFetchApi.filterPlansByNetwork(response.plan, networkName);
        console.log(`📱 [DataPage] Filtered ${filtered.length} plans for ${networkName}`);
        console.log('📋 [DataPage] Filtered plans:', filtered);

        setDataPlans(response.plan); // Store all plans
        setFilteredDataPlans(filtered); // Store filtered plans for display
        setSelectedDataPlan(''); // Reset selected plan
        setSelectedDataType(''); // Reset selected data type
      } catch (err) {
        console.error('❌ [DataPage] Failed to load data plans:', err);
        setError('Failed to load data plans. Please try again.');
        setFilteredDataPlans([]);
      } finally {
        setLoadingDataPlans(false);
        console.log('🔄 [DataPage] Data plans loading state set to false');
      }
    };

    if (selectedNetwork && networks.length > 0) {
      loadDataPlansForNetwork();
    }
  }, [selectedNetwork, networks]);

  // Filter data plans when data type changes
  useEffect(() => {
    if (!selectedDataType || !dataPlans.length) {
      // If no data type selected, show all plans for the network
      const networkName = dataFetchApi.getNetworkName(networks, selectedNetwork);
      if (networkName) {
        const filtered = dataFetchApi.filterPlansByNetwork(dataPlans, networkName);
        setFilteredDataPlans(filtered);
      }
      return;
    }

    // Filter plans by both network and data type
    const networkName = dataFetchApi.getNetworkName(networks, selectedNetwork);
    if (networkName) {
      const networkFiltered = dataFetchApi.filterPlansByNetwork(dataPlans, networkName);
      const typeFiltered = networkFiltered.filter(plan =>
        plan.plan_type && plan.plan_type.toUpperCase() === selectedDataType.toUpperCase()
      );

      console.log(`🔍 [DataPage] Filtered ${typeFiltered.length} plans for ${networkName} ${selectedDataType.toUpperCase()}`);
      console.log('📋 [DataPage] Type filtered plans:', typeFiltered);

      setFilteredDataPlans(typeFiltered);
      setSelectedDataPlan(''); // Reset selected plan when type changes
    }
  }, [selectedDataType, dataPlans, networks, selectedNetwork]);

  // Handle purchase button click (show confirmation)
  const handlePurchaseClick = () => {
    setError('');
    setSuccess('');

    // Validation
    if (!selectedNetwork) {
      setError('Please select a network');
      return;
    }
    if (!selectedDataType) {
      setError('Please select a data type');
      return;
    }
    if (!selectedDataPlan) {
      setError('Please select a data plan');
      return;
    }
    if (!dataBuyApi.validatePhoneNumber(phoneNumber)) {
      setError('Please enter a valid 11-digit phone number');
      return;
    }
    if (selectedPlanAmount > walletBalance) {
      setError('Insufficient wallet balance');
      return;
    }
    if (!transactionPin) {
      setError('Please enter transaction PIN');
      return;
    }
    if (!dataBuyApi.validateTransactionPin(transactionPin)) {
      setError('Transaction PIN must be exactly 4 digits');
      return;
    }

    // Show confirmation dialog
    setConfirmDialog(true);
  };

  // Handle actual purchase after confirmation
  const handlePurchase = async () => {
    setConfirmDialog(false);
    setLoading(true);

    try {
      // Get the correct token from localStorage (this is the adex_key token)
      const accessToken = localStorage.getItem('accessToken');

      if (!accessToken) {
        throw new Error('No access token found. Please login again.');
      }

      // Format the purchase request
      console.log('📋 [DataPage] Formatting purchase request...');
      console.log('🔍 [DataPage] User data for purchase:', {
        accessToken: accessToken ? `${accessToken.substring(0, 10)}...` : 'undefined',
        pin: user?.pin,
        username: user?.username,
        id: user?.id
      });
      console.log('🔍 [DataPage] Selected data plan details:', {
        planId: selectedDataPlan,
        planDetails: filteredDataPlans.find(p => p.plan_id === selectedDataPlan)
      });

      const purchaseRequest = dataBuyApi.formatPurchaseRequest(
        selectedNetwork,
        selectedDataPlan,
        phoneNumber,
        transactionPin,
        accessToken, // Use accessToken instead of user.apikey
        bypassPhoneNumber,
        selectedDataType // Pass the selected data type
      );
      console.log('📦 [DataPage] Purchase request formatted:', {
        ...purchaseRequest,
        token: purchaseRequest.token ? `${purchaseRequest.token.substring(0, 10)}...` : 'undefined',
        pin: purchaseRequest.pin ? '****' : 'undefined'
      });

      // Make the purchase
      console.log('🚀 [DataPage] Making purchase request...');
      const response = await dataBuyApi.purchaseDataWeb(purchaseRequest);

      // Parse the response
      console.log('📝 [DataPage] Parsing purchase response...');
      const result = dataBuyApi.parseResponse(response);
      console.log('📊 [DataPage] Parsed result:', result);

      if (result.success) {
        console.log('✅ [DataPage] Purchase successful!');
        setResultType('success');
        setResultMessage(result.message);
        setResultDialog(true);
        // Clear form on success
        console.log('🧹 [DataPage] Clearing form data...');
        setPhoneNumber('');
        setSelectedNetwork('');
        setSelectedDataType('');
        setSelectedDataPlan('');
        setTransactionPin('');
        setDetectedNetwork(null);
        setDetectedNetworkData(null);
        setBypassPhoneNumber(false);
      } else if (result.processing) {
        console.log('🔄 [DataPage] Purchase processing:', result.message);
        setResultType('processing');
        setResultMessage(result.message);
        setResultDialog(true);
        // Don't clear form on processing - user might want to check status
      } else {
        console.log('❌ [DataPage] Purchase failed:', result.message);
        if (isInvalidTransactionPin(result.message)) {
          setTransactionPin('');
        }
        setResultType('error');
        setResultMessage(result.message);
        setResultDialog(true);
      }
    } catch (err: any) {
      console.error('❌ [DataPage] Purchase failed with exception:', err);
      console.error('🔍 [DataPage] Exception details:', {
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
         'data purchase failed',
         'invalid network',
         'service unavailable',
         'invalid data plan',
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
        console.log('💼 [DataPage] Business logic error - showing to user:', errorMessage);
        if (isInvalidTransactionPin(errorMessage)) {
          setTransactionPin('');
        }
        setResultType('error');
        setResultMessage(errorMessage);
        setResultDialog(true);
      } else if (err.response?.status === 401 || err.response?.status === 403) {
        // Handle real authentication errors
        handleAuthError(err, 'DataPage Purchase');
        return; // Don't show error dialog, user will be redirected
      } else {
        // For other errors, show generic error message
        setResultType('error');
        setResultMessage(errorMessage);
        setResultDialog(true);
      }
    } finally {
      setLoading(false);
      console.log('🔄 [DataPage] Purchase loading state set to false');
    }
  };

  // Show loading screen while networks are being fetched initially
  if (loadingNetworks && networks.length === 0) {
    return <LoadingScreen />;
  }

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - Buy Data` : 'Buy Data'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'} sx={{ px: { xs: 1.5, sm: 2, md: 3 }, pb: 4 }}>
        <CustomBreadcrumbs
          heading="Buy Data"
          links={[
            { name: 'Dashboard', href: PATH_DASHBOARD.general.app },
            { name: 'Data' },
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
                        console.log('🔄 [DataPage] Network selected:', e.target.value);
                        setSelectedNetwork(e.target.value);
                        setSelectedDataType('');
                        setSelectedDataPlan('');
                      }}
                      label="Network"
                      displayEmpty
                      disabled={loadingNetworks}
                      endAdornment={
                        selectedNetwork && phoneNumber && (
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
                                    color: 'white'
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
                                    color: 'white'
                                  }}
                                >
                                  ⚠
                                </Box>
                              </Tooltip>
                            ) : null}
                          </Box>
                        )
                      }
                    >
                      <MenuItem value="" disabled>
                        {loadingNetworks ? 'Loading networks...' : ''}
                      </MenuItem>
                      {(() => {
                        console.log('🎨 [DataPage] About to render networks. Networks state:', networks);
                        console.log('🎨 [DataPage] Networks length:', networks?.length);
                        console.log('🎨 [DataPage] Loading state:', loadingNetworks);

                        if (!networks || networks.length === 0) {
                          console.log('⚠️ [DataPage] No networks available for rendering');
                          return null;
                        }

                        // Separate available and unavailable networks
                        // A network is available for data if it has any data service enabled (SME, CG, or Gifting)
                        const availableNetworks = networks.filter(n =>
                          isOn(n.network_sme) || isOn(n.network_cg) || isOn(n.network_g)
                        );
                        const unavailableNetworks = networks.filter(n =>
                          !(isOn(n.network_sme) || isOn(n.network_cg) || isOn(n.network_g))
                        );

                        // Create array of MenuItems instead of Fragment
                        const menuItems = [];

                        // Add available networks
                        availableNetworks.forEach((network, index) => {
                          console.log('🎨 [DataPage] Rendering available network:', network);
                          menuItems.push(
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
                          );
                        });

                        // Add unavailable networks section if any
                        if (unavailableNetworks.length > 0) {
                          // Add separator
                          menuItems.push(
                            <MenuItem
                              key="separator"
                              value="__net_unavailable__"
                              disabled
                              sx={{ borderTop: '1px solid #e0e0e0', mt: 1 }}
                            >
                              <Typography variant="caption" color="text.secondary">
                                🔒 Temporarily Unavailable:
                              </Typography>
                            </MenuItem>
                          );

                          // Add unavailable networks
                          unavailableNetworks.forEach((network, index) => {
                            menuItems.push(
                              <MenuItem
                                key={`disabled-${network.plan_id || index}`}
                                value={`__disabled_net_${network.plan_id || index}`}
                                disabled
                              >
                                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                                  <Typography variant="body2" color="text.secondary">
                                    {network.network}
                                  </Typography>
                                  {detectedNetworkData && network.network.toLowerCase() === detectedNetworkData.network.toLowerCase() && (
                                    <Box
                                      sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        width: 20,
                                        height: 20,
                                        borderRadius: '50%',
                                        bgcolor: 'text.secondary',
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
                            );
                          });
                        }

                        return menuItems;
                      })()}
                    </Select>
                  </FormControl>

                  {/* Show message if all networks are unavailable */}
                  {networks && networks.length > 0 && networks.filter(n => isOn(n.network_sme) || isOn(n.network_cg) || isOn(n.network_g)).length === 0 && (
                    <Alert severity="warning" sx={{ mt: 2 }}>
                      <Typography variant="body2">
                        🔒 All data services are currently unavailable. Please try again later.
                      </Typography>
                    </Alert>
                  )}

                  {/* Data Type Selection */}
                  <FormControl fullWidth disabled={!selectedNetwork}>
                    <InputLabel shrink>Data Type</InputLabel>
                    <Select
                      value={selectedDataType}
                      onChange={(e) => {
                        console.log('🔄 [DataPage] Data type selected:', e.target.value);
                        setSelectedDataType(e.target.value);
                      }}
                      label="Data Type"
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
                        if (!value) {
                          return (
                            <Typography component="span" sx={{ color: 'text.secondary' }}>
                              Choose a data type
                            </Typography>
                          );
                        }
                        const { available, unavailable } = getAllDataTypes();
                        const match = [...available, ...unavailable].find((type) => type.value === value);
                        return match?.name || String(value);
                      }}
                    >
                      {!selectedNetwork ? (
                        <MenuItem value="" disabled>
                          Select a network first
                        </MenuItem>
                      ) : (
                        (() => {
                          const { available, unavailable } = getAllDataTypes();
                          const menuItems: React.ReactNode[] = [
                            <MenuItem key="data-type-placeholder" value="" disabled>
                              Choose a data type
                            </MenuItem>,
                          ];

                          if (available.length === 0 && unavailable.length === 0) {
                            menuItems.push(
                              <MenuItem key="no-types" value="__none__" disabled>
                                No data types available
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
                                key="data-type-separator"
                                value="__unavailable__"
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
                                <MenuItem
                                  key={`disabled-${type.id}`}
                                  value={`__disabled_${type.id}`}
                                  disabled
                                >
                                  <Typography variant="body2" color="text.secondary">
                                    {type.name}
                                  </Typography>
                                </MenuItem>
                              );
                            });
                          }

                          return menuItems;
                        })()
                      )}
                    </Select>
                    <Typography variant="caption" sx={{ mt: 0.75, ml: 1.5, color: 'text.secondary' }}>
                      {!selectedNetwork
                        ? 'Select a network first'
                        : !selectedDataType
                        ? ''
                        : ' '}
                    </Typography>
                  </FormControl>

                  {/* Show message if all data types are unavailable for selected network */}
                  {selectedNetwork && (() => {
                    const { available } = getAllDataTypes();
                    return available.length === 0 ? (
                      <Alert severity="warning">
                        <Typography variant="body2">
                          All data types are currently unavailable for this network. Please try another network.
                        </Typography>
                      </Alert>
                    ) : null;
                  })()}

                  {/* Data Plan Selection */}
                  <FormControl
                    fullWidth
                    disabled={!selectedNetwork || !selectedDataType || loadingDataPlans}
                  >
                    <InputLabel shrink>Data Plan</InputLabel>
                    <Select
                      value={selectedDataPlan}
                      onChange={(e) => {
                        console.log('🔄 [DataPage] Data plan selected:', e.target.value);
                        setSelectedDataPlan(e.target.value);
                      }}
                      label="Data Plan"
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
                        if (!selectedDataType) {
                          return (
                            <Typography component="span" sx={{ color: 'text.disabled' }}>
                              Select a data type first
                            </Typography>
                          );
                        }
                        if (loadingDataPlans) {
                          return (
                            <Typography component="span" sx={{ color: 'text.secondary' }}>
                              Loading plans...
                            </Typography>
                          );
                        }
                        if (!value) {
                          return (
                            <Typography component="span" sx={{ color: 'text.secondary' }}>
                              Choose a data plan
                            </Typography>
                          );
                        }
                        const plan = filteredDataPlans.find((p) => p.plan_id === value);
                        return plan
                          ? `${plan.plan_name} - ${dataFetchApi.formatAmount(plan.amount)} (${plan.plan_day})`
                          : String(value);
                      }}
                    >
                      {!selectedNetwork ? (
                        <MenuItem value="" disabled>
                          Select a network first
                        </MenuItem>
                      ) : !selectedDataType ? (
                        <MenuItem value="" disabled>
                          Select a data type first
                        </MenuItem>
                      ) : loadingDataPlans ? (
                        <MenuItem value="" disabled>
                          Loading plans...
                        </MenuItem>
                      ) : filteredDataPlans.length === 0 ? (
                        <MenuItem value="" disabled>
                          No plans found for this type
                        </MenuItem>
                      ) : (
                        [
                          <MenuItem key="data-plan-placeholder" value="" disabled>
                            Choose a data plan
                          </MenuItem>,
                          ...filteredDataPlans.map((plan, index) => (
                            <MenuItem key={plan.plan_id || index} value={plan.plan_id}>
                              {plan.plan_name} - {dataFetchApi.formatAmount(plan.amount)} ({plan.plan_day})
                            </MenuItem>
                          )),
                        ]
                      )}
                    </Select>
                    <Typography variant="caption" sx={{ mt: 0.75, ml: 1.5, color: 'text.secondary' }}>
                      {!selectedNetwork
                        ? 'Select a network first'
                        : !selectedDataType
                        ? 'Select a data type first'
                        : loadingDataPlans
                        ? 'Fetching available plans...'
                        : filteredDataPlans.length === 0
                        ? 'No plans found for this type'
                        : !selectedDataPlan
                        ? 'Choose a plan'
                        : ' '}
                    </Typography>
                  </FormControl>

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
                    disabled={!selectedNetwork || !selectedDataType || !selectedDataPlan || !phoneNumber || !transactionPin || loading || !localStorage.getItem('accessToken')}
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
        subtitle="Please review your data purchase details"
        rows={[
          {
            label: 'Network',
            value: dataFetchApi.getNetworkName(networks, selectedNetwork),
          },
          {
            label: 'Data Type',
            value: selectedDataType.toUpperCase(),
          },
          {
            label: 'Data Plan',
            value: dataFetchApi.getDataPlanName(dataPlans, selectedDataPlan),
            fullWidth: true,
          },
          {
            label: 'Phone Number',
            value: phoneNumber,
            fullWidth: true,
          },
        ]}
        amountLabel="Amount"
        amount={
          selectedPlanDetails ? dataFetchApi.formatAmount(selectedPlanDetails.amount) : '₦0.00'
        }
      />

      <PurchaseResultDialog
        open={resultDialog}
        onClose={() => setResultDialog(false)}
        type={resultType}
        message={resultMessage}
        subtitle={
          resultType === 'success'
            ? 'Your data purchase has been completed'
            : resultType === 'processing'
            ? 'Your data purchase is being processed'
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
