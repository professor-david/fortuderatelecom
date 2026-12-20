// react
import { Helmet } from 'react-helmet-async';
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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
} from '@mui/material';
// auth
import { useAuthContext } from '../../auth/useAuthContext';
import { handleAuthError } from '../../auth/utils';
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
import dataCardFetchApi, { Network, DataCardPlan } from '../../services/user/dataCardFetch';
import dataCardBuyApi from '../../services/user/dataCardBuy';

// hooks
import { useSettings } from '../../hooks/useSettings';
import { isOn } from '../../constants/statusFlags';
// ----------------------------------------------------------------------

const isInvalidTransactionPin = (message: string) =>
  message.toLowerCase().includes('invalid transaction pin');

export default function DataCardPage() {
  const { user } = useAuthContext();
  const navigate = useNavigate();
  const { themeStretch } = useSettingsContext();

  // Log component mount and user data
  useEffect(() => {
    console.log('🎯 [DataCardPage] Component mounted');
    console.log('👤 [DataCardPage] User data:', {
      id: user?.id,
      username: user?.username,
      name: user?.name,
      hasApiKey: !!user?.apikey,
      balance: user?.bal,
      status: user?.status,
    });
  }, []);

  // Log user changes and handle authentication state
  useEffect(() => {
    console.log('👤 [DataCardPage] User data updated:', {
      id: user?.id,
      username: user?.username,
      hasApiKey: !!user?.apikey,
      balance: user?.bal,
    });
  }, [user]);

  // State management
  const [selectedNetwork, setSelectedNetwork] = useState('');
  const [selectedPlanType, setSelectedPlanType] = useState('');
  const [selectedPlanId, setSelectedPlanId] = useState(''); // Add plan ID state
  const [quantity, setQuantity] = useState(1);
  const [cardName, setCardName] = useState('');
  const [transactionPin, setTransactionPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Dialog states
  const [confirmDialog, setConfirmDialog] = useState(false);
  const [resultDialog, setResultDialog] = useState(false);
  const [resultMessage, setResultMessage] = useState('');
  const [resultType, setResultType] = useState<'success' | 'error' | 'processing'>('success');
  const [purchaseResult, setPurchaseResult] = useState<any>(null);

  // API data state
  const [networks, setNetworks] = useState<Network[]>([]);
  const [dataCardPlans, setDataCardPlans] = useState<DataCardPlan[]>([]);
  const [filteredDataCardPlans, setFilteredDataCardPlans] = useState<DataCardPlan[]>([]);
  const [availablePlanTypes, setAvailablePlanTypes] = useState<string[]>([]);
  const [loadingNetworks, setLoadingNetworks] = useState(false);
  const [loadingDataCardPlans, setLoadingDataCardPlans] = useState(false);

  const { general, settings } = useSettings();

  // Check if data card service is enabled (handle both string "1" and number 1)
  const isDataCardEnabled = isOn(settings?.data_card);

  // Debug logging for settings
  useEffect(() => {
    console.log('🔧 [DataCardPage] General settings:', general);
    console.log('🔧 [DataCardPage] Main settings:', settings);
    console.log('🔧 [DataCardPage] Data card setting value:', settings?.data_card);
    console.log('🔧 [DataCardPage] Is data card enabled:', isDataCardEnabled);
  }, [general, settings, isDataCardEnabled]);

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

  // Get selected plan details
  const selectedPlanDetails = dataCardPlans.find((plan) => plan.plan_id === selectedPlanId);
  const selectedPlanAmount = selectedPlanDetails
    ? dataCardBuyApi.parseAmount(selectedPlanDetails.amount)
    : 0;
  const totalAmount = selectedPlanAmount * quantity;

  // Helper function to check if network has data card enabled
  const isNetworkDataCardEnabled = (network: Network): boolean => isOn((network as any).data_card);

  // Load networks on component mount
  useEffect(() => {
    const loadNetworks = async () => {
      console.log('🚀 [DataCardPage] Loading networks on component mount...');
      setLoadingNetworks(true);
      try {
        const response = await dataCardFetchApi.getNetworks();
        console.log('✅ [DataCardPage] Networks loaded successfully:', response);

        // Show all networks (don't filter - we'll disable unavailable ones)
        setNetworks(response.network);
      } catch (err) {
        console.error('❌ [DataCardPage] Failed to load networks:', err);
        setError('Failed to load networks. Please refresh the page.');
      } finally {
        setLoadingNetworks(false);
        console.log('🔄 [DataCardPage] Networks loading state set to false');
      }
    };

    loadNetworks();
  }, []);

  // Load data card plans when network is selected
  useEffect(() => {
    const loadDataCardPlansForNetwork = async () => {
      if (!selectedNetwork) {
        console.log('⚠️ [DataCardPage] No network selected, clearing data card plans');
        setFilteredDataCardPlans([]);
        setAvailablePlanTypes([]);
        return;
      }

      const accessToken = localStorage.getItem('accessToken');
      if (!accessToken) {
        console.log('⚠️ [DataCardPage] No access token found for data card plans');
        setError('Access token not available. Please login again.');
        return;
      }

      console.log('🚀 [DataCardPage] Loading data card plans for selected network...');
      setLoadingDataCardPlans(true);

      try {
        const response = await dataCardFetchApi.getDataCardPlans(accessToken);
        console.log('✅ [DataCardPage] Data card plans loaded successfully:', response);

        // Get the network name for the selected network
        const networkName = dataCardFetchApi.getNetworkName(networks, selectedNetwork);
        console.log('🔍 [DataCardPage] Selected network name:', networkName);

        // Filter plans for the selected network
        const filtered = dataCardFetchApi.filterPlansByNetwork(response.plan, networkName);
        console.log(
          `💳 [DataCardPage] Filtered ${filtered.length} data card plans for ${networkName}`
        );
        console.log('📋 [DataCardPage] Filtered plans:', filtered);

        setDataCardPlans(response.plan); // Store all plans
        setFilteredDataCardPlans(filtered); // Store filtered plans for display

        // Get available plan types for this network
        const planTypes = dataCardFetchApi.getAvailablePlanTypes(response.plan, networkName);
        setAvailablePlanTypes(planTypes);
        console.log('🔍 [DataCardPage] Available plan types:', planTypes);
        console.log('🔍 [DataCardPage] All plans for debugging:', response.plan);
        console.log('🔍 [DataCardPage] Network name for filtering:', networkName);
        console.log('🔍 [DataCardPage] Filtered plans:', filtered);

        setSelectedPlanType(''); // Reset selected plan type
      } catch (err) {
        console.error('❌ [DataCardPage] Failed to load data card plans:', err);
        setError('Failed to load data card plans. Please try again.');
        setFilteredDataCardPlans([]);
        setAvailablePlanTypes([]);
      } finally {
        setLoadingDataCardPlans(false);
        console.log('🔄 [DataCardPage] Data card plans loading state set to false');
      }
    };

    if (selectedNetwork && networks.length > 0) {
      loadDataCardPlansForNetwork();
    }
  }, [selectedNetwork, networks]);

  // Filter data card plans when plan type changes
  useEffect(() => {
    if (!selectedPlanType || !dataCardPlans.length) {
      // If no plan type selected, show all plans for the network
      const networkName = dataCardFetchApi.getNetworkName(networks, selectedNetwork);
      if (networkName) {
        const filtered = dataCardFetchApi.filterPlansByNetwork(dataCardPlans, networkName);
        setFilteredDataCardPlans(filtered);
      }
      return;
    }

    // Filter plans by both network and plan type
    const networkName = dataCardFetchApi.getNetworkName(networks, selectedNetwork);
    if (networkName) {
      const networkFiltered = dataCardFetchApi.filterPlansByNetwork(dataCardPlans, networkName);
      const typeFiltered = dataCardFetchApi.filterPlansByType(networkFiltered, selectedPlanType);

      console.log(
        `🔍 [DataCardPage] Filtered ${
          typeFiltered.length
        } plans for ${networkName} ${selectedPlanType.toUpperCase()}`
      );
      console.log('📋 [DataCardPage] Type filtered plans:', typeFiltered);

      setFilteredDataCardPlans(typeFiltered);
    }
  }, [selectedPlanType, dataCardPlans, networks, selectedNetwork]);

  // Handle purchase button click (show confirmation)
  const handlePurchaseClick = () => {
    setError('');
    setSuccess('');

    // Check if data card service is enabled
    if (!isDataCardEnabled) {
      setError('Data Card service is not available now');
      return;
    }

    // Validation
    if (!selectedNetwork) {
      setError('Please select a network');
      return;
    }
    if (!selectedPlanType) {
      setError('Please select a plan type');
      return;
    }
    if (!selectedPlanId) {
      setError('Please select a data card plan');
      return;
    }
    if (!dataCardBuyApi.validateQuantity(quantity)) {
      setError('Please enter a valid quantity (1-100)');
      return;
    }
    if (!dataCardBuyApi.validateCardName(cardName)) {
      setError('Please enter a valid card name (max 200 characters)');
      return;
    }
    if (totalAmount > walletBalance) {
      setError('Insufficient wallet balance');
      return;
    }
    if (!transactionPin) {
      setError('Please enter transaction PIN');
      return;
    }
    if (!dataCardBuyApi.validateTransactionPin(transactionPin)) {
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
      console.log('📋 [DataCardPage] Formatting purchase request...');
      console.log('🔍 [DataCardPage] User data for purchase:', {
        accessToken: accessToken ? `${accessToken.substring(0, 10)}...` : 'undefined',
        pin: user?.pin,
        username: user?.username,
        id: user?.id,
      });

      const purchaseRequest = dataCardBuyApi.formatPurchaseRequest(
        selectedNetwork,
        selectedPlanId, // Use plan ID instead of plan type
        quantity,
        cardName,
        transactionPin,
        accessToken
      );
      console.log('📦 [DataCardPage] Purchase request formatted:', {
        ...purchaseRequest,
        token: purchaseRequest.token ? `${purchaseRequest.token.substring(0, 10)}...` : 'undefined',
        pin: purchaseRequest.pin ? '****' : 'undefined',
      });
      console.log('🔍 [DataCardPage] Selected plan details for debugging:', selectedPlanDetails);
      console.log('🔍 [DataCardPage] Available plan types:', availablePlanTypes);
      console.log(
        '🔍 [DataCardPage] Selected network name:',
        dataCardFetchApi.getNetworkName(networks, selectedNetwork)
      );

      // Make the purchase
      console.log('🚀 [DataCardPage] Making purchase request...');
      const response = await dataCardBuyApi.purchaseDataCardWeb(purchaseRequest);

      // Parse the response
      console.log('📝 [DataCardPage] Parsing purchase response...');
      const result = dataCardBuyApi.parseResponse(response);
      console.log('📊 [DataCardPage] Parsed result:', result);

      if (result.success) {
        console.log('✅ [DataCardPage] Purchase successful!');
        setResultType('success');
        setResultMessage(result.message);
        setPurchaseResult(response); // Store the full response for displaying details
        setResultDialog(true);
        // Clear form on success
        console.log('🧹 [DataCardPage] Clearing form data...');
        setCardName('');
        setSelectedNetwork('');
        setSelectedPlanType('');
        setSelectedPlanId('');
        setQuantity(1);
        setTransactionPin('');
      } else if (result.processing) {
        console.log('🔄 [DataCardPage] Purchase processing:', result.message);
        setResultType('processing');
        setResultMessage(result.message);
        setResultDialog(true);
        // Don't clear form on processing - user might want to check status
      } else {
        console.log('❌ [DataCardPage] Purchase failed:', result.message);
        setResultType('error');
        setResultMessage(result.message);
        setResultDialog(true);
        if (isInvalidTransactionPin(result.message)) {
          setTransactionPin('');
        }
      }
    } catch (err: any) {
      console.error('❌ [DataCardPage] Purchase failed with exception:', err);
      console.error('🔍 [DataCardPage] Exception details:', {
        message: err.message,
        status: err.response?.status,
        statusText: err.response?.statusText,
        data: err.response?.data,
      });

      // Get the error message from backend
      const errorMessage = err.response?.data?.message || 'Transaction failed. Please try again.';
      console.log('🔍 [DataCardPage] Backend error message:', errorMessage);
      console.log('🔍 [DataCardPage] Error message lowercase:', errorMessage.toLowerCase());

      // Check if it's a business logic error (should show to user)
      const businessLogicErrors = [
        'invalid transaction pin',
        'insufficient balance',
        'insufficient account',
        'kindly fund your wallet',
        'invalid quantity',
        'invalid card name',
        'transaction failed',
        'data card purchase failed',
        'invalid network',
        'service unavailable',
        'invalid plan type',
        'invalid mtn data card plan type', // Add specific error from logs
        'invalid glo data card plan type',
        'invalid airtel data card plan type',
        'invalid 9mobile data card plan type',
        'not avalaible now', // Fix typo in backend message
        'not available now',
        'data card not',
        'out of stock',
        'no stock available',
        'plan not found',
        'invalid plan',
        'plan type not supported',
      ];

      const isBusinessLogicError = businessLogicErrors.some((businessError) =>
        errorMessage.toLowerCase().includes(businessError)
      );

      console.log('🔍 [DataCardPage] Is business logic error?', isBusinessLogicError);
      console.log('🔍 [DataCardPage] Checking against business errors:', businessLogicErrors);

      if (isBusinessLogicError) {
        // Show error message to user for business logic errors
        console.log('💼 [DataCardPage] Business logic error - showing to user:', errorMessage);
        setResultType('error');
        setResultMessage(errorMessage);
        setResultDialog(true);
        if (isInvalidTransactionPin(errorMessage)) {
          setTransactionPin('');
        }
      } else if (err.response?.status === 401) {
        // Handle real authentication errors (401 only)
        console.log('🔐 [DataCardPage] Authentication error - redirecting to login');
        handleAuthError(err, 'DataCardPage Purchase');
        return; // Don't show error dialog, user will be redirected
      } else {
        // For 403 and other errors, show the actual error message to user
        console.log('⚠️ [DataCardPage] Other error - showing to user:', errorMessage);
        setResultType('error');
        setResultMessage(errorMessage);
        setResultDialog(true);
        if (isInvalidTransactionPin(errorMessage)) {
          setTransactionPin('');
        }
      }
    } finally {
      setLoading(false);
      console.log('🔄 [DataCardPage] Purchase loading state set to false');
    }
  };

  const handleTransactionPinChange = (value: string) => {
    setTransactionPin(value.replace(/\D/g, '').slice(0, 4));
  };

  const handleQuantityChange = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 3);
    if (digits === '') {
      setQuantity(1);
      return;
    }
    const num = Math.min(10, Math.max(1, parseInt(digits, 10) || 1));
    setQuantity(num);
  };

  // Show loading screen while networks are being fetched initially
  if (loadingNetworks && networks.length === 0) {
    return <LoadingScreen />;
  }

  return (
    <>
      <Helmet>
        <title>{general?.app_name ? `${general.app_name} - Buy Data Card` : 'Buy Data Card'}</title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'} sx={{ px: { xs: 1.5, sm: 2, md: 3 }, pb: 4 }}>
        <CustomBreadcrumbs
          heading="Buy Data Card"
          links={[
            { name: 'Dashboard', href: PATH_DASHBOARD.general.app },
            { name: 'Data Card' },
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
                  {/* Network Selection */}
                  <FormControl fullWidth>
                    <InputLabel shrink>Network</InputLabel>
                    <Select
                      value={selectedNetwork}
                      onChange={(e) => {
                        setSelectedNetwork(e.target.value);
                        setSelectedPlanType('');
                        setSelectedPlanId('');
                      }}
                      label="Network"
                      displayEmpty
                      notched
                      disabled={loadingNetworks}
                      renderValue={(value) => {
                        if (loadingNetworks) {
                          return (
                            <Typography component="span" sx={{ color: 'text.secondary' }}>
                              Loading networks...
                            </Typography>
                          );
                        }
                        if (!value) {
                          return (
                            <Typography component="span" sx={{ color: 'text.secondary' }}>
                              Choose a network
                            </Typography>
                          );
                        }
                        const network = networks.find((n) => n.plan_id === value);
                        return network?.network || String(value);
                      }}
                    >
                      <MenuItem value="" disabled>
                        {loadingNetworks ? 'Loading networks...' : 'Choose a network'}
                      </MenuItem>
                      {(() => {
                        if (!networks || networks.length === 0) {
                          return null;
                        }

                        const availableNetworks = networks.filter((n) => isNetworkDataCardEnabled(n));
                        const unavailableNetworks = networks.filter((n) => !isNetworkDataCardEnabled(n));
                        const menuItems: React.ReactNode[] = [];

                        availableNetworks.forEach((network, index) => {
                          menuItems.push(
                            <MenuItem key={network.plan_id || index} value={network.plan_id}>
                              {network.network}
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

                  {networks && networks.length > 0 && networks.filter((n) => isNetworkDataCardEnabled(n)).length === 0 && (
                    <Alert severity="warning">
                      <Typography variant="body2">
                        All data card services are currently unavailable. Please try again later.
                      </Typography>
                    </Alert>
                  )}

                  {/* Plan Type Selection */}
                  <FormControl
                    fullWidth
                    disabled={!selectedNetwork || loadingDataCardPlans}
                  >
                    <InputLabel shrink>Plan Type</InputLabel>
                    <Select
                      value={selectedPlanType}
                      onChange={(e) => {
                        setSelectedPlanType(e.target.value);
                        setSelectedPlanId('');
                      }}
                      label="Plan Type"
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
                        if (loadingDataCardPlans) {
                          return (
                            <Typography component="span" sx={{ color: 'text.secondary' }}>
                              Loading plan types...
                            </Typography>
                          );
                        }
                        if (!value) {
                          return (
                            <Typography component="span" sx={{ color: 'text.secondary' }}>
                              Choose a plan type
                            </Typography>
                          );
                        }
                        return String(value).toUpperCase();
                      }}
                    >
                      {selectedNetwork &&
                        (loadingDataCardPlans ? (
                          <MenuItem value="" disabled>
                            Loading plan types...
                          </MenuItem>
                        ) : availablePlanTypes.length === 0 ? (
                          <MenuItem value="" disabled>
                            No plan types available
                          </MenuItem>
                        ) : (
                          availablePlanTypes.map((planType, index) => (
                            <MenuItem key={index} value={planType}>
                              {planType.toUpperCase()}
                            </MenuItem>
                          ))
                        ))}
                    </Select>
                  </FormControl>

                  {/* Data Card Plan Selection */}
                  <FormControl
                    fullWidth
                    disabled={!selectedPlanType || filteredDataCardPlans.length === 0}
                  >
                    <InputLabel shrink>Data Card Plan</InputLabel>
                    <Select
                      value={selectedPlanId}
                      onChange={(e) => setSelectedPlanId(e.target.value)}
                      label="Data Card Plan"
                      displayEmpty
                      notched
                      renderValue={(value) => {
                        if (!selectedPlanType) {
                          return (
                            <Typography component="span" sx={{ color: 'text.disabled' }}>
                              Select a plan type first
                            </Typography>
                          );
                        }
                        if (!value) {
                          return (
                            <Typography component="span" sx={{ color: 'text.secondary' }}>
                              Choose a data card plan
                            </Typography>
                          );
                        }
                        const plan = filteredDataCardPlans.find((p) => p.plan_id === value);
                        return plan
                          ? `${plan.plan_name} - ${dataCardFetchApi.formatAmount(plan.amount)} (${plan.plan_day})`
                          : String(value);
                      }}
                    >
                      {selectedPlanType &&
                        (filteredDataCardPlans.length === 0 ? (
                          <MenuItem value="" disabled>
                            No plans available
                          </MenuItem>
                        ) : (
                          filteredDataCardPlans.map((plan, index) => (
                            <MenuItem key={plan.plan_id || index} value={plan.plan_id}>
                              {plan.plan_name} - {dataCardFetchApi.formatAmount(plan.amount)} (
                              {plan.plan_day})
                            </MenuItem>
                          ))
                        ))}
                    </Select>
                  </FormControl>

                  {/* Quantity */}
                  <TextField
                    fullWidth
                    label="Quantity"
                    value={quantity}
                    onChange={(e) => handleQuantityChange(e.target.value)}
                    placeholder="Enter quantity"
                    variant="outlined"
                    type="tel"
                    inputMode="numeric"
                    inputProps={{ min: 1, max: 10, inputMode: 'numeric', pattern: '[0-9]*' }}
                  />

                  {/* Card Name */}
                  <TextField
                    fullWidth
                    label="Card Name"
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value.slice(0, 200))}
                    placeholder="Enter custom card name"
                    variant="outlined"
                    inputProps={{ maxLength: 200 }}
                  />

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

                  {/* Purchase Button */}
                  <Button
                    variant="contained"
                    size="large"
                    onClick={handlePurchaseClick}
                    disabled={
                      !isDataCardEnabled ||
                      !selectedNetwork ||
                      !selectedPlanType ||
                      !selectedPlanId ||
                      !cardName ||
                      !transactionPin ||
                      loading ||
                      !localStorage.getItem('accessToken')
                    }
                    sx={{
                      py: 2,
                      bgcolor: !isDataCardEnabled ? 'grey.400' : 'primary.main',
                      '&:hover': {
                        bgcolor: !isDataCardEnabled ? 'grey.400' : 'primary.dark',
                      },
                    }}
                  >
                    {!isDataCardEnabled
                      ? 'Data Card Service Not Available'
                      : loading
                      ? 'Processing...'
                      : 'Purchase'}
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
        subtitle="Please review your data card details"
        rows={[
          {
            label: 'Network',
            value: dataCardFetchApi.getNetworkName(networks, selectedNetwork),
          },
          {
            label: 'Plan Type',
            value: selectedPlanType.toUpperCase(),
          },
          {
            label: 'Quantity',
            value: `${quantity} Card${quantity > 1 ? 's' : ''}`,
          },
          {
            label: 'Card Name',
            value: cardName,
          },
          {
            label: 'Plan Details',
            value: `${selectedPlanDetails?.plan_name || ''} - ${selectedPlanDetails?.plan_day || ''}`,
            fullWidth: true,
          },
          {
            label: 'Price per Card',
            value: selectedPlanDetails
              ? dataCardFetchApi.formatAmount(selectedPlanDetails.amount)
              : '₦0.00',
            fullWidth: true,
          },
        ]}
        amountLabel="Total Amount"
        amount={formatCurrency(totalAmount)}
      />

      <PurchaseResultDialog
        open={resultDialog}
        onClose={() => {
          setResultDialog(false);
          setPurchaseResult(null);
        }}
        type={resultType}
        message={resultMessage}
        subtitle={
          resultType === 'success'
            ? 'Your data card purchase has been completed'
            : resultType === 'processing'
            ? 'Your data card purchase is being processed'
            : 'There was an issue with your purchase'
        }
        details={
          purchaseResult
            ? {
                pin: purchaseResult.pin,
                serial: purchaseResult.serial,
                load_pin: purchaseResult.load_pin,
                check_balance: purchaseResult.check_balance,
                network: purchaseResult.network,
                amount: purchaseResult.amount,
                quantity: purchaseResult.quantity,
                quantityLabel: 'Card',
                transid: purchaseResult.transid,
                card_name: purchaseResult.card_name,
              }
            : null
        }
        formatAmount={(value) =>
          formatCurrency(typeof value === 'number' ? value : parseFloat(String(value).replace(/[^\d.]/g, '')) || 0)
        }
        onResetPin={() => {
          setResultDialog(false);
          setPurchaseResult(null);
          navigate(`${PATH_DASHBOARD.user.account}?tab=change_pin`);
        }}
        secondaryAction={
          resultType === 'success' && purchaseResult?.transid
            ? {
                label: 'View Receipt',
                onClick: () => {
                  const transid = purchaseResult.transid;
                  setResultDialog(false);
                  setPurchaseResult(null);
                  navigate(PATH_DASHBOARD.invoiceCard.successDataCard(transid));
                },
              }
            : undefined
        }
      />
    </>
  );
}
