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
  Box,
  Stack,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  Card,
  CardContent,
  Paper,
} from '@mui/material';
// react-icons
import {
  HiOutlineExclamationTriangle,
} from 'react-icons/hi2';
// auth
import { useAuthContext } from '../../auth/useAuthContext';
// hooks
import { useSettings } from '../../hooks/useSettings';
import { useSettingsContext } from '../../components/settings';
import LoadingScreen from '../../components/loading-screen';
import CustomBreadcrumbs from '../../components/custom-breadcrumbs';
// routes
import { PATH_DASHBOARD } from '../../routes/paths';
// utils
import { handleAuthError } from '../../auth/utils';
// services
import bulkSmsApi from '../../services/user/bulkSms';

// ----------------------------------------------------------------------

const isInvalidTransactionPin = (message: string) =>
  message.toLowerCase().includes('invalid transaction pin');

export default function BulkSmsPage() {
  const { user } = useAuthContext();
  const navigate = useNavigate();
  const { general } = useSettings();
  const { themeStretch, onToggleMode } = useSettingsContext();

  // Form states
  const [phoneNumbers, setPhoneNumbers] = useState('');
  const [message, setMessage] = useState('');
  const [senderName, setSenderName] = useState('');
  const [transactionPin, setTransactionPin] = useState('');
  const [showPin, setShowPin] = useState(false);

  // UI states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [confirmDialog, setConfirmDialog] = useState(false);
  const [resultDialog, setResultDialog] = useState(false);
  const [resultType, setResultType] = useState<'success' | 'error' | 'processing'>('success');
  const [resultMessage, setResultMessage] = useState('');
  const [resultDetails, setResultDetails] = useState<any>(null);

  // SMS calculation states
  const [smsCharges, setSmsCharges] = useState<any>(null);
  const [parsedNumbers, setParsedNumbers] = useState<string[]>([]);
  const [characterInfo, setCharacterInfo] = useState({
    length: 0,
    remaining: 160,
    pages: 0,
    isValid: true
  });

  // Service availability states
  const [serviceAvailable, setServiceAvailable] = useState(true);
  const [serviceError, setServiceError] = useState('');

  // Load SMS charges on component mount
  useEffect(() => {
    loadSmsCharges();
  }, []);

  // Update parsed numbers when phone numbers change
  useEffect(() => {
    const numbers = bulkSmsApi.parsePhoneNumbers(phoneNumbers);
    setParsedNumbers(numbers);
  }, [phoneNumbers]);

  // Update character info when message changes
  useEffect(() => {
    const info = bulkSmsApi.getCharacterInfo(message);
    setCharacterInfo(info);
  }, [message]);

  const loadSmsCharges = async () => {
    try {
      console.log('💰 [BulkSmsPage] Loading SMS charges...');
      const charges = await bulkSmsApi.getSmsCharges();
      console.log('💰 [BulkSmsPage] SMS charges loaded:', charges);
      setSmsCharges(charges);
      setServiceAvailable(true);
      setServiceError('');
    } catch (error: any) {
      console.error('❌ [BulkSmsPage] Failed to load SMS charges:', error);

      // Check if it's a service unavailable error
      const errorMessage = error.response?.data?.message || error.message || '';
      if (errorMessage.toLowerCase().includes('not available') ||
          errorMessage.toLowerCase().includes('try again') ||
          error.response?.status === 403) {
        setServiceAvailable(false);
        setServiceError(errorMessage || 'Bulk SMS service is temporarily unavailable');
      } else {
        // For other errors, just log them but don't disable the service
        console.error('Non-availability error:', error);
      }
    }
  };

  const handleSendSms = async () => {
    setError('');
    setSuccess('');

    // Check if service is available
    if (!serviceAvailable) {
      setError(serviceError || 'Bulk SMS service is currently unavailable. Please try again later.');
      return;
    }

    // Validate form data
    const validation = bulkSmsApi.validateSmsData({
      number: phoneNumbers,
      message,
      sender: senderName,
      token: localStorage.getItem('accessToken') || '',
      pin: transactionPin
    });

    if (!validation.isValid) {
      setError(validation.errors.join('. '));
      return;
    }

    // Show confirmation dialog
    setConfirmDialog(true);
  };

  const handleConfirmSend = async () => {
    setConfirmDialog(false);
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      console.log('📱 [BulkSmsPage] Starting bulk SMS send...');

      const userToken = localStorage.getItem('accessToken') || '';

      const smsRequest = bulkSmsApi.formatSmsRequest(
        phoneNumbers,
        message,
        senderName,
        transactionPin,
        userToken
      );

      const response = await bulkSmsApi.sendBulkSms(smsRequest);
      const result = bulkSmsApi.parseResponse(response);

      if (result.success) {
        setResultType('success');
        setResultMessage(result.message);
        setResultDetails(result.details);
        setResultDialog(true);

        // Clear form on success
        setPhoneNumbers('');
        setMessage('');
        setSenderName('');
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
      console.error('❌ [BulkSmsPage] SMS send failed with exception:', error);

      // Get the error message from backend
      const errorMessage = error.response?.data?.message || 'Bulk SMS failed. Please try again.';

      // Check if it's a business logic error (should show to user)
      const businessLogicErrors = [
        'invalid transaction pin',
        'insufficient balance',
        'insufficient account',
        'kindly fund your wallet',
        'minimum amount',
        'invalid sender',
        'invalid message',
        'transaction failed',
        'sms failed',
        'service unavailable',
        'not available',
        'try again',
        'reach transaction limit'
      ];

      const isBusinessLogicError = businessLogicErrors.some(errorText => 
        errorMessage.toLowerCase().includes(errorText)
      );

      if (isBusinessLogicError) {
        setResultType('error');
        setResultMessage(errorMessage);
        setResultDialog(true);
        if (isInvalidTransactionPin(errorMessage)) {
          setTransactionPin('');
        }
      } else if (error.response?.status === 401 || error.response?.status === 403) {
        handleAuthError(error, 'BulkSmsPage');
        return;
      } else {
        // Technical error - show generic message
        setError('Unable to send SMS. Please check your connection and try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const calculateTotalCost = (): number => {
    if (!smsCharges || parsedNumbers.length === 0) {
      console.log('💰 [BulkSmsPage] Cannot calculate cost:', {
        smsCharges,
        parsedNumbersLength: parsedNumbers.length
      });
      return 0;
    }
    const totalSms = parsedNumbers.length * characterInfo.pages;
    const perSmsRate = smsCharges.per_sms || smsCharges.charges || smsCharges.amount || 0;
    const totalCost = bulkSmsApi.calculateTotalCost(totalSms, perSmsRate);

    console.log('💰 [BulkSmsPage] Cost calculation:', {
      totalSms,
      perSmsRate,
      totalCost,
      smsCharges
    });

    return totalCost;
  };

  const getTotalSmsCount = (): number => {
    return parsedNumbers.length * characterInfo.pages;
  };

  // Show loading screen while SMS charges are being fetched initially
  if (!smsCharges && serviceAvailable) {
    return <LoadingScreen />;
  }

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - BULKSMS` : 'BULKSMS'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'} sx={{ px: { xs: 1.5, sm: 2, md: 3 }, pb: 4 }}>
        <CustomBreadcrumbs
          heading="BULKSMS"
          links={[
            { name: 'Dashboard', href: PATH_DASHBOARD.general.app },
            { name: 'BulkSMS' },
          ]}
          sx={{
            mb: 3,
            '& .MuiTypography-h4': {
              fontWeight: 800,
              letterSpacing: 0.5,
              textTransform: 'uppercase',
            },
          }}
        />

        <Grid container>
          <Grid item xs={12} md={8} lg={6}>
            <Card
              elevation={0}
              sx={{
                maxWidth: 560,
                mx: { xs: 'auto', md: 0 },
                borderRadius: 3,
                bgcolor: '#FFFFFF',
                border: '1px solid',
                borderColor: 'divider',
                boxShadow: '0 2px 16px rgba(145, 158, 171, 0.14)',
              }}
            >
              <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
                <Stack spacing={2.5}>
                  {!serviceAvailable && (
                    <Alert severity="warning">
                      <Typography variant="subtitle2" gutterBottom>
                        Bulk SMS Service Temporarily Unavailable
                      </Typography>
                      <Typography variant="body2">
                        {serviceError || 'The bulk SMS service is currently unavailable. Please try again after some minutes.'}
                      </Typography>
                    </Alert>
                  )}

                  <TextField
                    fullWidth
                    placeholder="Sender Name (Max 11 chars)"
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value.slice(0, 11))}
                    disabled={loading || !serviceAvailable}
                    inputProps={{ maxLength: 11 }}
                    sx={{
                      '& .MuiOutlinedInput-root': { borderRadius: 1.5 },
                    }}
                  />

                  <TextField
                    fullWidth
                    placeholder="Recipients (Separated by comma)"
                    multiline
                    minRows={4}
                    value={phoneNumbers}
                    onChange={(e) => setPhoneNumbers(e.target.value)}
                    disabled={loading || !serviceAvailable}
                    sx={{
                      '& .MuiOutlinedInput-root': { borderRadius: 1.5 },
                    }}
                  />

                  <TextField
                    fullWidth
                    placeholder="Message Content"
                    multiline
                    minRows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    disabled={loading || !serviceAvailable}
                    error={!characterInfo.isValid && message.length > 0}
                    sx={{
                      '& .MuiOutlinedInput-root': { borderRadius: 1.5 },
                    }}
                  />

                  <TextField
                    fullWidth
                    placeholder="Transaction Pin"
                    type="password"
                    value={transactionPin}
                    onChange={(e) => setTransactionPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    disabled={loading || !serviceAvailable}
                    inputProps={{
                      maxLength: 4,
                      inputMode: 'numeric',
                      pattern: '[0-9]*',
                      autoComplete: 'one-time-code',
                    }}
                    sx={{
                      maxWidth: { xs: 1, sm: 280 },
                      '& .MuiOutlinedInput-root': { borderRadius: 1.5 },
                    }}
                  />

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

                  <Button
                    variant="contained"
                    size="large"
                    fullWidth
                    onClick={handleSendSms}
                    disabled={
                      loading ||
                      !serviceAvailable ||
                      parsedNumbers.length === 0 ||
                      !message.trim() ||
                      !senderName.trim() ||
                      !transactionPin ||
                      !characterInfo.isValid
                    }
                    startIcon={loading ? <CircularProgress size={20} color="inherit" /> : undefined}
                    sx={{
                      mt: 1,
                      py: 1.75,
                      borderRadius: 999,
                      fontWeight: 700,
                      fontSize: 16,
                      textTransform: 'none',
                      bgcolor: 'primary.main',
                      '&:hover': { bgcolor: 'primary.dark' },
                    }}
                  >
                    {!serviceAvailable
                      ? 'Service Unavailable'
                      : loading
                        ? 'Sending...'
                        : 'Send Message'}
                  </Button>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Confirmation Dialog */}
        <Dialog open={confirmDialog} onClose={() => setConfirmDialog(false)} maxWidth="sm" fullWidth>
          <DialogTitle>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              {HiOutlineExclamationTriangle({ size: 24, style: { color: 'orange' } })}
              Confirm Bulk SMS
            </Box>
          </DialogTitle>
          <DialogContent>
            <Stack spacing={2}>
              <Typography variant="body1">
                Please confirm your bulk SMS details:
              </Typography>

              <Paper sx={{ p: 2, bgcolor: 'grey.50' }}>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="caption">Recipients:</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2">{parsedNumbers.length} numbers</Typography>
                  </Grid>

                  <Grid item xs={6}>
                    <Typography variant="caption">Message:</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>
                      {message.length > 50 ? `${message.substring(0, 50)}...` : message}
                    </Typography>
                  </Grid>

                  <Grid item xs={6}>
                    <Typography variant="caption">Sender:</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2">{senderName}</Typography>
                  </Grid>

                  <Grid item xs={6}>
                    <Typography variant="caption">Total SMS:</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2">{getTotalSmsCount()}</Typography>
                  </Grid>

                  <Grid item xs={6}>
                    <Typography variant="caption">Total Cost:</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="primary.main" fontWeight="bold">
                      {bulkSmsApi.formatCurrency(calculateTotalCost())}
                    </Typography>
                  </Grid>
                </Grid>
              </Paper>

              <Alert severity="info">
                This amount will be deducted from your wallet balance.
              </Alert>
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setConfirmDialog(false)}>Cancel</Button>
            <Button onClick={handleConfirmSend} variant="contained">
              Confirm & Send
            </Button>
          </DialogActions>
        </Dialog>

        {/* Result Dialog */}
        <Dialog open={resultDialog} onClose={() => setResultDialog(false)} maxWidth="md" fullWidth>
          <DialogTitle sx={{ textAlign: 'center', pb: 1 }}>
            {resultType === 'success' && (
              <Box>
                <Typography variant="h6" sx={{ fontSize: '48px', color: '#4caf50', mb: 1 }}> successful</Typography>
                <Typography variant="h6" color="success.main">SMS Sent Successfully!</Typography>
              </Box>
            )}
            {resultType === 'error' && (
              <Box>
                <Typography variant="h6" sx={{ fontSize: '48x', color: '#f44336', mb: 1 }}>Fail</Typography>
                <Typography variant="h6" color="error.main">SMS Failed</Typography>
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
            {/* Success Content */}
            {resultType === 'success' && resultDetails && (
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="body1" sx={{ mb: 3, whiteSpace: 'pre-line' }}>
                  {resultMessage}
                </Typography>

                {/* Transaction Details */}
                <Box sx={{ mt: 3, p: 2, backgroundColor: '#f5f5f5', borderRadius: 1 }}>
                  <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
                    Transaction Details:
                  </Typography>
                  <Grid container spacing={1} sx={{ fontSize: '0.875rem' }}>
                    {resultDetails.transactionId && (
                      <>
                        <Grid item xs={6}>
                          <Typography variant="caption">Transaction ID:</Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography variant="caption" sx={{ fontFamily: 'monospace' }}>
                            {resultDetails.transactionId}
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
                    {resultDetails.senderName && (
                      <>
                        <Grid item xs={6}>
                          <Typography variant="caption">Sender Name:</Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography variant="caption">
                            {resultDetails.senderName}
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
                <Typography variant="body1" sx={{ whiteSpace: 'pre-line' }}>
                  {resultMessage}
                </Typography>
                {resultType === 'error' && isInvalidTransactionPin(resultMessage) && (
                  <Typography variant="body2" sx={{ mt: 1.5, color: 'text.secondary' }}>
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
      </Container>
    </>
  );
}
