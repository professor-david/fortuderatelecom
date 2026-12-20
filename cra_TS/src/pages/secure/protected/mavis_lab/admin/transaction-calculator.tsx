import { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet-async';

// @mui
import {
  Card,
  Container,
  Typography,
  Box,
  Button,
  Tabs,
  Tab,
  Grid,
  TextField,
  Stack,
  Alert,
  CircularProgress,
  Paper,
  Divider,
  Chip,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';

// components
import { useSettingsContext } from 'src/components/settings';
import CustomBreadcrumbs from 'src/components/custom-breadcrumbs';
import { useSnackbar } from 'src/components/snackbar';

// layouts
// services
import { transactionCalculatorService, type TransactionCalculatorData } from 'src/services/admin/transaction-calculator';

// hooks
import { useSettings } from 'src/hooks/useSettings';

// utils
import { fNumber, fCurrency } from 'src/utils/formatNumber';

// ----------------------------------------------------------------------

type TimeRange = 'TODAY' | '7DAYS' | '30DAYS' | 'ALL TIME' | 'CUSTOM' | 'CUSTOM USER';

const TIME_RANGES = [
  { value: 'TODAY', label: 'Today' },
  { value: '7DAYS', label: '7 Days' },
  { value: '30DAYS', label: '30 Days' },
  { value: 'ALL TIME', label: 'All Time' },
  { value: 'CUSTOM', label: 'Custom' },
  { value: 'CUSTOM USER', label: 'Custom User' },
] as const;

// ----------------------------------------------------------------------

export default function TransactionCalculatorPage() {
  const { themeStretch } = useSettingsContext();
  const { enqueueSnackbar } = useSnackbar();
  const { general } = useSettings();

  const [selectedTab, setSelectedTab] = useState<TimeRange>('TODAY');
  const [customFromDate, setCustomFromDate] = useState<Date | null>(null);
  const [customToDate, setCustomToDate] = useState<Date | null>(null);
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<TransactionCalculatorData | null>(null);
  const [error, setError] = useState<string>('');

  // Handle tab change
  const handleTabChange = useCallback((event: React.SyntheticEvent, newValue: TimeRange) => {
    setSelectedTab(newValue);
    setError('');
  }, []);

  // Calculate transactions
  const handleCalculate = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      console.log('🔍 [TransactionCalculator] Starting calculation...', { selectedTab });

      const params: any = {
        status: selectedTab,
      };

      // Add date range for custom period
      if (selectedTab === 'CUSTOM' || selectedTab === 'CUSTOM USER') {
        if (!customFromDate || !customToDate) {
          throw new Error('Please select both from and to dates');
        }
        params.from = customFromDate.toISOString().split('T')[0];
        params.to = customToDate.toISOString().split('T')[0];
      }

      // Add username for custom user
      if (selectedTab === 'CUSTOM USER') {
        if (!username.trim()) {
          throw new Error('Please enter a username');
        }
        params.username = username.trim();
      }

      console.log('📤 [TransactionCalculator] API params:', params);

      let result: TransactionCalculatorData;
      if (selectedTab === 'CUSTOM USER') {
        result = await transactionCalculatorService.calculateUserTransactions(params);
      } else {
        result = await transactionCalculatorService.calculateTransactions(params);
      }

      console.log('📥 [TransactionCalculator] API result:', result);
      
      setData(result);
      enqueueSnackbar('Transaction calculation completed successfully!', { variant: 'success' });
    } catch (err: any) {
      console.error('❌ [TransactionCalculator] Error:', err);
      const errorMessage = err.message || 'Failed to calculate transactions';
      setError(errorMessage);
      enqueueSnackbar(errorMessage, { variant: 'error' });
    } finally {
      setLoading(false);
    }
  }, [selectedTab, customFromDate, customToDate, username, enqueueSnackbar]);

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - Transaction Calculator` : 'Transaction Calculator'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'xl'}>
        <CustomBreadcrumbs
          heading="Transaction Calculator"
          links={[
            { name: 'Dashboard', href: '/secure/protected/mavis_lab/admin' },
            { name: 'Transaction Calculator' },
          ]}
        />

        <Card sx={{ mb: 3 }}>
          <Box sx={{ p: 3 }}>
            {/* Time Range Tabs */}
            <Tabs
              value={selectedTab}
              onChange={handleTabChange}
              variant="scrollable"
              scrollButtons="auto"
              sx={{ mb: 3 }}
            >
              {TIME_RANGES.map((range) => (
                <Tab
                  key={range.value}
                  value={range.value}
                  label={range.label}
                  sx={{
                    '&.Mui-selected': {
                      color: 'primary.main',
                      fontWeight: 600,
                    },
                  }}
                />
              ))}
            </Tabs>

            {/* Custom Date Range */}
            {(selectedTab === 'CUSTOM' || selectedTab === 'CUSTOM USER') && (
              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={12} md={6}>
                  <LocalizationProvider dateAdapter={AdapterDateFns}>
                    <DatePicker
                      label="From Date"
                      value={customFromDate}
                      onChange={(newValue) => setCustomFromDate(newValue)}
                      renderInput={(params) => <TextField {...params} fullWidth />}
                    />
                  </LocalizationProvider>
                </Grid>
                <Grid item xs={12} md={6}>
                  <LocalizationProvider dateAdapter={AdapterDateFns}>
                    <DatePicker
                      label="To Date"
                      value={customToDate}
                      onChange={(newValue) => setCustomToDate(newValue)}
                      renderInput={(params) => <TextField {...params} fullWidth />}
                    />
                  </LocalizationProvider>
                </Grid>
              </Grid>
            )}

            {/* Username Input for Custom User */}
            {selectedTab === 'CUSTOM USER' && (
              <TextField
                fullWidth
                label="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username to analyze"
                sx={{ mb: 3 }}
              />
            )}

            {/* Calculate Button */}
            <Button
              fullWidth
              size="large"
              variant="contained"
              onClick={handleCalculate}
              disabled={loading}
              sx={{
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
                py: 1.5,
                '&:hover': {
                  bgcolor: 'primary.dark',
                },
                '&:disabled': {
                  bgcolor: 'grey.300',
                },
              }}
            >
              {loading ? (
                <Stack direction="row" alignItems="center" spacing={1}>
                  <CircularProgress size={20} color="inherit" />
                  <Typography>Calculating...</Typography>
                </Stack>
              ) : (
                'Proceed'
              )}
            </Button>
          </Box>
        </Card>

        {/* Error Alert */}
        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}



        {/* Results */}
        {data && (
          <>
            {/* Data Transactions - 2 per row */}
            <Card sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom sx={{ mb: 3 }}>
                Data Transactions
              </Typography>
              
              <Grid container spacing={2}>
                {/* MTN Gifting */}
                <Grid item xs={6}>
                  <Paper sx={{ p: 2, textAlign: 'center', height: '130px', display: 'flex', flexDirection: 'column', justifyContent: 'center', border: '1px solid #e0e0e0' }}>
                    <Typography variant="h6" fontWeight={600} sx={{ fontSize: '1rem' }}>
                      {data.mtn_g}
                    </Typography>
                    <Typography variant="body2" color="success.main" sx={{ mt: 0.5, fontSize: '0.875rem' }}>
                      ₦{fNumber(data.mtn_g_bal)}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, fontSize: '0.75rem' }}>
                      MTN Gifting
                    </Typography>
                  </Paper>
                </Grid>

                {/* MTN SME */}
                <Grid item xs={6}>
                  <Paper sx={{ p: 2, textAlign: 'center', height: '130px', display: 'flex', flexDirection: 'column', justifyContent: 'center', border: '1px solid #e0e0e0' }}>
                    <Typography variant="h6" fontWeight={600} sx={{ fontSize: '1rem' }}>
                      {data.mtn_sme}
                    </Typography>
                    <Typography variant="body2" color="success.main" sx={{ mt: 0.5, fontSize: '0.875rem' }}>
                      ₦{fNumber(data.mtn_sme_bal)}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, fontSize: '0.75rem' }}>
                      MTN SME
                    </Typography>
                  </Paper>
                </Grid>

                {/* MTN Corporate Gifting */}
                <Grid item xs={6}>
                  <Paper sx={{ p: 2, textAlign: 'center', height: '130px', display: 'flex', flexDirection: 'column', justifyContent: 'center', border: '1px solid #e0e0e0' }}>
                    <Typography variant="h6" fontWeight={600} sx={{ fontSize: '1rem' }}>
                      {data.mtn_cg}
                    </Typography>
                    <Typography variant="body2" color="success.main" sx={{ mt: 0.5, fontSize: '0.875rem' }}>
                      ₦{fNumber(data.mtn_cg_bal)}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, fontSize: '0.75rem' }}>
                      MTN Corporate Gifting
                    </Typography>
                  </Paper>
                </Grid>

                {/* Airtel Gifting */}
                <Grid item xs={6}>
                  <Paper sx={{ p: 2, textAlign: 'center', height: '130px', display: 'flex', flexDirection: 'column', justifyContent: 'center', border: '1px solid #e0e0e0' }}>
                    <Typography variant="h6" fontWeight={600} sx={{ fontSize: '1rem' }}>
                      {data.airtel_g}
                    </Typography>
                    <Typography variant="body2" color="success.main" sx={{ mt: 0.5, fontSize: '0.875rem' }}>
                      ₦{fNumber(data.airtel_g_bal)}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, fontSize: '0.75rem' }}>
                      Airtel Gifting
                    </Typography>
                  </Paper>
                </Grid>

                {/* Airtel SME */}
                <Grid item xs={6}>
                  <Paper sx={{ p: 2, textAlign: 'center', height: '130px', display: 'flex', flexDirection: 'column', justifyContent: 'center', border: '1px solid #e0e0e0' }}>
                    <Typography variant="h6" fontWeight={600} sx={{ fontSize: '1rem' }}>
                      {data.airtel_sme}
                    </Typography>
                    <Typography variant="body2" color="success.main" sx={{ mt: 0.5, fontSize: '0.875rem' }}>
                      ₦{fNumber(data.airtel_sme_bal)}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, fontSize: '0.75rem' }}>
                      Airtel SME
                    </Typography>
                  </Paper>
                </Grid>

                {/* Airtel Corporate Gifting */}
                <Grid item xs={6}>
                  <Paper sx={{ p: 2, textAlign: 'center', height: '130px', display: 'flex', flexDirection: 'column', justifyContent: 'center', border: '1px solid #e0e0e0' }}>
                    <Typography variant="h6" fontWeight={600} sx={{ fontSize: '1rem' }}>
                      {data.airtel_cg}
                    </Typography>
                    <Typography variant="body2" color="success.main" sx={{ mt: 0.5, fontSize: '0.875rem' }}>
                      ₦{fNumber(data.airtel_cg_bal)}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, fontSize: '0.75rem' }}>
                      Airtel Corporate Gifting
                    </Typography>
                  </Paper>
                </Grid>

                {/* GLO Gifting */}
                <Grid item xs={6}>
                  <Paper sx={{ p: 2, textAlign: 'center', height: '130px', display: 'flex', flexDirection: 'column', justifyContent: 'center', border: '1px solid #e0e0e0' }}>
                    <Typography variant="h6" fontWeight={600} sx={{ fontSize: '1rem' }}>
                      {data.glo_g}
                    </Typography>
                    <Typography variant="body2" color="success.main" sx={{ mt: 0.5, fontSize: '0.875rem' }}>
                      ₦{fNumber(data.glo_g_bal)}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, fontSize: '0.75rem' }}>
                      GLO Gifting
                    </Typography>
                  </Paper>
                </Grid>

                {/* GLO SME */}
                <Grid item xs={6}>
                  <Paper sx={{ p: 2, textAlign: 'center', height: '130px', display: 'flex', flexDirection: 'column', justifyContent: 'center', border: '1px solid #e0e0e0' }}>
                    <Typography variant="h6" fontWeight={600} sx={{ fontSize: '1rem' }}>
                      {data.glo_sme}
                    </Typography>
                    <Typography variant="body2" color="success.main" sx={{ mt: 0.5, fontSize: '0.875rem' }}>
                      ₦{fNumber(data.glo_sme_bal)}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, fontSize: '0.75rem' }}>
                      GLO SME
                    </Typography>
                  </Paper>
                </Grid>

                {/* GLO Corporate Gifting */}
                <Grid item xs={6}>
                  <Paper sx={{ p: 2, textAlign: 'center', height: '130px', display: 'flex', flexDirection: 'column', justifyContent: 'center', border: '1px solid #e0e0e0' }}>
                    <Typography variant="h6" fontWeight={600} sx={{ fontSize: '1rem' }}>
                      {data.glo_cg}
                    </Typography>
                    <Typography variant="body2" color="success.main" sx={{ mt: 0.5, fontSize: '0.875rem' }}>
                      ₦{fNumber(data.glo_cg_bal)}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, fontSize: '0.75rem' }}>
                      GLO Corporate Gifting
                    </Typography>
                  </Paper>
                </Grid>

                {/* 9MOBILE Gifting */}
                <Grid item xs={6}>
                  <Paper sx={{ p: 2, textAlign: 'center', height: '130px', display: 'flex', flexDirection: 'column', justifyContent: 'center', border: '1px solid #e0e0e0' }}>
                    <Typography variant="h6" fontWeight={600} sx={{ fontSize: '1rem' }}>
                      {data.mobile_g}
                    </Typography>
                    <Typography variant="body2" color="success.main" sx={{ mt: 0.5, fontSize: '0.875rem' }}>
                      ₦{fNumber(data.mobile_g_bal)}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, fontSize: '0.75rem' }}>
                      9MOBILE Gifting
                    </Typography>
                  </Paper>
                </Grid>

                {/* 9MOBILE SME */}
                <Grid item xs={6}>
                  <Paper sx={{ p: 2, textAlign: 'center', height: '130px', display: 'flex', flexDirection: 'column', justifyContent: 'center', border: '1px solid #e0e0e0' }}>
                    <Typography variant="h6" fontWeight={600} sx={{ fontSize: '1rem' }}>
                      {data.mobile_sme}
                    </Typography>
                    <Typography variant="body2" color="success.main" sx={{ mt: 0.5, fontSize: '0.875rem' }}>
                      ₦{fNumber(data.mobile_sme_bal)}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, fontSize: '0.75rem' }}>
                      9MOBILE SME
                    </Typography>
                  </Paper>
                </Grid>

                {/* 9MOBILE Corporate Gifting */}
                <Grid item xs={6}>
                  <Paper sx={{ p: 2, textAlign: 'center', height: '130px', display: 'flex', flexDirection: 'column', justifyContent: 'center', border: '1px solid #e0e0e0' }}>
                    <Typography variant="h6" fontWeight={600} sx={{ fontSize: '1rem' }}>
                      {data.mobile_cg}
                    </Typography>
                    <Typography variant="body2" color="success.main" sx={{ mt: 0.5, fontSize: '0.875rem' }}>
                      ₦{fNumber(data.mobile_cg_bal)}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, fontSize: '0.75rem' }}>
                      9MOBILE Corporate Gifting
                    </Typography>
                  </Paper>
                </Grid>
              </Grid>
            </Card>

            {/* Airtime Transactions - 2 per row */}
            <Card sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom sx={{ mb: 3 }}>
                Airtime Transactions
              </Typography>
              
              <Grid container spacing={2}>
                {/* MTN VTU */}
                <Grid item xs={6}>
                  <Paper sx={{ p: 2, textAlign: 'center', height: '130px', display: 'flex', flexDirection: 'column', justifyContent: 'center', border: '1px solid #e0e0e0' }}>
                    <Typography variant="h6" fontWeight={600} sx={{ fontSize: '1rem' }}>
                      ₦{fNumber(data.mtn_vtu)} Amount
                    </Typography>
                    <Typography variant="body2" color="success.main" sx={{ mt: 0.5, fontSize: '0.875rem' }}>
                      ₦{fNumber(data.mtn_vtu_d)} Amount Paid
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, fontSize: '0.75rem' }}>
                      MTN VTU
                    </Typography>
                  </Paper>
                </Grid>

                {/* MTN SNS */}
                <Grid item xs={6}>
                  <Paper sx={{ p: 2, textAlign: 'center', height: '130px', display: 'flex', flexDirection: 'column', justifyContent: 'center', border: '1px solid #e0e0e0' }}>
                    <Typography variant="h6" fontWeight={600} sx={{ fontSize: '1rem' }}>
                      ₦{fNumber(data.mtn_sns)} Amount
                    </Typography>
                    <Typography variant="body2" color="success.main" sx={{ mt: 0.5, fontSize: '0.875rem' }}>
                      ₦{fNumber(data.mtn_sns_d)} Amount Paid
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, fontSize: '0.75rem' }}>
                      MTN SNS
                    </Typography>
                  </Paper>
                </Grid>

                {/* Airtel VTU */}
                <Grid item xs={6}>
                  <Paper sx={{ p: 2, textAlign: 'center', height: '130px', display: 'flex', flexDirection: 'column', justifyContent: 'center', border: '1px solid #e0e0e0' }}>
                    <Typography variant="h6" fontWeight={600} sx={{ fontSize: '1rem' }}>
                      ₦{fNumber(data.airtel_vtu)} Amount
                    </Typography>
                    <Typography variant="body2" color="success.main" sx={{ mt: 0.5, fontSize: '0.875rem' }}>
                      ₦{fNumber(data.airtel_vtu_d)} Amount Paid
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, fontSize: '0.75rem' }}>
                      Airtel VTU
                    </Typography>
                  </Paper>
                </Grid>

                {/* Airtel SNS */}
                <Grid item xs={6}>
                  <Paper sx={{ p: 2, textAlign: 'center', height: '130px', display: 'flex', flexDirection: 'column', justifyContent: 'center', border: '1px solid #e0e0e0' }}>
                    <Typography variant="h6" fontWeight={600} sx={{ fontSize: '1rem' }}>
                      ₦{fNumber(data.airtel_sns)} Amount
                    </Typography>
                    <Typography variant="body2" color="success.main" sx={{ mt: 0.5, fontSize: '0.875rem' }}>
                      ₦{fNumber(data.airtel_sns_d)} Amount Paid
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, fontSize: '0.75rem' }}>
                      Airtel SNS
                    </Typography>
                  </Paper>
                </Grid>

                {/* GLO VTU */}
                <Grid item xs={6}>
                  <Paper sx={{ p: 2, textAlign: 'center', height: '130px', display: 'flex', flexDirection: 'column', justifyContent: 'center', border: '1px solid #e0e0e0' }}>
                    <Typography variant="h6" fontWeight={600} sx={{ fontSize: '1rem' }}>
                      ₦{fNumber(data.glo_vtu)} Amount
                    </Typography>
                    <Typography variant="body2" color="success.main" sx={{ mt: 0.5, fontSize: '0.875rem' }}>
                      ₦{fNumber(data.glo_vtu_d)} Amount Paid
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, fontSize: '0.75rem' }}>
                      GLO VTU
                    </Typography>
                  </Paper>
                </Grid>

                {/* GLO SNS */}
                <Grid item xs={6}>
                  <Paper sx={{ p: 2, textAlign: 'center', height: '130px', display: 'flex', flexDirection: 'column', justifyContent: 'center', border: '1px solid #e0e0e0' }}>
                    <Typography variant="h6" fontWeight={600} sx={{ fontSize: '1rem' }}>
                      ₦{fNumber(data.glo_sns)} Amount
                    </Typography>
                    <Typography variant="body2" color="success.main" sx={{ mt: 0.5, fontSize: '0.875rem' }}>
                      ₦{fNumber(data.glo_sns_d)} Amount Paid
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, fontSize: '0.75rem' }}>
                      GLO SNS
                    </Typography>
                  </Paper>
                </Grid>

                {/* 9MOBILE VTU */}
                <Grid item xs={6}>
                  <Paper sx={{ p: 2, textAlign: 'center', height: '130px', display: 'flex', flexDirection: 'column', justifyContent: 'center', border: '1px solid #e0e0e0' }}>
                    <Typography variant="h6" fontWeight={600} sx={{ fontSize: '1rem' }}>
                      ₦{fNumber(data.mobile_vtu)} Amount
                    </Typography>
                    <Typography variant="body2" color="success.main" sx={{ mt: 0.5, fontSize: '0.875rem' }}>
                      ₦{fNumber(data.mobile_vtu_d)} Amount Paid
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, fontSize: '0.75rem' }}>
                      9MOBILE VTU
                    </Typography>
                  </Paper>
                </Grid>

                {/* 9MOBILE SNS */}
                <Grid item xs={6}>
                  <Paper sx={{ p: 2, textAlign: 'center', height: '130px', display: 'flex', flexDirection: 'column', justifyContent: 'center', border: '1px solid #e0e0e0' }}>
                    <Typography variant="h6" fontWeight={600} sx={{ fontSize: '1rem' }}>
                      ₦{fNumber(data.mobile_sns)} Amount
                    </Typography>
                    <Typography variant="body2" color="success.main" sx={{ mt: 0.5, fontSize: '0.875rem' }}>
                      ₦{fNumber(data.mobile_sns_d)} Amount Paid
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, fontSize: '0.75rem' }}>
                      9MOBILE SNS
                    </Typography>
                  </Paper>
                </Grid>
              </Grid>
            </Card>

            {/* Educational Result Checker - 2 per row */}
            <Card sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom sx={{ mb: 3 }}>
                Educational Result Checker
              </Typography>
              
              <Grid container spacing={2}>
                {/* WAEC */}
                <Grid item xs={6}>
                  <Paper sx={{ p: 2, textAlign: 'center', height: '110px', display: 'flex', flexDirection: 'column', justifyContent: 'center', border: '1px solid #e0e0e0' }}>
                    <Typography variant="h6" fontWeight={600} sx={{ fontSize: '1rem' }}>
                      {fNumber(data.waec_q)}
                    </Typography>
                    <Typography variant="body2" color="success.main" sx={{ mt: 0.5, fontSize: '0.875rem' }}>
                      ₦{fNumber(data.waec)}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, fontSize: '0.75rem' }}>
                      WAEC
                    </Typography>
                  </Paper>
                </Grid>

                {/* NECO */}
                <Grid item xs={6}>
                  <Paper sx={{ p: 2, textAlign: 'center', height: '110px', display: 'flex', flexDirection: 'column', justifyContent: 'center', border: '1px solid #e0e0e0' }}>
                    <Typography variant="h6" fontWeight={600} sx={{ fontSize: '1rem' }}>
                      {fNumber(data.neco_q)}
                    </Typography>
                    <Typography variant="body2" color="success.main" sx={{ mt: 0.5, fontSize: '0.875rem' }}>
                      ₦{fNumber(data.neco)}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, fontSize: '0.75rem' }}>
                      NECO
                    </Typography>
                  </Paper>
                </Grid>

                {/* NABTEB */}
                <Grid item xs={6}>
                  <Paper sx={{ p: 2, textAlign: 'center', height: '110px', display: 'flex', flexDirection: 'column', justifyContent: 'center', border: '1px solid #e0e0e0' }}>
                    <Typography variant="h6" fontWeight={600} sx={{ fontSize: '1rem' }}>
                      {fNumber(data.nabteb_q)}
                    </Typography>
                    <Typography variant="body2" color="success.main" sx={{ mt: 0.5, fontSize: '0.875rem' }}>
                      ₦{fNumber(data.nabteb)}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, fontSize: '0.75rem' }}>
                      NABTEB
                    </Typography>
                  </Paper>
                </Grid>
              </Grid>
            </Card>

            {/* Cable Transaction - 2 per row */}
            <Card sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom sx={{ mb: 3 }}>
                Cable Transaction
              </Typography>
              
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Paper sx={{ p: 2, textAlign: 'center', height: '130px', display: 'flex', flexDirection: 'column', justifyContent: 'center', border: '1px solid #e0e0e0' }}>
                    <Typography variant="h6" fontWeight={600} sx={{ fontSize: '1rem' }}>
                      ₦{fNumber(data.dstv)} Amount
                    </Typography>
                    <Typography variant="body2" color="success.main" sx={{ mt: 0.5, fontSize: '0.875rem' }}>
                      ₦{fNumber(data.dstv_c)} Charges
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, fontSize: '0.75rem' }}>
                      DSTV
                    </Typography>
                  </Paper>
                </Grid>
                <Grid item xs={6}>
                  <Paper sx={{ p: 2, textAlign: 'center', height: '130px', display: 'flex', flexDirection: 'column', justifyContent: 'center', border: '1px solid #e0e0e0' }}>
                    <Typography variant="h6" fontWeight={600} sx={{ fontSize: '1rem' }}>
                      ₦{fNumber(data.gotv)} Amount
                    </Typography>
                    <Typography variant="body2" color="success.main" sx={{ mt: 0.5, fontSize: '0.875rem' }}>
                      ₦{fNumber(data.gotv_c)} Charges
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, fontSize: '0.75rem' }}>
                      GOTV
                    </Typography>
                  </Paper>
                </Grid>
                <Grid item xs={6}>
                  <Paper sx={{ p: 2, textAlign: 'center', height: '130px', display: 'flex', flexDirection: 'column', justifyContent: 'center', border: '1px solid #e0e0e0' }}>
                    <Typography variant="h6" fontWeight={600} sx={{ fontSize: '1rem' }}>
                      ₦{fNumber(data.startime)} Amount
                    </Typography>
                    <Typography variant="body2" color="success.main" sx={{ mt: 0.5, fontSize: '0.875rem' }}>
                      ₦{fNumber(data.startime_c)} Charges
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, fontSize: '0.75rem' }}>
                      STARTIME
                    </Typography>
                  </Paper>
                </Grid>
              </Grid>
            </Card>

            {/* Other Services - 2 per row */}
            <Card sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom sx={{ mb: 3 }}>
                Other Services
              </Typography>
              
              <Grid container spacing={2}>
                {/* Bulksms Transaction */}
                <Grid item xs={6}>
                  <Paper sx={{ p: 2, textAlign: 'center', height: '110px', display: 'flex', flexDirection: 'column', justifyContent: 'center', border: '1px solid #e0e0e0' }}>
                    <Typography variant="h6" fontWeight={600} sx={{ fontSize: '1rem' }}>
                      ₦{fNumber(data.bulksms)} Amount
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, fontSize: '0.75rem' }}>
                      BULKSMS
                    </Typography>
                  </Paper>
                </Grid>

                {/* Electricity Bill Transaction */}
                <Grid item xs={6}>
                  <Paper sx={{ p: 2, textAlign: 'center', height: '110px', display: 'flex', flexDirection: 'column', justifyContent: 'center', border: '1px solid #e0e0e0' }}>
                    <Typography variant="h6" fontWeight={600} sx={{ fontSize: '1rem' }}>
                      ₦{fNumber(data.bill)} Amount
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, fontSize: '0.75rem' }}>
                      ELECTRICITY BILL
                    </Typography>
                  </Paper>
                </Grid>

                {/* Airtime 2 Cash Transaction */}
                <Grid item xs={6}>
                  <Paper sx={{ p: 2, textAlign: 'center', height: '110px', display: 'flex', flexDirection: 'column', justifyContent: 'center', border: '1px solid #e0e0e0' }}>
                    <Typography variant="h6" fontWeight={600} sx={{ fontSize: '1rem' }}>
                      ₦{fNumber(data.cash_amount)} Amount
                    </Typography>
                    <Typography variant="body2" color="success.main" sx={{ mt: 0.5, fontSize: '0.875rem' }}>
                      ₦{fNumber(data.cash_pay)} Amount Paid
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, fontSize: '0.75rem' }}>
                      AIRTIME 2 CASH
                    </Typography>
                  </Paper>
                </Grid>
              </Grid>
            </Card>

            {/* Deposit Transaction */}
            <Card sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom sx={{ mb: 3 }}>
                Deposit Transaction
              </Typography>
              
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Paper sx={{ p: 2, textAlign: 'center', height: '130px', display: 'flex', flexDirection: 'column', justifyContent: 'center', border: '1px solid #e0e0e0' }}>
                    <Typography variant="h6" fontWeight={600} sx={{ fontSize: '1rem' }}>
                      ₦{fNumber(data.deposit_amount)} Amount
                    </Typography>
                    <Typography variant="body2" color="success.main" sx={{ mt: 0.5, fontSize: '0.875rem' }}>
                      ₦{fNumber(data.deposit_charges)} Charges
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, fontSize: '0.75rem' }}>
                      DEPOSIT
                    </Typography>
                  </Paper>
                </Grid>
              </Grid>
            </Card>

            {/* Summary Section with Circular Charts */}
            <Card sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom sx={{ mb: 3 }}>
                Summary
              </Typography>
              
              <Grid container spacing={3}>
                <Grid item xs={6}>
                  <Card sx={{ p: 3, textAlign: 'center', position: 'relative' }}>
                    <Box sx={{ 
                      position: 'relative', 
                      display: 'inline-flex',
                      mb: 2,
                      width: '100%',
                      justifyContent: 'center'
                    }}>
                      <Box sx={{ position: 'relative' }}>
                        <CircularProgress
                          variant="determinate"
                          value={100}
                          size={100}
                          thickness={4}
                          sx={{ 
                            color: (theme) => theme.palette.grey[100],
                            position: 'absolute',
                            left: 0,
                          }}
                        />
                        <CircularProgress
                          variant="determinate"
                          value={data.deposit_trans}
                          size={100}
                          thickness={4}
                          sx={{ 
                            color: 'success.main',
                            position: 'relative',
                            '& .MuiCircularProgress-circle': {
                              strokeLinecap: 'round',
                            },
                          }}
                        />
                        <Box
                          sx={{
                            top: 0,
                            left: 0,
                            bottom: 0,
                            right: 0,
                            position: 'absolute',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <Typography 
                            variant="h6" 
                            component="div" 
                            color="text.secondary"
                            sx={{ 
                              fontSize: '1rem',
                              fontWeight: 500
                            }}
                          >
                            {`${data.deposit_trans}%`}
                          </Typography>
                        </Box>
                      </Box>
                    </Box>
                    <Typography variant="h4" fontWeight={600}>
                      ₦{fNumber(data.deposit_amount)}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Total Money IN
                    </Typography>
                  </Card>
                </Grid>
                <Grid item xs={6}>
                  <Card sx={{ p: 3, textAlign: 'center', position: 'relative' }}>
                    <Box sx={{ 
                      position: 'relative', 
                      display: 'inline-flex',
                      mb: 2,
                      width: '100%',
                      justifyContent: 'center'
                    }}>
                      <Box sx={{ position: 'relative' }}>
                        <CircularProgress
                          variant="determinate"
                          value={100}
                          size={100}
                          thickness={4}
                          sx={{ 
                            color: (theme) => theme.palette.grey[100],
                            position: 'absolute',
                            left: 0,
                          }}
                        />
                        <CircularProgress
                          variant="determinate"
                          value={data.spend_trans}
                          size={100}
                          thickness={4}
                          sx={{ 
                            color: 'warning.main',
                            position: 'relative',
                            '& .MuiCircularProgress-circle': {
                              strokeLinecap: 'round',
                            },
                          }}
                        />
                        <Box
                          sx={{
                            top: 0,
                            left: 0,
                            bottom: 0,
                            right: 0,
                            position: 'absolute',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <Typography 
                            variant="h6" 
                            component="div" 
                            color="text.secondary"
                            sx={{ 
                              fontSize: '1rem',
                              fontWeight: 500
                            }}
                          >
                            {`${data.spend_trans}%`}
                          </Typography>
                        </Box>
                      </Box>
                    </Box>
                    <Typography variant="h4" fontWeight={600}>
                      ₦{fNumber(data.spend_amount)}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Total Money Out
                    </Typography>
                  </Card>
                </Grid>
              </Grid>
            </Card>
          </>
        )}
      </Container>
    </>
  );
}