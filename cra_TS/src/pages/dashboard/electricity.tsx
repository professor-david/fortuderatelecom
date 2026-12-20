// react
import { Helmet } from 'react-helmet-async';
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
// @mui
import {
  Container,
  Typography,
  Grid,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  Stack,
  Alert,
  Card,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControlLabel,
  Switch,
} from '@mui/material';
// react-icons
import {
  HiOutlineBolt,
  HiOutlineCheckCircle,
  HiOutlineXCircle,
  HiOutlineClock,
} from 'react-icons/hi2';
// auth
import { useAuthContext } from '../../auth/useAuthContext';
// hooks
import { useSettings } from '../../hooks/useSettings';
import { useSettingsContext } from '../../components/settings';
import LoadingScreen from '../../components/loading-screen';
import ConfirmDialog from '../../components/confirm-dialog';
import CustomBreadcrumbs from '../../components/custom-breadcrumbs';
// routes
import { PATH_DASHBOARD } from '../../routes/paths';
// utils
import { handleAuthError } from '../../auth/utils';
// services
import electricityBuyApi from '../../services/user/electricityBuy';
import electricityFetchApi from '../../services/user/electricityFetch';

// ----------------------------------------------------------------------

const isInvalidTransactionPin = (message: string) =>
  message.toLowerCase().includes('invalid transaction pin');

export default function ElectricityPage() {
  const { user } = useAuthContext();
  const navigate = useNavigate();
  const { general } = useSettings();
  const { themeStretch } = useSettingsContext();

  // Form states
  const [selectedDisco, setSelectedDisco] = useState('');
  const [meterNumber, setMeterNumber] = useState('');
  const [meterType, setMeterType] = useState('');
  const [amount, setAmount] = useState('');
  const [charges, setCharges] = useState(0);
  const [loadingCharges, setLoadingCharges] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [transactionPin, setTransactionPin] = useState('');
  const [bypassValidation, setBypassValidation] = useState(false);
  const [isDiscount, setIsDiscount] = useState(false);
  const [totalAmount, setTotalAmount] = useState(0);
  const [discountMessage, setDiscountMessage] = useState<string | null>(null);

  // UI states
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState(false);
  const [resultDialog, setResultDialog] = useState(false);
  const [resultType, setResultType] = useState<'success' | 'error' | 'processing'>('success');
  const [resultMessage, setResultMessage] = useState('');

  // Data states
  const [discoList, setDiscoList] = useState<any[]>([]);
  const [loadingDiscos, setLoadingDiscos] = useState(true);

  // User balance
  const walletBalance = parseFloat(user?.bal?.replace(/,/g, '') || '0');

  // Load disco list on component mount
  useEffect(() => {
    loadDiscoList();
  }, []);

  // Fetch charges when amount changes
  useEffect(() => {
    if (amount && parseFloat(amount) >= 100) {
      fetchCharges(parseFloat(amount));
    } else {
      setCharges(0);
    }
  }, [amount]);

  const loadDiscoList = async () => {
    try {
      console.log('🔌 [ElectricityPage] Loading disco list...');
      setLoadingDiscos(true);

      const response = await electricityFetchApi.getDiscoProviders();
      const activeDiscos = electricityFetchApi.getActiveDiscoProviders(response.bill);
      const sortedDiscos = electricityFetchApi.sortDiscoProviders(activeDiscos);

      setDiscoList(sortedDiscos);
      console.log('✅ [ElectricityPage] Disco list loaded:', sortedDiscos.length, 'discos');
    } catch (error) {
      console.error('❌ [ElectricityPage] Failed to load disco list:', error);
      setError('Failed to load electricity providers');
      setDiscoList([]);
    } finally {
      setLoadingDiscos(false);
    }
  };

  // Fetch charges for amount
  const fetchCharges = async (amount: number) => {
    try {
      console.log('💰 [ElectricityPage] Fetching charges for amount:', amount);
      setLoadingCharges(true);

      const response = await electricityFetchApi.getElectricityCharges(amount);

      if (response.status === 'suucess' || response.status === 'success' || response.status === 'sucess') { // Handle backend typos
        setCharges(response.charges || 0);
        // Handle both string and number for is_discount (1, "1", true, etc.)
        const discountValue = response.is_discount as any;
        // eslint-disable-next-line eqeqeq
        setIsDiscount(discountValue == 1 || discountValue == '1' || discountValue === true);
        setTotalAmount(response.total_amount || amount);
        setDiscountMessage(response.discount_message || null);
        console.log('✅ [ElectricityPage] Charges fetched:', response);
      } else {
        setCharges(0);
        setIsDiscount(false);
        setTotalAmount(amount);
        setDiscountMessage(null);
        console.log('⚠️ [ElectricityPage] No charges returned');
      }
    } catch (error: any) {
      console.error('❌ [ElectricityPage] Failed to fetch charges:', error);
      setCharges(0);
      setIsDiscount(false);
      setTotalAmount(amount);
      setDiscountMessage(null);
    } finally {
      setLoadingCharges(false);
    }
  };

  // Validate meter number
  const validateMeterNumber = async () => {
    if (!selectedDisco || !meterNumber || !meterType) {
      setError('Please select disco, enter meter number and select meter type');
      return;
    }

    if (!electricityFetchApi.validateMeterNumberFormat(meterNumber)) {
      setError('Please enter a valid meter number (8-20 digits)');
      return;
    }

    if (!electricityFetchApi.validateMeterType(meterType)) {
      setError('Please select a valid meter type');
      return;
    }

    try {
      console.log('🔍 [ElectricityPage] Validating meter number...');
      setVerifying(true);
      setError('');
      setCustomerName('');

      const response = await electricityFetchApi.validateMeterNumber(meterNumber, selectedDisco, meterType);

      const result = electricityFetchApi.parseValidationResponse(response);

      if (result.success && result.customerName) {
        setCustomerName(result.customerName);
        setSuccess(result.message);
        console.log('✅ [ElectricityPage] Meter validation successful:', result.customerName);
      } else {
        setError(result.message);
      }
    } catch (error: any) {
      console.error('❌ [ElectricityPage] Meter validation failed:', error);
      const errorMessage = error.response?.data?.message || 'Failed to validate meter number. Please check and try again.';
      setError(errorMessage);
      setCustomerName('');
    } finally {
      setVerifying(false);
    }
  };

  // Handle purchase button click (show confirmation)
  const handlePurchaseClick = () => {
    setError('');
    setSuccess('');

    // Validation
    if (!selectedDisco) {
      setError('Please select electricity provider');
      return;
    }
    if (!meterNumber) {
      setError('Please enter meter number');
      return;
    }
    if (!meterType) {
      setError('Please select meter type');
      return;
    }
    if (!electricityBuyApi.validateAmount(parseFloat(amount))) {
      setError('Amount must be between ₦100 and ₦50,000');
      return;
    }
    if (parseFloat(amount) > walletBalance) {
      setError('Insufficient wallet balance');
      return;
    }
    if (!customerName && !bypassValidation) {
      setError('Please validate meter number first');
      return;
    }
    if (!transactionPin) {
      setError('Please enter transaction PIN');
      return;
    }
    if (!electricityBuyApi.validateTransactionPin(transactionPin)) {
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

      console.log('🔌 [ElectricityPage] Starting electricity purchase...');

      const purchaseRequest = electricityBuyApi.formatPurchaseRequest(
        selectedDisco,
        meterNumber,
        meterType,
        parseFloat(amount),
        transactionPin,
        accessToken,
        bypassValidation
      );

      const response = await electricityBuyApi.purchaseElectricityWeb(purchaseRequest);

      // Parse the response
      const result = electricityBuyApi.parseResponse(response);

      if (result.success) {
        console.log('✅ [ElectricityPage] Purchase successful!');
        setResultType('success');
        setResultMessage(result.message);
        setResultDialog(true);

        // Clear form on success
        setMeterNumber('');
        setAmount('');
        setCustomerName('');
        setTransactionPin('');
        setSelectedDisco('');
        setMeterType('');
      } else if (result.processing) {
        console.log('🔄 [ElectricityPage] Purchase processing:', result.message);
        setResultType('processing');
        setResultMessage(result.message);
        setResultDialog(true);
      } else {
        console.log('❌ [ElectricityPage] Purchase failed:', result.message);
        setResultType('error');
        setResultMessage(result.message);
        setResultDialog(true);
        if (isInvalidTransactionPin(result.message)) {
          setTransactionPin('');
        }
      }
    } catch (err: any) {
      console.error('❌ [ElectricityPage] Purchase failed with exception:', err);

      // Get the error message from backend
      const errorMessage = err.response?.data?.message || 'Electricity bill payment failed. Please try again.';

      // Check if it's a business logic error (should show to user)
      const businessLogicErrors = [
        'invalid transaction pin',
        'insufficient balance',
        'insufficient account',
        'kindly fund your wallet',
        'minimum electricity purchase',  // Add this to catch minimum amount errors
        'minimum amount',
        'invalid meter number',
        'invalid amount',
        'transaction failed',
        'electricity payment failed',
        'invalid disco',
        'service unavailable',
        'meter validation failed'
      ];

      const isBusinessLogicError = businessLogicErrors.some(businessError =>
        errorMessage.toLowerCase().includes(businessError)
      );

      if (isBusinessLogicError) {
        // Show error message to user for business logic errors
        console.log('💼 [ElectricityPage] Business logic error - showing to user:', errorMessage);
        setResultType('error');
        setResultMessage(errorMessage);
        setResultDialog(true);
        if (isInvalidTransactionPin(errorMessage)) {
          setTransactionPin('');
        }
      } else if (err.response?.status === 401 || err.response?.status === 403) {
        // Handle real authentication errors
        handleAuthError(err, 'ElectricityPage Purchase');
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

  const handleMeterNumberChange = (value: string) => {
    setMeterNumber(value.replace(/\D/g, '').slice(0, 20));
    setCustomerName('');
  };

  const handleTransactionPinChange = (value: string) => {
    setTransactionPin(value.replace(/\D/g, '').slice(0, 4));
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  // Show loading screen while disco providers are being fetched initially
  if (loadingDiscos && discoList.length === 0) {
    return <LoadingScreen />;
  }

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - Buy Electricity` : 'Buy Electricity'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'} sx={{ px: { xs: 1.5, sm: 2, md: 3 }, pb: 4 }}>
        <CustomBreadcrumbs
          heading="Buy Electricity"
          links={[
            { name: 'Dashboard', href: PATH_DASHBOARD.general.app },
            { name: 'Electricity' },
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
                  {/* Electricity Provider */}
                  <FormControl fullWidth>
                    <InputLabel shrink>Electricity Provider</InputLabel>
                    <Select
                      value={selectedDisco}
                      label="Electricity Provider"
                      onChange={(e) => {
                        setSelectedDisco(e.target.value);
                        setCustomerName('');
                        setMeterType('');
                        setMeterNumber('');
                      }}
                      disabled={loadingDiscos}
                      displayEmpty
                      notched
                      renderValue={(value) => {
                        if (loadingDiscos) {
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
                        const disco = discoList.find((d) => d.plan_id === value);
                        return disco
                          ? electricityFetchApi.formatDiscoName(disco)
                          : String(value);
                      }}
                    >
                      <MenuItem value="" disabled>
                        {loadingDiscos ? 'Loading providers...' : 'Choose a provider'}
                      </MenuItem>
                      {discoList.map((disco) => (
                        <MenuItem key={disco.plan_id} value={disco.plan_id}>
                          {electricityFetchApi.formatDiscoName(disco)}
                        </MenuItem>
                      ))}
                    </Select>
                    <Typography variant="caption" sx={{ mt: 0.75, ml: 1.5, color: 'text.secondary' }}>
                      {!selectedDisco ? 'Select your electricity distribution company' : ' '}
                    </Typography>
                  </FormControl>

                  {/* Meter Type */}
                  <FormControl fullWidth disabled={!selectedDisco}>
                    <InputLabel shrink>Meter Type</InputLabel>
                    <Select
                      value={meterType}
                      label="Meter Type"
                      onChange={(e) => {
                        setMeterType(e.target.value);
                        setCustomerName('');
                        setMeterNumber('');
                      }}
                      displayEmpty
                      notched
                      renderValue={(value) => {
                        if (!selectedDisco) {
                          return (
                            <Typography component="span" sx={{ color: 'text.disabled' }}>
                              Select a provider first
                            </Typography>
                          );
                        }
                        if (!value) {
                          return (
                            <Typography component="span" sx={{ color: 'text.secondary' }}>
                              Choose meter type
                            </Typography>
                          );
                        }
                        return value === 'postpaid' ? 'Postpaid' : 'Prepaid';
                      }}
                    >
                      <MenuItem value="prepaid">Prepaid</MenuItem>
                      <MenuItem value="postpaid">Postpaid</MenuItem>
                    </Select>
                    <Typography variant="caption" sx={{ mt: 0.75, ml: 1.5, color: 'text.secondary' }}>
                      {!selectedDisco
                        ? 'Select a provider first'
                        : !meterType
                        ? 'Choose prepaid or postpaid'
                        : ' '}
                    </Typography>
                  </FormControl>

                  {/* Meter Number */}
                  <TextField
                    fullWidth
                    label="Meter Number"
                    value={meterNumber}
                    onChange={(e) => handleMeterNumberChange(e.target.value)}
                    placeholder="Enter meter number"
                    variant="outlined"
                    disabled={!selectedDisco || !meterType}
                    type="tel"
                    inputMode="numeric"
                    inputProps={{
                      maxLength: 20,
                      inputMode: 'numeric',
                      pattern: '[0-9]*',
                    }}
                    helperText={
                      !selectedDisco || !meterType
                        ? 'Select provider and meter type first'
                        : 'Enter 8-20 digit meter number'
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

                  {/* Show verification results after successful verification OR when bypass is enabled */}
                  {(customerName || bypassValidation) && (
                    <>
                      {/* Amount */}
                      <TextField
                        fullWidth
                        label="Amount"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ''))}
                        placeholder="Enter amount"
                        variant="outlined"
                        type="tel"
                        inputMode="decimal"
                        inputProps={{
                          inputMode: 'decimal',
                          pattern: '[0-9]*',
                        }}
                        helperText="Minimum amount: ₦100"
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

                      {/* Customer Name - only show if we have one from validation */}
                      {customerName && (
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
                      )}

                      {/* Show bypass notice when validation is bypassed */}
                      {bypassValidation && !customerName && (
                        <Alert severity="warning">
                          <Typography variant="body2">
                            <strong>Meter validation bypassed.</strong> Proceeding without customer name verification.
                          </Typography>
                        </Alert>
                      )}
                    </>
                  )}

                  {/* Bypass Meter Validation Toggle */}
                  <FormControlLabel
                    control={
                      <Switch
                        checked={bypassValidation}
                        onChange={(e) => setBypassValidation(e.target.checked)}
                        color="primary"
                      />
                    }
                    label="Bypass Meter Validation"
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
                  {!customerName && !bypassValidation ? (
                    <Button
                      variant="contained"
                      size="large"
                      onClick={validateMeterNumber}
                      disabled={
                        !selectedDisco ||
                        !meterType ||
                        !meterNumber ||
                        !transactionPin ||
                        verifying ||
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
                      {verifying ? 'Verifying...' : 'Verify Meter Number'}
                    </Button>
                  ) : (
                    <Button
                      variant="contained"
                      size="large"
                      onClick={handlePurchaseClick}
                      disabled={loading || !amount || !transactionPin || !localStorage.getItem('accessToken')}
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

      {/* Confirmation Dialog */}
      <ConfirmDialog
        open={confirmDialog}
        onClose={() => setConfirmDialog(false)}
        title={
          <Box display="flex" alignItems="center" gap={2}>
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: '50%',
                bgcolor: 'warning.lighter',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              {HiOutlineBolt({ size: 24 })}
            </Box>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5 }}>
                Confirm Electricity Payment
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Please review your electricity bill payment details
            </Typography>
            </Box>
          </Box>
        }
        content={
          <Box sx={{ bgcolor: 'grey.50', p: 2, borderRadius: 1, mt: 2 }}>
              <Grid container spacing={1}>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Provider:</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2">
                    {electricityFetchApi.formatDiscoName(discoList.find(d => d.plan_id === selectedDisco) || { disco_name: 'Unknown' })}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Meter Number:</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2">{meterNumber}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Meter Type:</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                    {meterType}
                  </Typography>
                </Grid>
                {customerName && (
                  <>
                    <Grid item xs={6}>
                      <Typography variant="caption" color="text.secondary">Customer:</Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="body2">{customerName}</Typography>
                    </Grid>
                  </>
                )}
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Amount:</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" sx={{ fontWeight: 600, color: 'primary.main' }}>
                    {formatCurrency(parseFloat(amount))}
                  </Typography>
                </Grid>
              </Grid>
            </Box>
        }
        action={
          <Button variant="contained" onClick={handlePurchase}>
            Confirm Payment
          </Button>
        }
        maxWidth="sm"
        PaperProps={{
          sx: {
            borderRadius: 2,
            px: 1,
            py: 1
          }
        }}
      />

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
                bgcolor:
                  resultType === 'success'
                    ? 'success.lighter'
                    : resultType === 'processing'
                    ? 'warning.lighter'
                    : 'error.lighter',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {resultType === 'success' && HiOutlineCheckCircle({ size: 28, color: '#4caf50' })}
              {resultType === 'error' && HiOutlineXCircle({ size: 28, color: '#f44336' })}
              {resultType === 'processing' && HiOutlineClock({ size: 28, color: '#ff9800' })}
            </Box>
            <Box>
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 600,
                  mb: 0.5,
                  color:
                    resultType === 'success'
                      ? 'success.main'
                      : resultType === 'processing'
                      ? 'warning.main'
                      : 'error.main',
                }}
              >
                {resultType === 'success'
                  ? 'Purchase Successful!'
                  : resultType === 'processing'
                  ? 'Purchase Processing'
                  : 'Purchase Failed'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {resultType === 'success'
                  ? 'Your electricity purchase has been completed'
                  : resultType === 'processing'
                  ? 'Your electricity purchase is being processed'
                  : 'There was an issue with your purchase'}
              </Typography>
            </Box>
          </Box>
        </DialogTitle>
        <DialogContent sx={{ pt: 0 }}>
          <Card
            sx={{
              p: 3,
              bgcolor:
                resultType === 'success'
                  ? 'success.lighter'
                  : resultType === 'processing'
                  ? 'warning.lighter'
                  : 'error.lighter',
              border: '1px solid',
              borderColor:
                resultType === 'success'
                  ? 'success.light'
                  : resultType === 'processing'
                  ? 'warning.light'
                  : 'error.light',
            }}
          >
            <Typography
              variant="body1"
              sx={{
                textAlign: 'center',
                lineHeight: 1.6,
                color:
                  resultType === 'success'
                    ? 'success.darker'
                    : resultType === 'processing'
                    ? 'warning.darker'
                    : 'error.darker',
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
                bgcolor:
                  resultType === 'success'
                    ? 'success.main'
                    : resultType === 'processing'
                    ? 'warning.main'
                    : 'primary.main',
                '&:hover': {
                  bgcolor:
                    resultType === 'success'
                      ? 'success.dark'
                      : resultType === 'processing'
                      ? 'warning.dark'
                      : 'primary.dark',
                },
              }}
            >
              {resultType === 'success' ? 'Great!' : resultType === 'processing' ? 'Got It' : 'Try Again'}
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </>
  );
}
