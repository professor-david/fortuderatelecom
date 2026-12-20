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
  CircularProgress,
  Paper,
} from '@mui/material';
// react-icons
import {
  HiOutlineAcademicCap,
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
import examBuyApi from '../../services/user/examBuy';
import examFetchApi from '../../services/user/examFetch';
import { isOn } from '../../constants/statusFlags';

// ----------------------------------------------------------------------

const isInvalidTransactionPin = (message: string) =>
  message.toLowerCase().includes('invalid transaction pin');

export default function ExamPage() {
  const { user } = useAuthContext();
  const navigate = useNavigate();
  const { general } = useSettings();
  const { themeStretch } = useSettingsContext();
  // Form states
  const [selectedExam, setSelectedExam] = useState('');
  const [selectedPlan, setSelectedPlan] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [transactionPin, setTransactionPin] = useState('');

  
  // Data states
  const [examProviders, setExamProviders] = useState<string[]>([]);
  const [examPlans, setExamPlans] = useState<any[]>([]);
  const [filteredPlans, setFilteredPlans] = useState<any[]>([]);
  const [examLockStatus, setExamLockStatus] = useState<any>(null);

  // User balance
  const walletBalance = parseFloat(user?.bal?.replace(/,/g, '') || '0');
  
  // Loading states
  const [loadingProviders, setLoadingProviders] = useState(false);
  const [loadingPlans, setLoadingPlans] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // UI states
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [confirmDialog, setConfirmDialog] = useState(false);
  const [resultDialog, setResultDialog] = useState(false);
  const [resultType, setResultType] = useState<'success' | 'error' | 'processing'>('success');
  const [resultMessage, setResultMessage] = useState('');
  const [resultDetails, setResultDetails] = useState<any>(null);

  // Load exam plans on component mount
  useEffect(() => {
    loadExamPlans();
  }, []);

  // Filter plans when exam provider changes
  useEffect(() => {
    if (selectedExam && examPlans.length > 0) {
      const filtered = examFetchApi.filterPlansByExam(examPlans, selectedExam);
      setFilteredPlans(filtered);
      setSelectedPlan(''); // Reset plan selection
    } else {
      setFilteredPlans([]);
    }
  }, [selectedExam, examPlans]);

  const loadExamPlans = async () => {
    try {
      console.log('📚 [ExamPage] Loading exam plans and lock status...');
      setLoadingPlans(true);
      setError('');

      // Load both exam plans and lock status
      const [plansResponse, lockResponse] = await Promise.all([
        examFetchApi.getExamPlans(),
        examFetchApi.getExamLockStatus()
      ]);

      const sortedPlans = examFetchApi.sortExamPlans(plansResponse.plan);
      setExamLockStatus(lockResponse);

      // Filter only active exam plans
      const activePlans = examFetchApi.filterActiveExamPlans(sortedPlans, lockResponse);
      setExamPlans(activePlans);

      // Get all active providers from lock status (not just from plans)
      // This ensures providers show up even if they don't have plans yet
      const activeProviders: string[] = [];
      if (isOn(lockResponse.waec)) {
        activeProviders.push('WAEC');
      }
      if (isOn(lockResponse.neco)) {
        activeProviders.push('NECO');
      }
      if (isOn(lockResponse.nabteb)) {
        activeProviders.push('NABTEB');
      }
      setExamProviders(activeProviders);

      console.log('✅ [ExamPage] Total exam plans loaded:', sortedPlans.length);
      console.log('✅ [ExamPage] Active exam plans:', activePlans.length);
      console.log('✅ [ExamPage] Active exam providers:', activeProviders.length, activeProviders);
      console.log('🔒 [ExamPage] Exam lock status:', lockResponse);

    } catch (error) {
      console.error('❌ [ExamPage] Failed to load exam plans:', error);
      setError('Failed to load exam plans');
      setExamPlans([]);
      setExamProviders([]);
      setExamLockStatus(null);
    } finally {
      setLoadingPlans(false);
    }
  };



  const getSelectedPlan = () => {
    return examFetchApi.getExamPlanById(filteredPlans, selectedPlan);
  };

  const calculateTotal = (): number => {
    const plan = getSelectedPlan();
    if (!plan) return 0;
    const quantity_num = examFetchApi.parseQuantity(quantity);
    return examFetchApi.calculateTotalAmount(plan, quantity_num);
  };

  const handlePurchaseClick = () => {
    setError('');
    setSuccess('');
    
    // Validation
    if (!selectedExam) {
      setError('Please select an exam provider');
      return;
    }
    
    if (!selectedPlan) {
      setError('Please select an exam plan');
      return;
    }
    
    if (!quantity || parseInt(quantity, 10) < 1) {
      setError('Please enter a valid quantity');
      return;
    }
    
    if (!transactionPin) {
      setError('Please enter your transaction PIN');
      return;
    }
    
    if (transactionPin.length !== 4) {
      setError('Transaction PIN must be 4 digits');
      return;
    }
    
    // Show confirmation dialog
    setConfirmDialog(true);
  };

  const handleConfirmPurchase = async () => {
    setConfirmDialog(false);
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      console.log('📚 [ExamPage] Starting exam pin purchase...');

      const userToken = localStorage.getItem('accessToken') || '';
      const quantity_num = examFetchApi.parseQuantity(quantity);

      const purchaseRequest = examBuyApi.formatPurchaseRequest(
        selectedPlan,
        quantity_num,
        transactionPin,
        userToken
      );

      const response = await examBuyApi.purchaseExamPinWeb(purchaseRequest);
      const result = examBuyApi.parseResponse(response);

      if (result.success) {
        setResultType('success');
        setResultMessage(result.message);
        setResultDetails(result.details);
        setResultDialog(true);

        // Clear form on success
        setSelectedExam('');
        setSelectedPlan('');
        setQuantity('1');
        setTransactionPin('');
      } else if (result.processing) {
        setResultType('processing');
        setResultMessage(result.message);
        setResultDetails(result.details);
        setResultDialog(true);
      } else {
        setResultType('error');
        setResultMessage(result.message);
        setResultDetails(result.details);
        setResultDialog(true);
        if (isInvalidTransactionPin(result.message)) {
          setTransactionPin('');
        }
      }

    } catch (error: any) {
      console.error('❌ [ExamPage] Purchase failed with exception:', error);

      // Get the error message from backend
      const errorMessage = error.response?.data?.message || 'Exam pin purchase failed. Please try again.';

      // Check if it's a business logic error (should show to user)
      const businessLogicErrors = [
        'invalid transaction pin',
        'insufficient balance',
        'insufficient account',
        'kindly fund your wallet',
        'minimum exam purchase',
        'minimum amount',
        'invalid exam',
        'invalid plan',
        'transaction failed',
        'exam purchase failed',
        'service unavailable'
      ];

      const isBusinessLogicError = businessLogicErrors.some(businessError =>
        errorMessage.toLowerCase().includes(businessError)
      );

      if (isBusinessLogicError) {
        // Show error message to user for business logic errors
        console.log('💼 [ExamPage] Business logic error - showing to user:', errorMessage);
        setResultType('error');
        setResultMessage(errorMessage);
        setResultDialog(true);
        if (isInvalidTransactionPin(errorMessage)) {
          setTransactionPin('');
        }
      } else if (error.response?.status === 401 || error.response?.status === 403) {
        // Handle real authentication errors
        handleAuthError(error, 'ExamPage Purchase');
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

  const handleTransactionPinChange = (value: string) => {
    setTransactionPin(value.replace(/\D/g, '').slice(0, 4));
  };

  const handleQuantityChange = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 2);
    if (digits === '') {
      setQuantity('');
      return;
    }
    const num = Math.min(10, Math.max(1, parseInt(digits, 10) || 1));
    setQuantity(String(num));
  };

  // Show loading screen while exam plans are being fetched initially
  if (loadingPlans && examPlans.length === 0) {
    return <LoadingScreen />;
  }

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - Result Checker` : 'Result Checker'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'} sx={{ px: { xs: 1.5, sm: 2, md: 3 }, pb: 4 }}>
        <CustomBreadcrumbs
          heading="Result Checker"
          links={[
            { name: 'Dashboard', href: PATH_DASHBOARD.general.app },
            { name: 'Result Checker' },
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
                  {/* Exam Provider */}
                  <FormControl fullWidth>
                    <InputLabel shrink>Exam Provider</InputLabel>
                    <Select
                      value={selectedExam}
                      label="Exam Provider"
                      onChange={(e) => {
                        setSelectedExam(e.target.value);
                        setSelectedPlan('');
                      }}
                      disabled={loadingPlans}
                      displayEmpty
                      notched
                      renderValue={(value) => {
                        if (loadingPlans) {
                          return (
                            <Typography component="span" sx={{ color: 'text.secondary' }}>
                              Loading providers...
                            </Typography>
                          );
                        }
                        if (!value) {
                          return (
                            <Typography component="span" sx={{ color: 'text.secondary' }}>
                              Choose exam provider
                            </Typography>
                          );
                        }
                        return String(value);
                      }}
                    >
                      <MenuItem value="" disabled>
                        {loadingPlans ? 'Loading providers...' : 'Choose exam provider'}
                      </MenuItem>
                      {examProviders.map((provider) => (
                        <MenuItem key={provider} value={provider}>
                          {provider}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  {/* Exam Plan */}
                  <FormControl fullWidth disabled={!selectedExam || loadingPlans}>
                    <InputLabel shrink>Exam Plan</InputLabel>
                    <Select
                      value={selectedPlan}
                      label="Exam Plan"
                      onChange={(e) => setSelectedPlan(e.target.value)}
                      displayEmpty
                      notched
                      renderValue={(value) => {
                        if (!selectedExam) {
                          return (
                            <Typography component="span" sx={{ color: 'text.disabled' }}>
                              Select a provider first
                            </Typography>
                          );
                        }
                        if (!value) {
                          return (
                            <Typography component="span" sx={{ color: 'text.secondary' }}>
                              Choose an exam plan
                            </Typography>
                          );
                        }
                        const plan = getSelectedPlan();
                        return plan
                          ? `${examFetchApi.formatPlanName(plan)} - ${examFetchApi.formatPlanPrice(plan)}`
                          : String(value);
                      }}
                    >
                      {selectedExam &&
                        (filteredPlans.length === 0 ? (
                          <MenuItem value="" disabled>
                            No plans available
                          </MenuItem>
                        ) : (
                          filteredPlans.map((plan) => (
                            <MenuItem key={plan.plan_id} value={plan.plan_id}>
                              {examFetchApi.formatPlanName(plan)} - {examFetchApi.formatPlanPrice(plan)}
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
                    disabled={!selectedPlan}
                  />

                  {/* Show total amount when plan is selected */}
                  {selectedPlan && (
                    <TextField
                      fullWidth
                      label="Total Amount"
                      value={`₦${calculateTotal().toLocaleString()}`}
                      variant="outlined"
                      disabled
                      sx={{
                        '& .MuiInputBase-input.Mui-disabled': {
                          WebkitTextFillColor: '#2C456D',
                          fontWeight: 600,
                        },
                      }}
                    />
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
                      loading ||
                      !selectedPlan ||
                      !quantity ||
                      !transactionPin ||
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
                    {loading ? (
                      <>
                        <CircularProgress size={20} sx={{ mr: 1 }} color="inherit" />
                        Processing...
                      </>
                    ) : (
                      'Purchase'
                    )}
                  </Button>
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
              {HiOutlineAcademicCap({ size: 24 })}
            </Box>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5 }}>
                Confirm Purchase
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Please confirm your exam pin purchase
              </Typography>
            </Box>
          </Box>
        }
        content={
          <Box sx={{ mt: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">Exam Provider:</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2">
                  {selectedExam}
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">Plan:</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2">
                  {getSelectedPlan() ? examFetchApi.formatPlanName(getSelectedPlan()!) : 'Unknown Plan'}
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">Quantity:</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2">{quantity}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">Total Amount:</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" sx={{ fontWeight: 600, color: 'primary.main' }}>
                  ₦{calculateTotal().toLocaleString()}
                </Typography>
              </Grid>
            </Grid>
          </Box>
        }
        action={
          <Button onClick={handleConfirmPurchase} variant="contained">
            Confirm Purchase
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
      <Dialog open={resultDialog} onClose={() => setResultDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ textAlign: 'center', pb: 1 }}>
          {resultType === 'success' && (
            <Box>
              <Typography variant="h1" sx={{ fontSize: '48px', color: '#4caf50', mb: 1 }}>✅</Typography>
              <Typography variant="h6" color="success.main">Purchase Successful!</Typography>
            </Box>
          )}
          {resultType === 'error' && (
            <Box>
              <Typography variant="h1" sx={{ fontSize: '48px', color: '#f44336', mb: 1 }}>❌</Typography>
              <Typography variant="h6" color="error.main">Purchase Failed</Typography>
            </Box>
          )}
          {resultType === 'processing' && (
            <Box>
              <Typography variant="h1" sx={{ fontSize: '48px', color: '#ff9800', mb: 1 }}>⏳</Typography>
              <Typography variant="h6" color="warning.main">Processing...</Typography>
            </Box>
          )}
        </DialogTitle>
        <DialogContent>
          {/* Success Content with Pins */}
          {resultType === 'success' && resultDetails && (
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="body1" sx={{ mb: 3 }}>
                {resultDetails.quantity} exam pin{parseInt(resultDetails.quantity || '1', 10) > 1 ? 's' : ''} generated successfully!
              </Typography>

              {/* Display Pins */}
              {resultDetails.pins && resultDetails.pins.length > 0 && (
                <Box sx={{ mb: 3 }}>
                  <Typography variant="h6" sx={{ mb: 2, color: 'primary.main' }}>
                    🎫 Your Exam Pin{resultDetails.pins.length > 1 ? 's' : ''}:
                  </Typography>
                  {resultDetails.pins.map((pin: string, index: number) => (
                    <Paper
                      key={index}
                      elevation={2}
                      sx={{
                        p: 2,
                        mb: 1,
                        backgroundColor: '#f8f9fa',
                        border: '2px solid #e3f2fd'
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Box>
                          {resultDetails.pins.length > 1 && (
                            <Typography variant="caption" color="text.secondary">
                              Pin {index + 1}:
                            </Typography>
                          )}
                          <Typography
                            variant="h6"
                            sx={{
                              fontFamily: 'monospace',
                              fontWeight: 'bold',
                              color: 'primary.main',
                              letterSpacing: 1
                            }}
                          >
                            {pin}
                          </Typography>
                        </Box>
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={async () => {
                            const success = await examBuyApi.copyPinToClipboard(pin);
                            if (success) {
                              // Could add a toast notification here
                              console.log('Pin copied to clipboard');
                            }
                          }}
                          sx={{ ml: 2 }}
                        >
                          📋 Copy
                        </Button>
                      </Box>
                    </Paper>
                  ))}
                </Box>
              )}

              {/* Transaction Details */}
              <Box sx={{ mt: 3, p: 2, backgroundColor: '#f5f5f5', borderRadius: 1 }}>
                <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
                  Transaction Details:
                </Typography>
                <Grid container spacing={1} sx={{ fontSize: '0.875rem' }}>
                  {resultDetails.requestId && (
                    <>
                      <Grid item xs={6}>
                        <Typography variant="caption">Transaction ID:</Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="caption" sx={{ fontFamily: 'monospace' }}>
                          {resultDetails.requestId}
                        </Typography>
                      </Grid>
                    </>
                  )}
                  {resultDetails.amount && (
                    <>
                      <Grid item xs={6}>
                        <Typography variant="caption">Amount:</Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="caption">
                          ₦{Number(resultDetails.amount).toLocaleString()}
                        </Typography>
                      </Grid>
                    </>
                  )}
                  {resultDetails.newBalance && (
                    <>
                      <Grid item xs={6}>
                        <Typography variant="caption">New Balance:</Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="caption">
                          ₦{Number(resultDetails.newBalance).toLocaleString()}
                        </Typography>
                      </Grid>
                    </>
                  )}
                </Grid>
              </Box>
            </Box>
          )}

          {/* Error/Processing Content */}
          {(resultType === 'error' || resultType === 'processing') && (
            <Box sx={{ textAlign: 'center', mt: 2 }}>
              <Typography variant="body1">{resultMessage}</Typography>
              {resultType === 'error' && isInvalidTransactionPin(resultMessage) && (
                <Typography
                  variant="body2"
                  sx={{ mt: 1.5, color: 'text.secondary' }}
                >
                  Forgot your PIN? You can reset it from your account settings.
                </Typography>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, pt: 1 }}>
          {resultType === 'error' && isInvalidTransactionPin(resultMessage) ? (
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25} sx={{ width: 1 }}>
              <Button
                onClick={() => {
                  setResultDialog(false);
                  setResultDetails(null);
                }}
                variant="outlined"
                fullWidth
                sx={{ borderRadius: 1.5, fontWeight: 600, py: 1.5 }}
              >
                Try Again
              </Button>
              <Button
                onClick={() => {
                  setResultDialog(false);
                  setResultDetails(null);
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
              onClick={() => {
                setResultDialog(false);
                setResultDetails(null);
              }}
              variant="contained"
              fullWidth
              size="large"
              sx={{ borderRadius: 1.5, fontWeight: 600, py: 1.5 }}
            >
              {resultType === 'success' ? 'Great!' : resultType === 'processing' ? 'Got It' : 'Try Again'}
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </>
  );
}

// React layout is handled by route configuration dasboard
