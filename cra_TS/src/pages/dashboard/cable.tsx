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
  FormControlLabel,
  Switch,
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
import cableFetchApi, { CableProvider, CablePlan } from '../../services/user/cableFetch';
import cableBuyApi from '../../services/user/cableBuy';
// hooks
import { useSettings } from '../../hooks/useSettings';

// ----------------------------------------------------------------------

const isInvalidTransactionPin = (message: string) =>
  message.toLowerCase().includes('invalid transaction pin');

export default function CablePage() {
  const { user } = useAuthContext();
  const navigate = useNavigate();
  const { themeStretch } = useSettingsContext();
  const { general } = useSettings();

  // State management
  const [allCablePlans, setAllCablePlans] = useState<CableProvider[]>([]);
  const [cableLocks, setCableLocks] = useState<any>(null);
  const [selectedProvider, setSelectedProvider] = useState<string>('');
  const [selectedPlan, setSelectedPlan] = useState<string>('');
  const [iuc, setIuc] = useState<string>('');
  const [customerName, setCustomerName] = useState<string>('');
  const [transactionPin, setTransactionPin] = useState<string>('');
  const [bypassIuc, setBypassIuc] = useState<boolean>(false);
  const [charges, setCharges] = useState(0);
  const [isDiscount, setIsDiscount] = useState(false);
  const [totalAmount, setTotalAmount] = useState(0);
  const [discountMessage, setDiscountMessage] = useState<string | null>(null);
  const [loadingCharges, setLoadingCharges] = useState(false);

  // Loading states
  const [loadingProviders, setLoadingProviders] = useState<boolean>(true);
  const [loadingPlans, setLoadingPlans] = useState<boolean>(false);
  const [validatingIuc, setValidatingIuc] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

  // Dialog states
  const [confirmDialog, setConfirmDialog] = useState<boolean>(false);
  const [resultDialog, setResultDialog] = useState<boolean>(false);
  const [resultType, setResultType] = useState<'success' | 'error' | 'processing'>('success');
  const [resultMessage, setResultMessage] = useState<string>('');

  // Error and success states
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');

  console.log('🔌 [CablePage] Component mounted');
  console.log('👤 [CablePage] User data:', {
    id: user?.id,
    username: user?.username,
    name: user?.name,
    hasApiKey: !!user?.apikey,
    balance: user?.bal
  });



  // Helper function to get unique cable providers (filtered by locks)
  const getUniqueProviders = () => {
    if (!allCablePlans || allCablePlans.length === 0) {
      return [];
    }
    const uniqueProviders = allCablePlans.reduce((acc: string[], plan) => {
      if (plan && plan.cable_name && !acc.includes(plan.cable_name)) {
        // Check if this provider is locked
        const isLocked = cableFetchApi.isCableLocked(cableLocks, plan.cable_name);
        if (!isLocked) {
          acc.push(plan.cable_name);
        } else {
          console.log(`🔒 [CablePage] ${plan.cable_name} is locked, excluding from providers list`);
        }
      }
      return acc;
    }, []);
    return uniqueProviders;
  };

  // Helper function to get plans for selected provider
  const getPlansForProvider = (providerName: string) => {
    if (!allCablePlans || allCablePlans.length === 0 || !providerName) {
      return [];
    }
    return allCablePlans.filter(plan => plan && plan.cable_name === providerName);
  };

  // Helper function to get selected plan details
  const getSelectedPlanDetails = () => {
    if (!selectedPlan || !allCablePlans || allCablePlans.length === 0) return null;
    return allCablePlans.find(plan => plan && plan.plan_id && plan.plan_id.toString() === selectedPlan);
  };

  // Helper function to get selected provider details
  const getSelectedProviderDetails = () => {
    if (!selectedProvider) return null;
    return { cable_name: selectedProvider };
  };

  // Load all cable plans and locks on component mount
  useEffect(() => {
    loadAllCablePlans();
    loadCableLocks();
  }, []);

  // Fetch charges when plan is selected
  useEffect(() => {
    if (selectedPlan) {
      fetchCableCharges(selectedPlan);
    } else {
      setCharges(0);
      setIsDiscount(false);
      setTotalAmount(0);
      setDiscountMessage(null);
    }
  }, [selectedPlan]);

  // Remove automatic IUC validation - user will click Verify button instead

  const loadCableLocks = async () => {
    try {
      console.log('🔒 [CablePage] Loading cable locks...');
      const response = await cableFetchApi.getCableLocks();
      
      if (response.status === 'success' && response.cable) {
        console.log('✅ [CablePage] Cable locks loaded successfully:', response.cable);
        setCableLocks(response);
      } else {
        console.log('⚠️ [CablePage] No cable locks data available');
        setCableLocks(null);
      }
    } catch (error: any) {
      console.error('❌ [CablePage] Failed to load cable locks:', error);
      setCableLocks(null);
    }
  };

  const loadAllCablePlans = async () => {
    try {
      console.log('🔌 [CablePage] Loading all cable plans...');
      setLoadingProviders(true);
      setError('');

      const response = await cableFetchApi.getCableProviders();

      if (response.status === 'success' && response.plan) {
       // console.log('✅ [CablePage] All cable plans loaded successfully:', response);
        setAllCablePlans(response.plan);
      } else {
      //  console.log('⚠️ [CablePage] No cable plans found or invalid response');
        setError('No cable plans available');
      }
    } catch (error: any) {
      console.error('❌ [CablePage] Failed to load cable plans:', error);
      setError('Failed to load cable plans. Please try again.');
      handleAuthError(error, 'CablePage.loadAllCablePlans');
    } finally {
      setLoadingProviders(false);
    }
  };

  // Fetch cable charges for selected plan
  const fetchCableCharges = async (planId: string) => {
    try {
      console.log('💰 [CablePage] Fetching charges for plan:', planId);
      setLoadingCharges(true);

      const response = await cableFetchApi.getCableCharges(planId);

      if (response.status === 'suucess' || response.status === 'success' || response.status === 'sucess') {
        setCharges(response.charges || 0);
        // Handle both string and number for is_discount (1, "1", true, etc.)
        const discountValue = response.is_discount as any;
        // eslint-disable-next-line eqeqeq
        setIsDiscount(discountValue == 1 || discountValue == '1' || discountValue === true);
        setTotalAmount(response.total_amount || 0);
        setDiscountMessage(response.discount_message || null);
        console.log('✅ [CablePage] Charges fetched:', response);
      } else {
        setCharges(0);
        setIsDiscount(false);
        setTotalAmount(0);
        setDiscountMessage(null);
        console.log('⚠️ [CablePage] No charges returned');
      }
    } catch (error: any) {
      console.error('❌ [CablePage] Failed to fetch charges:', error);
      setCharges(0);
      setIsDiscount(false);
      setTotalAmount(0);
      setDiscountMessage(null);
    } finally {
      setLoadingCharges(false);
    }
  };



  const validateIUC = async () => {
    try {
      console.log('🔍 [CablePage] Validating IUC:', iuc);
      setValidatingIuc(true);
      setCustomerName('');

      // Use the selected provider name (GOTV, DSTV, STARTIME) for validation
      if (!selectedProvider) {
        throw new Error('No provider selected');
      }

      console.log('🔍 [CablePage] Selected provider for validation:', selectedProvider);

      const response = await cableFetchApi.validateIUC(iuc, selectedProvider);

      console.log('📦 [CablePage] Full validation response:', response);

      // Handle different response formats
      if (response) {
        if (response.status === 'success' && response.name) {
          // Backend format: {status: 'success', name: 'CUSTOMER NAME'}
          console.log('✅ [CablePage] IUC validation successful:', response.name);
          setCustomerName(response.name);
        } else if (response.name) {
          // API format: {name: 'CUSTOMER NAME'}
          console.log('✅ [CablePage] IUC validation successful (API format):', response.name);
          setCustomerName(response.name);
        } else if (response.status === 'success') {
          // Success but no customer name - use placeholder
          console.log('✅ [CablePage] IUC verified but no customer name returned');
          setCustomerName('Customer Name Verified');
        } else {
          console.log('⚠️ [CablePage] IUC validation failed:', response);
          setCustomerName('');
          throw new Error(response.message || 'Invalid IUC number');
        }
      } else {
        console.log('❌ [CablePage] No response from validation service');
        setCustomerName('');
        throw new Error('No response from validation service');
      }
    } catch (error: any) {
      console.error('❌ [CablePage] IUC validation error:', error);
      setCustomerName('');
      // Re-throw the error so it can be handled by handleVerifyClick
      throw error;
    } finally {
      setValidatingIuc(false);
    }
  };

  // Handle verify button click (validate IUC and show confirmation dialog)
  const handleVerifyClick = async () => {
    console.log('� [CablePage] Verify button clicked');

    // Clear any previous messages
    setError('');
    setSuccess('');

    // Validate IUC first if not bypassed
    if (!bypassIuc && iuc && selectedProvider && cableFetchApi.validateIUCFormat(iuc)) {
      console.log('🔍 [CablePage] Validating IUC...');
      setValidatingIuc(true);
      try {
        await validateIUC();
        console.log('✅ [CablePage] IUC validation successful');
        // Don't show popup - verification details are now shown in the form
      } catch (error: any) {
        console.error('❌ [CablePage] IUC validation failed:', error);

        // Show error popup for IUC validation failures
        const errorMessage = error.message || 'IUC validation failed. Please check your IUC number.';
        console.log('🚨 [CablePage] Showing IUC validation error to user:', errorMessage);

        setResultType('error');
        setResultMessage(errorMessage);
        setResultDialog(true);

        console.log('🔍 [CablePage] Dialog state after IUC error:', {
          resultDialog: true,
          resultType: 'error',
          resultMessage: errorMessage
        });

        // Don't set error alert - we're using the dialog instead
      } finally {
        setValidatingIuc(false);
      }
    } else if (bypassIuc) {
      // If bypassing IUC, set a dummy customer name to show the form fields
      setCustomerName('Customer Name (Bypassed)');
    }
  };





  const handlePurchase = async () => {
    try {
      console.log('🔌 [CablePage] Starting cable purchase...');
      setLoading(true);
      setError('');

      const providerDetails = getSelectedProviderDetails();
      const planDetails = getSelectedPlanDetails();

      if (!providerDetails || !planDetails) {
        setError('Please select a valid provider and plan');
        return;
      }

      // Get user token
      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        setError('Authentication token not found. Please login again.');
        return;
      }

      // Map provider name to cable ID (GOTV=1, DSTV=2, STARTIME=3)
      const cableProviderIds: { [key: string]: string } = {
        'GOTV': '1',
        'DSTV': '2',
        'STARTIME': '3'
      };

      const cableId = cableProviderIds[providerDetails.cable_name];
      if (!cableId) {
        setError('Invalid cable provider selected');
        return;
      }

      const purchaseData = {
        cable: cableId,                    // Provider ID (1, 2, 3)
        cable_plan: planDetails.plan_id.toString(), // Plan ID as string
        iuc: iuc,                          // IUC number
        bypass: bypassIuc,                 // Bypass IUC validation
        token: userToken,                  // User authentication token
        pin: transactionPin                // Transaction PIN
      };

      console.log('🔍 [CablePage] Purchase data details:', {
        cable: purchaseData.cable,
        cable_plan: purchaseData.cable_plan,
        iuc: purchaseData.iuc,
        bypass: purchaseData.bypass,
        token: purchaseData.token ? `${purchaseData.token.substring(0, 10)}...` : 'undefined',
        pin: '****',
        planDetails: planDetails,
        providerDetails: providerDetails
      });

      console.log('🔍 [CablePage] Plan details structure:', planDetails);
      console.log('🔍 [CablePage] Available plan fields:', Object.keys(planDetails || {}));

      // Validate purchase data
      const validation = cableBuyApi.validatePurchaseData(purchaseData);
      if (!validation.isValid) {
        setError(validation.errors.join(', '));
        return;
      }

      console.log('🚀 [CablePage] Sending purchase request...');
      const response = await cableBuyApi.purchaseCable(purchaseData);
      const result = cableBuyApi.parseResponse(response);

      if (result.success) {
        console.log('✅ [CablePage] Purchase successful!');
        setResultType('success');
        setResultMessage(result.message);
        setResultDialog(true);
        // Clear form on success
        console.log('🧹 [CablePage] Clearing form data...');
        setSelectedProvider('');
        setSelectedPlan('');
        setIuc('');
        setCustomerName('');
        setTransactionPin('');
      } else if (result.processing) {
        console.log('🔄 [CablePage] Purchase processing:', result.message);
        setResultType('processing');
        setResultMessage(result.message);
        setResultDialog(true);
        // Don't clear form on processing - user might want to check status
      } else {
        console.log('❌ [CablePage] Purchase failed:', result.message);
        setResultType('error');
        setResultMessage(result.message);
        setResultDialog(true);
        if (isInvalidTransactionPin(result.message)) {
          setTransactionPin('');
        }
      }
    } catch (error: any) {
      console.error('❌ [CablePage] Purchase error:', error);
      console.error('🔍 [CablePage] Error details:', {
        message: error.message,
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data
      });

      // Get the error message from backend
      const errorMessage = error.response?.data?.message || 'Purchase failed. Please try again.';

      // Check if it's a business logic error (should show to user)
      const businessLogicErrors = [
        'invalid transaction pin',
        'insufficient balance',
        'insufficient account',  // Add this to catch "Insufficient Account" messages
        'kindly fund your wallet', // Add this to catch fund wallet messages
        'invalid iuc number',
        'invalid amount',
        'transaction failed',
        'cable verification failed',
        'invalid cable',
        'service unavailable'
      ];

      const isBusinessLogicError = businessLogicErrors.some(businessError =>
        errorMessage.toLowerCase().includes(businessError)
      );

      if (isBusinessLogicError) {
        // Show error message to user for business logic errors
        console.log('💼 [CablePage] Business logic error - showing to user:', errorMessage);
        setResultType('error');
        setResultMessage(errorMessage);
        setResultDialog(true);
        if (isInvalidTransactionPin(errorMessage)) {
          setTransactionPin('');
        }
      } else if (error.response?.status === 401 || error.response?.status === 403) {
        // Handle real authentication errors
        handleAuthError(error, 'CablePage.handlePurchase');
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
    }
  };

  const handleIucChange = (value: string) => {
    setIuc(value.replace(/\D/g, '').slice(0, 15));
    setCustomerName('');
  };

  const handleTransactionPinChange = (value: string) => {
    setTransactionPin(value.replace(/\D/g, '').slice(0, 4));
  };

  // Show loading screen while cable providers are being fetched initially
  if (loadingProviders && (!allCablePlans || allCablePlans.length === 0)) {
    return <LoadingScreen />;
  }

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - Buy Cable` : 'Buy Cable Subscriptions'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'} sx={{ px: { xs: 1.5, sm: 2, md: 3 }, pb: 4 }}>
        <CustomBreadcrumbs
          heading="Buy Cable"
          links={[
            { name: 'Dashboard', href: PATH_DASHBOARD.general.app },
            { name: 'Cable' },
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
                  {/* Cable Provider Selection */}
                  <FormControl fullWidth>
                    <InputLabel shrink>Cable Provider</InputLabel>
                    <Select
                      value={selectedProvider}
                      onChange={(e) => {
                        console.log('🔄 [CablePage] Provider selected:', e.target.value);
                        setSelectedProvider(e.target.value);
                        setSelectedPlan('');
                        setIuc('');
                        setCustomerName('');
                      }}
                      label="Cable Provider"
                      displayEmpty
                      notched
                      disabled={loadingProviders}
                      renderValue={(value) => {
                        if (loadingProviders) {
                          return (
                            <Typography component="span" sx={{ color: 'text.secondary' }}>
                              Loading providers...
                            </Typography>
                          );
                        }
                        if (!value) {
                          return (
                            <Typography component="span" sx={{ color: 'text.secondary' }}>
                              Choose a provider
                            </Typography>
                          );
                        }
                        return String(value);
                      }}
                    >
                      <MenuItem value="" disabled>
                        {loadingProviders ? 'Loading providers...' : 'Choose a provider'}
                      </MenuItem>
                      {(() => {
                        if (!allCablePlans || allCablePlans.length === 0) {
                          return null;
                        }

                        const uniqueProviders = getUniqueProviders();
                        return uniqueProviders.map((providerName, index) => (
                          <MenuItem key={providerName || index} value={providerName}>
                            {providerName}
                          </MenuItem>
                        ));
                      })()}

                      {/* Show locked providers at the bottom */}
                      {cableLocks && allCablePlans && allCablePlans.length > 0 && (() => {
                        const allProviders = allCablePlans.reduce((acc: string[], plan) => {
                          if (plan && plan.cable_name && !acc.includes(plan.cable_name)) {
                            acc.push(plan.cable_name);
                          }
                          return acc;
                        }, []);

                        const lockedProviders = allProviders.filter((provider) =>
                          cableFetchApi.isCableLocked(cableLocks, provider)
                        );

                        if (lockedProviders.length > 0) {
                          return (
                            <>
                              <MenuItem disabled sx={{ borderTop: '1px solid #e0e0e0', mt: 1 }}>
                                <Typography variant="caption" color="text.secondary">
                                  Temporarily unavailable
                                </Typography>
                              </MenuItem>
                              {lockedProviders.map((providerName) => (
                                <MenuItem key={`locked-${providerName}`} disabled>
                                  <Typography variant="body2" color="text.secondary">
                                    {providerName}
                                  </Typography>
                                </MenuItem>
                              ))}
                            </>
                          );
                        }
                        return null;
                      })()}
                    </Select>
                  </FormControl>

                  {/* Show message if all providers are locked */}
                  {cableLocks && allCablePlans && allCablePlans.length > 0 && getUniqueProviders().length === 0 && (
                    <Alert severity="warning">
                      <Typography variant="body2">
                        All cable services are currently unavailable. Please try again later.
                      </Typography>
                    </Alert>
                  )}

                  {/* Cable Plan Selection */}
                  <FormControl fullWidth disabled={!selectedProvider}>
                    <InputLabel shrink>Cable Plan</InputLabel>
                    <Select
                      value={selectedPlan}
                      onChange={(e) => {
                        console.log('🔄 [CablePage] Plan selected:', e.target.value);
                        setSelectedPlan(e.target.value);
                        setCustomerName('');
                      }}
                      label="Cable Plan"
                      displayEmpty
                      notched
                      renderValue={(value) => {
                        if (!selectedProvider) {
                          return (
                            <Typography component="span" sx={{ color: 'text.disabled' }}>
                              Select a provider first
                            </Typography>
                          );
                        }
                        if (!value) {
                          return (
                            <Typography component="span" sx={{ color: 'text.secondary' }}>
                              Choose a cable plan
                            </Typography>
                          );
                        }
                        const plan = getSelectedPlanDetails();
                        return plan
                          ? `${plan.plan_name} - ₦${plan.plan_price}`
                          : String(value);
                      }}
                    >
                      {selectedProvider &&
                        (() => {
                          const plansForProvider = getPlansForProvider(selectedProvider);
                          if (plansForProvider.length === 0) {
                            return (
                              <MenuItem value="" disabled>
                                No plans available
                              </MenuItem>
                            );
                          }
                          return plansForProvider.map((plan, index) => (
                            <MenuItem key={plan.plan_id || index} value={plan.plan_id.toString()}>
                              {plan.plan_name} - ₦{plan.plan_price}
                            </MenuItem>
                          ));
                        })()}
                    </Select>
                    <Typography variant="caption" sx={{ mt: 0.75, ml: 1.5, color: 'text.secondary' }}>
                      {!selectedProvider
                        ? 'Select a provider first'
                        : !selectedPlan
                        ? 'Choose a plan'
                        : ' '}
                    </Typography>
                  </FormControl>

                  {/* IUC/Smart Card Number */}
                  <TextField
                    fullWidth
                    label="IUC Number"
                    value={iuc}
                    onChange={(e) => handleIucChange(e.target.value)}
                    placeholder="Enter IUC / smartcard number"
                    variant="outlined"
                    disabled={!selectedProvider}
                    type="tel"
                    inputMode="numeric"
                    inputProps={{
                      maxLength: 15,
                      inputMode: 'numeric',
                      pattern: '[0-9]*',
                    }}
                    helperText={
                      !selectedProvider
                        ? 'Select a provider first'
                        : 'Enter 8-15 digit IUC / smartcard number'
                    }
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

                  {/* Show verification results after successful verification */}
                  {customerName && (
                    <>
                      {/* Amount */}
                      <TextField
                        fullWidth
                        label="Amount"
                        value={
                          getSelectedPlanDetails()
                            ? `₦${getSelectedPlanDetails()!.plan_price || '0.00'}`
                            : '₦0.00'
                        }
                        variant="outlined"
                        disabled
                        sx={{
                          '& .MuiInputBase-input.Mui-disabled': {
                            WebkitTextFillColor: '#1976d2',
                            fontWeight: 600,
                          },
                        }}
                      />

                      {/* Charges/Discount */}
                      <TextField
                        fullWidth
                        label={isDiscount ? 'Discount' : 'Service Charge'}
                        value={loadingCharges ? 'Calculating...' : `₦${Number(charges || 0).toFixed(2)}`}
                        variant="outlined"
                        disabled
                        sx={{
                          '& .MuiInputBase-input.Mui-disabled': {
                            WebkitTextFillColor: isDiscount ? '#2e7d32' : '#1976d2',
                            fontWeight: 600,
                          },
                        }}
                      />

                      {/* Discount Message */}
                      {!loadingCharges && isDiscount && discountMessage && charges > 0 && (
                        <Alert severity="success" icon={<span>🎉</span>}>
                          <Typography variant="body2" fontWeight="medium">
                            {discountMessage}
                          </Typography>
                        </Alert>
                      )}

                      {/* Customer Name */}
                      <TextField
                        fullWidth
                        label="Customer name"
                        value={customerName}
                        variant="outlined"
                        disabled
                        sx={{
                          '& .MuiInputBase-input.Mui-disabled': {
                            WebkitTextFillColor: '#2e7d32',
                            fontWeight: 600,
                          },
                        }}
                      />
                    </>
                  )}

                  {/* Bypass IUC Toggle */}
                  <FormControlLabel
                    control={
                      <Switch
                        checked={bypassIuc}
                        onChange={(e) => setBypassIuc(e.target.checked)}
                        color="primary"
                      />
                    }
                    label="Bypass IUC Validation"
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

                  {/* Verify/Buy Button */}
                  {!customerName ? (
                    <Button
                      variant="contained"
                      size="large"
                      onClick={handleVerifyClick}
                      disabled={
                        !selectedProvider ||
                        !selectedPlan ||
                        !iuc ||
                        !transactionPin ||
                        validatingIuc ||
                        !localStorage.getItem('accessToken')
                      }
                      sx={{
                        py: 2,
                        bgcolor: 'primary.main',
                        color: 'white',
                        fontWeight: 600,
                        '&:hover': {
                          bgcolor: 'primary.dark',
                        },
                      }}
                    >
                      {validatingIuc ? 'Verifying...' : 'Verify IUC Number'}
                    </Button>
                  ) : (
                    <Button
                      variant="contained"
                      size="large"
                      onClick={handlePurchase}
                      disabled={loading || !transactionPin || !localStorage.getItem('accessToken')}
                      sx={{
                        py: 2,
                        bgcolor: 'primary.main',
                        color: 'white',
                        fontWeight: 600,
                        '&:hover': {
                          bgcolor: 'primary.dark',
                        },
                      }}
                    >
                      {loading ? 'Processing...' : 'Purchase'}
                    </Button>
                  )}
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
        subtitle="Review your cable details"
        rows={[
          { label: 'Provider', value: selectedProvider },
          { label: 'Plan', value: getSelectedPlanDetails()?.plan_name },
          { label: 'IUC', value: iuc },
          { label: 'Charges', value: '₦100.00' },
          ...(customerName
            ? [{ label: 'Customer', value: customerName, fullWidth: true as const }]
            : []),
        ]}
        amountLabel="Amount"
        amount={
          getSelectedPlanDetails()
            ? `₦${getSelectedPlanDetails()!.plan_price || '0.00'}`
            : '₦0.00'
        }
      />

      <PurchaseResultDialog
        open={resultDialog}
        onClose={() => setResultDialog(false)}
        type={resultType}
        message={resultMessage}
        title={
          resultType === 'success'
            ? 'Subscription Successful'
            : resultType === 'processing'
            ? 'Subscription Processing'
            : 'Subscription Failed'
        }
        subtitle={
          resultType === 'success'
            ? 'Your cable subscription has been completed'
            : resultType === 'processing'
            ? 'Your cable subscription is being processed'
            : 'There was an issue with your subscription'
        }
        onResetPin={() => {
          setResultDialog(false);
          navigate(`${PATH_DASHBOARD.user.account}?tab=change_pin`);
        }}
      />
    </>
  );
}

// ----------------------------------------------------------------------

// React layout is handled by route configuration  dasboard
