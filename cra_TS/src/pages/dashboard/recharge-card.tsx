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
// services
import rechargeCardFetchApi, { Network, RechargeCardPlan } from '../../services/user/rechargeCardFetch';
import rechargeCardBuyApi from '../../services/user/rechargeCardBuy';

// hooks
import { useSettings } from '../../hooks/useSettings';
import { isOn } from '../../constants/statusFlags';
// routes
import { PATH_DASHBOARD } from '../../routes/paths';
// ----------------------------------------------------------------------

const isInvalidTransactionPin = (message: string) =>
  message.toLowerCase().includes('invalid transaction pin');

export default function RechargePinPage() {
  const { user } = useAuthContext();
  const { themeStretch } = useSettingsContext();
  const navigate = useNavigate();

  // Log component mount and user data
  useEffect(() => {
    console.log('🎯 [RechargePinPage] Component mounted');
    console.log('👤 [RechargePinPage] User data:', {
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
    console.log('👤 [RechargePinPage] User data updated:', {
      id: user?.id,
      username: user?.username,
      hasApiKey: !!user?.apikey,
      balance: user?.bal
    });
  }, [user]);

  // State management
  const [selectedNetwork, setSelectedNetwork] = useState('');
  const [selectedPlanId, setSelectedPlanId] = useState('');
  const [quantity, setQuantity] = useState<number | ''>('');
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
  const [rechargeCardPlans, setRechargeCardPlans] = useState<RechargeCardPlan[]>([]);
  const [loadingNetworks, setLoadingNetworks] = useState(false);
  const [loadingRechargeCardPlans, setLoadingRechargeCardPlans] = useState(false);

  const { general, settings } = useSettings();

  // Check if recharge card service is enabled
  // Handle both string and number values from API
  const isRechargePinEnabled = isOn(settings?.recharge_card);

  // Debug logging for settings
  useEffect(() => {
    console.log('🔧 [RechargePinPage] General settings:', general);
    console.log('🔧 [RechargePinPage] Main settings:', settings);
    console.log('🔧 [RechargePinPage] Recharge card setting value:', settings?.recharge_card);
    console.log('🔧 [RechargePinPage] Is recharge pin enabled:', isRechargePinEnabled);
  }, [general, settings, isRechargePinEnabled]);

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
  const selectedPlanDetails = rechargeCardPlans.find(plan => plan.plan_id === selectedPlanId);
  const selectedPlanAmount = selectedPlanDetails ? rechargeCardBuyApi.parseAmount(selectedPlanDetails.amount) : 0;
  const quantityNum = typeof quantity === 'number' ? quantity : 0;
  const totalAmount = selectedPlanAmount * quantityNum;

  // Load networks on component mount
  useEffect(() => {
    const loadNetworks = async () => {
      console.log('🚀 [RechargeCardPage] Loading networks on component mount...');
      setLoadingNetworks(true);
      try {
        const response = await rechargeCardFetchApi.getNetworks();
        console.log('✅ [RechargeCardPage] Networks loaded successfully:', response);
        
        // Show all networks - we'll handle disabled ones in the UI (like data page)
        setNetworks(response.network || []);
        console.log('🔍 [RechargeCardPage] Setting all networks (will handle disabled in UI):', response.network);
      } catch (err) {
        console.error('❌ [RechargeCardPage] Failed to load networks:', err);
        setError('Failed to load networks. Please refresh the page.');
      } finally {
        setLoadingNetworks(false);
        console.log('🔄 [RechargeCardPage] Networks loading state set to false');
      }
    };

    loadNetworks();
  }, []);

  // Load recharge card plans when network is selected
  useEffect(() => {
    const loadRechargeCardPlansForNetwork = async () => {
      if (!selectedNetwork) {
        console.log('⚠️ [RechargeCardPage] No network selected, clearing recharge card plans');
        setRechargeCardPlans([]);
        return;
      }

      const accessToken = localStorage.getItem('accessToken');
      if (!accessToken) {
        console.log('⚠️ [RechargeCardPage] No access token found for recharge card plans');
        setError('Access token not available. Please login again.');
        return;
      }

      console.log('🚀 [RechargeCardPage] Loading recharge card plans for selected network...');
      setLoadingRechargeCardPlans(true);
      
      try {
        // The API expects network plan_id, not network name
        // selectedNetwork is already the plan_id
        if (!selectedNetwork) {
          throw new Error('Invalid network selected');
        }
        
        console.log('🔍 [RechargeCardPage] Selected network plan_id:', selectedNetwork);
        
        // Pass network plan_id to the API (backend expects plan_id, not network name)
        const response = await rechargeCardFetchApi.getRechargeCardPlans(accessToken, selectedNetwork);
        console.log('✅ [RechargeCardPage] Recharge card plans loaded successfully:', response);
        console.log('📋 [RechargeCardPage] Plans:', response.plan);

        // Backend returns plans with: name, plan_id, amount
        // No need to filter by plan_type - just show all plans for the network
        setRechargeCardPlans(response.plan || []);
        setSelectedPlanId(''); // Reset selected plan when network changes
      } catch (err) {
        console.error('❌ [RechargeCardPage] Failed to load recharge card plans:', err);
        setError('Failed to load recharge card plans. Please try again.');
        setRechargeCardPlans([]);
      } finally {
        setLoadingRechargeCardPlans(false);
        console.log('🔄 [RechargeCardPage] Recharge card plans loading state set to false');
      }
    };

    if (selectedNetwork && networks.length > 0) {
      loadRechargeCardPlansForNetwork();
    }
  }, [selectedNetwork, networks]);

  // Handle purchase button click (show confirmation)
  const handlePurchaseClick = () => {
    setError('');
    setSuccess('');

    // Check if recharge pin service is enabled
    if (!isRechargePinEnabled) {
      setError('Recharge Pin service is not available now');
      return;
    }

    // Validation
    if (!selectedNetwork) {
      setError('Please select a network');
      return;
    }
    if (!selectedPlanId) {
      setError('Please select a recharge card plan');
      return;
    }
    const quantityNum = typeof quantity === 'number' ? quantity : 0;
    if (!rechargeCardBuyApi.validateQuantity(quantityNum)) {
      setError('Please enter a valid quantity (1-100)');
      return;
    }
    if (!rechargeCardBuyApi.validateCardName(cardName)) {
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
    if (!rechargeCardBuyApi.validateTransactionPin(transactionPin)) {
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
      const accessToken = localStorage.getItem('accessToken');

      if (!accessToken) {
        throw new Error('No access token found. Please login again.');
      }

      console.log('📋 [RechargePinPage] Formatting purchase request...');

      const quantityNum = typeof quantity === 'number' ? quantity : 0;
      const purchaseRequest = rechargeCardBuyApi.formatPurchaseRequest(
        selectedNetwork,
        selectedPlanId, // This is the plan_id which gets sent as plan_type
        quantityNum,
        cardName,
        transactionPin,
        accessToken
      );
      console.log('📦 [RechargePinPage] Purchase request formatted:', {
        ...purchaseRequest,
        token: purchaseRequest.token ? `${purchaseRequest.token.substring(0, 10)}...` : 'undefined',
        pin: purchaseRequest.pin ? '****' : 'undefined'
      });

      // Make the purchase
      console.log('🚀 [RechargePinPage] Making purchase request...');
      const response = await rechargeCardBuyApi.purchaseRechargeCardWeb(purchaseRequest);

      // Parse the response
      console.log('📝 [RechargePinPage] Parsing purchase response...');
      const result = rechargeCardBuyApi.parseResponse(response);
      console.log('📊 [RechargePinPage] Parsed result:', result);

      if (result.success) {
        console.log('✅ [RechargePinPage] Purchase successful!');
        setResultType('success');
        setResultMessage(result.message);
        setPurchaseResult(response);
        setResultDialog(true);
        // Clear form on success
        setCardName('');
        setSelectedNetwork('');
        setSelectedPlanId('');
        setQuantity('');
        setTransactionPin('');
      } else if (result.processing) {
        console.log('🔄 [RechargePinPage] Purchase processing:', result.message);
        setResultType('processing');
        setResultMessage(result.message);
        setResultDialog(true);
      } else {
        console.log('❌ [RechargePinPage] Purchase failed:', result.message);
        setResultType('error');
        setResultMessage(result.message);
        setResultDialog(true);
        if (isInvalidTransactionPin(result.message)) {
          setTransactionPin('');
        }
      }
    } catch (err: any) {
      console.error('❌ [RechargePinPage] Purchase failed with exception:', err);

      const errorMessage = err.response?.data?.message || 'Transaction failed. Please try again.';

      const businessLogicErrors = [
        'invalid transaction pin',
        'insufficient balance',
        'insufficient account',
        'kindly fund your wallet',
        'invalid quantity',
        'invalid card name',
        'transaction failed',
        'recharge card purchase failed',
        'recharge pin purchase failed',
        'invalid network',
        'service unavailable',
        'invalid plan type',
        'not available now',
        'recharge card not',
        'recharge pin not',
        'out of stock',
        'no stock available',
        'plan not found',
        'invalid plan',
        'plan type not supported'
      ];

      const isBusinessLogicError = businessLogicErrors.some(businessError =>
        errorMessage.toLowerCase().includes(businessError)
      );

      if (isBusinessLogicError) {
        setResultType('error');
        setResultMessage(errorMessage);
        setResultDialog(true);
        if (isInvalidTransactionPin(errorMessage)) {
          setTransactionPin('');
        }
      } else if (err.response?.status === 401) {
        handleAuthError(err, 'RechargePinPage Purchase');
        return;
      } else {
        setResultType('error');
        setResultMessage(errorMessage);
        setResultDialog(true);
        if (isInvalidTransactionPin(errorMessage)) {
          setTransactionPin('');
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const handleTransactionPinChange = (value: string) => {
    setTransactionPin(value.replace(/\D/g, '').slice(0, 4));
  };

  const handleQuantityChange = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 3);
    if (digits === '') {
      setQuantity('');
      return;
    }
    const num = Math.min(100, Math.max(0, parseInt(digits, 10) || 0));
    setQuantity(num);
  };

  // Show loading screen while networks are being fetched initially
  if (loadingNetworks && networks.length === 0) {
    return <LoadingScreen />;
  }

  return (
    <>
      <Helmet>
         <title>
          {general?.app_name ? `${general.app_name} - Buy Recharge Pin` : 'Buy Recharge Pin'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'} sx={{ px: { xs: 1.5, sm: 2, md: 3 }, pb: 4 }}>
        <CustomBreadcrumbs
          heading="Buy Recharge Pin"
          links={[
            { name: 'Dashboard', href: PATH_DASHBOARD.general.app },
            { name: 'Recharge Pin' },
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
                        const availableNetworks = networks.filter((n) => isOn(n.recharge_card));
                        const unavailableNetworks = networks.filter((n) => !isOn(n.recharge_card));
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

                  {/* Recharge Card Plan Selection */}
                  <FormControl
                    fullWidth
                    disabled={!selectedNetwork || loadingRechargeCardPlans}
                  >
                    <InputLabel shrink>Recharge Card Plan</InputLabel>
                    <Select
                      value={selectedPlanId}
                      onChange={(e) => setSelectedPlanId(e.target.value)}
                      label="Recharge Card Plan"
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
                        if (loadingRechargeCardPlans) {
                          return (
                            <Typography component="span" sx={{ color: 'text.secondary' }}>
                              Loading plans...
                            </Typography>
                          );
                        }
                        if (!value) {
                          return (
                            <Typography component="span" sx={{ color: 'text.secondary' }}>
                              Choose a recharge plan
                            </Typography>
                          );
                        }
                        const plan = rechargeCardPlans.find((p) => p.plan_id === value);
                        return plan?.name || String(value);
                      }}
                    >
                      {selectedNetwork &&
                        (loadingRechargeCardPlans ? (
                          <MenuItem value="" disabled>
                            Loading plans...
                          </MenuItem>
                        ) : rechargeCardPlans.length === 0 ? (
                          <MenuItem value="" disabled>
                            No plans available
                          </MenuItem>
                        ) : (
                          rechargeCardPlans.map((plan, index) => (
                            <MenuItem key={plan.plan_id || index} value={plan.plan_id}>
                              {plan.name}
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
                    inputProps={{ min: 1, max: 100, inputMode: 'numeric', pattern: '[0-9]*' }}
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
                      !isRechargePinEnabled ||
                      !selectedNetwork ||
                      !selectedPlanId ||
                      quantityNum === 0 ||
                      !cardName ||
                      !transactionPin ||
                      loading ||
                      !localStorage.getItem('accessToken')
                    }
                    sx={{
                      py: 2,
                      bgcolor: !isRechargePinEnabled ? 'grey.400' : 'primary.main',
                      '&:hover': {
                        bgcolor: !isRechargePinEnabled ? 'grey.400' : 'primary.dark',
                      },
                    }}
                  >
                    {!isRechargePinEnabled
                      ? 'Recharge Card Service Not Available'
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
        subtitle="Please review your recharge pin details"
        rows={[
          {
            label: 'Network',
            value: rechargeCardFetchApi.getNetworkName(networks, selectedNetwork),
          },
          {
            label: 'Quantity',
            value: `${quantityNum} Pin${quantityNum > 1 ? 's' : ''}`,
          },
          {
            label: 'Card Name',
            value: cardName,
          },
          {
            label: 'Plan Details',
            value: selectedPlanDetails?.name || '',
            fullWidth: true,
          },
          {
            label: 'Price per Pin',
            value: selectedPlanDetails
              ? rechargeCardFetchApi.formatAmount(selectedPlanDetails.amount)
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
            ? 'Your recharge pin purchase has been completed'
            : resultType === 'processing'
            ? 'Your recharge pin purchase is being processed'
            : 'There was an issue with your purchase'
        }
        details={
          purchaseResult
            ? {
                pin: purchaseResult.pin,
                serial: purchaseResult.serial,
                load_pin: purchaseResult.load_pin,
                network: purchaseResult.network,
                amount: purchaseResult.amount,
                quantity: purchaseResult.quantity,
                quantityLabel: 'Pin',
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
          resultType === 'success' && purchaseResult
            ? {
                label: 'View Receipt',
                onClick: () => {
                  if (purchaseResult.transid) {
                    const transid = purchaseResult.transid;
                    setResultDialog(false);
                    setPurchaseResult(null);
                    navigate(PATH_DASHBOARD.rechargeCard.successRechargeCard(transid));
                    return;
                  }
                  const params = new URLSearchParams({
                    pin: purchaseResult.pin || '',
                    serial: purchaseResult.serial || '',
                    network: purchaseResult.network || '',
                    amount: purchaseResult.amount || '',
                    transid: purchaseResult.transid || '',
                    load_pin: purchaseResult.load_pin || '*311*PIN#',
                    card_name: purchaseResult.card_name || '',
                    date: new Date().toISOString(),
                  });
                  setResultDialog(false);
                  setPurchaseResult(null);
                  navigate(`${PATH_DASHBOARD.rechargeCard.receipt}?${params.toString()}`);
                },
              }
            : undefined
        }
      />
    </>
  );
}

