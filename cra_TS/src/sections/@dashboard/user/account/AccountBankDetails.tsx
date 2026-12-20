import { useState, useEffect } from 'react';
// @mui
import {
  Box,
  Card,
  Stack,
  Typography,
  Alert,
  Divider,
  Paper,
  IconButton,
  Tooltip,
  Button,
  Chip,
  TextField,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  FormHelperText,
} from '@mui/material';
// hooks
import { useSnackbar } from '../../../../components/snackbar';
// components
import Iconify from '../../../../components/iconify';
import LoadingScreen from '../../../../components/loading-screen';
// services
import userAccountApi, { BankAccountData, BankDetailsRequest } from '../../../../services/user/userAccount';

// ----------------------------------------------------------------------

// Nigerian Banks List
const NIGERIAN_BANKS = [
  { name: 'Access Bank', code: '044' },
  { name: 'Citibank Nigeria', code: '023' },
  { name: 'Diamond Bank', code: '063' },
  { name: 'Ecobank Nigeria', code: '050' },
  { name: 'Fidelity Bank', code: '070' },
  { name: 'First Bank of Nigeria', code: '011' },
  { name: 'First City Monument Bank', code: '214' },
  { name: 'Guaranty Trust Bank', code: '058' },
  { name: 'Heritage Bank', code: '030' },
  { name: 'Keystone Bank', code: '082' },
  { name: 'Polaris Bank', code: '076' },
  { name: 'Providus Bank', code: '101' },
  { name: 'Stanbic IBTC Bank', code: '221' },
  { name: 'Standard Chartered Bank', code: '068' },
  { name: 'Sterling Bank', code: '232' },
  { name: 'Union Bank of Nigeria', code: '032' },
  { name: 'United Bank For Africa', code: '033' },
  { name: 'Unity Bank', code: '215' },
  { name: 'Wema Bank', code: '035' },
  { name: 'Zenith Bank', code: '057' },
  { name: 'Jaiz Bank', code: '301' },
  { name: 'Suntrust Bank', code: '100' },
  { name: 'Aso Savings and Loans', code: '401' },
  { name: 'Globus Bank', code: '103' },
  { name: 'Coronation Merchant Bank', code: '559' },
  { name: 'Kuda Bank', code: '090267' },
  { name: 'Opay', code: '999992' },
  { name: 'PalmPay', code: '999991' },
  { name: 'Moniepoint', code: '50515' },
];



export default function AccountBankDetails() {
  const { enqueueSnackbar } = useSnackbar();

  const [loading, setLoading] = useState(true);
  const [bankData, setBankData] = useState<BankAccountData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);

  // Debug state changes
  console.log('🔍 [BankDetails] Component state:', {
    loading,
    bankData: !!bankData,
    error: !!error,
    showAddForm
  });
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState<BankDetailsRequest>({
    bank_name: '',
    bank_code: '',
    account_number: '',
  });
  const [selectedBank, setSelectedBank] = useState('');

  // Load bank account data
  useEffect(() => {
    loadBankDetails();
  }, []);

  const loadBankDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        setError('Authentication required. Please login again.');
        return;
      }

      // Get bank account details
      const response = await userAccountApi.getBankDetails(userToken);
      
      if (response.status === 'success' && response.bank) {
        setBankData(response.bank);
        // Pre-populate form with existing data for editing
        setFormData({
          bank_name: response.bank.bank || '',
          bank_code: response.bank.bank_code || '',
          account_number: response.bank.account_number || '',
        });
        // Set selected bank if it matches our list
        const matchingBank = NIGERIAN_BANKS.find(bank =>
          bank.name === response.bank?.bank || bank.code === response.bank?.bank_code
        );
        if (matchingBank) {
          setSelectedBank(matchingBank.name);
        }
        console.log('🏦 [BankDetails] Data loaded:', response.bank);
      } else {
        // User doesn't have bank account yet - this is normal, not an error
        setBankData(null);
        // Reset form for new entry
        setFormData({
          bank_name: '',
          bank_code: '',
          account_number: '',
        });
        setSelectedBank('');
        console.log('ℹ️ [BankDetails] No bank account found - user needs to add one');
      }
    } catch (error: any) {
      console.error('❌ [BankDetails] Failed to load data:', error);

      // Check if it's the "not yet available" error (user has no bank account)
      if (error.response?.status === 403 &&
          (error.response?.data?.message === 'not yet availabale' ||
           error.response?.data?.message === 'not yet available')) {
        // This is normal - user just hasn't added bank account yet
        setBankData(null);
        console.log('ℹ️ [BankDetails] User has no bank account yet - showing add form');
        return;
      }

      // Handle other errors
      const errorMessage = userAccountApi.formatErrorMessage(error);
      setError(errorMessage);

      if (errorMessage.toLowerCase().includes('authentication')) {
        enqueueSnackbar(errorMessage, { variant: 'error' });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleBankSelection = (bankName: string) => {
    const selectedBankData = NIGERIAN_BANKS.find(bank => bank.name === bankName);
    if (selectedBankData) {
      setSelectedBank(bankName);
      setFormData({
        ...formData,
        bank_name: selectedBankData.name,
        bank_code: selectedBankData.code,
      });
      console.log('🏦 [BankDetails] Bank selected:', selectedBankData);
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text).then(() => {
      enqueueSnackbar(`${label} copied to clipboard!`, { variant: 'success' });
    }).catch(() => {
      enqueueSnackbar('Failed to copy to clipboard', { variant: 'error' });
    });
  };

  const handleAddBankAccount = async () => {
    try {
      setSubmitting(true);

      const userToken = localStorage.getItem('accessToken');
      if (!userToken) {
        enqueueSnackbar('Authentication required. Please login again.', { variant: 'error' });
        return;
      }

      // Validate form data
      const validation = userAccountApi.validateBankData(formData);
      if (!validation.isValid) {
        enqueueSnackbar(validation.errors[0], { variant: 'error' });
        return;
      }

      const response = await userAccountApi.updateBankDetails(userToken, formData);

      if (response.status === 'success') {
        enqueueSnackbar('Bank account added successfully!', { variant: 'success' });
        setShowAddForm(false);
        setFormData({ bank_name: '', bank_code: '', account_number: '' });
        // Reload bank details
        await loadBankDetails();
      } else {
        enqueueSnackbar(response.message || 'Failed to add bank account', { variant: 'error' });
      }
    } catch (error: any) {
      console.error('❌ [BankDetails] Failed to add bank account:', error);
      const errorMessage = userAccountApi.formatErrorMessage(error);
      enqueueSnackbar(errorMessage, { variant: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingScreen />;
  }

  if (error) {
    return (
      <Card sx={{ p: 3 }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
        <Box display="flex" justifyContent="center" gap={2}>
          <Button 
            variant="outlined" 
            onClick={loadBankDetails}
            startIcon={<Iconify icon="eva:refresh-fill" />}
          >
            Retry
          </Button>
          <Button
            variant="contained"
            startIcon={<Iconify icon="eva:plus-fill" />}
            onClick={() => {
              console.log('🔘 [BankDetails] Add Bank Account button clicked');
              setShowAddForm(true);
            }}
          >
            Add Bank Account
          </Button>
        </Box>
      </Card>
    );
  }

  // Always show the form - either for adding new account or editing existing one
  const isEditing = !!bankData;

  return (
    <Card sx={{ p: 3 }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 3 }}>
        <Typography variant="h6">
          {isEditing ? 'Edit Bank Account' : 'Add Bank Account'}
        </Typography>
        <Stack direction="row" spacing={1}>
          <Tooltip title="Refresh Details">
            <IconButton onClick={loadBankDetails} color="primary">
              <Iconify icon="eva:refresh-fill" />
            </IconButton>
          </Tooltip>
        </Stack>
      </Stack>

      <Alert severity={isEditing ? "info" : "warning"} sx={{ mb: 3 }}>
        {isEditing
          ? "Your current bank account details. You can edit them below."
          : "Add your bank account details to receive payments and withdrawals."
        }
      </Alert>

      {/* Bank Account Form */}
      <Stack spacing={3}>
        <FormControl fullWidth>
          <InputLabel>Select Bank</InputLabel>
          <Select
            value={selectedBank}
            label="Select Bank"
            onChange={(e) => handleBankSelection(e.target.value)}
          >
            {NIGERIAN_BANKS.map((bank) => (
              <MenuItem key={bank.code} value={bank.name}>
                <Stack direction="row" justifyContent="space-between" width="100%">
                  <Typography>{bank.name}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {bank.code}
                  </Typography>
                </Stack>
              </MenuItem>
            ))}
          </Select>
          <FormHelperText>
            Select your bank from the list. Bank code will be auto-filled.
          </FormHelperText>
        </FormControl>

        <TextField
          fullWidth
          label="Bank Code"
          value={formData.bank_code}
          InputProps={{
            readOnly: true,
          }}
          placeholder="Auto-filled when bank is selected"
          helperText="Bank code is automatically filled when you select a bank"
          sx={{
            '& .MuiInputBase-input': {
              bgcolor: 'action.hover',
            },
          }}
        />

        <TextField
          fullWidth
          label="Account Number"
          value={formData.account_number}
          onChange={(e) => setFormData({ ...formData, account_number: e.target.value })}
          placeholder="e.g., 1234567890"
          helperText="10-digit account number"
        />

        {/* Current Account Display (if editing) */}
        {isEditing && (
          <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.neutral' }}>
            <Typography variant="subtitle2" gutterBottom>
              Current Account Details:
            </Typography>
            <Stack spacing={1}>
              <Typography variant="body2">
                <strong>Bank:</strong> {bankData.bank}
              </Typography>
              <Typography variant="body2">
                <strong>Account Name:</strong> {bankData.bank_name}
              </Typography>
              <Typography variant="body2">
                <strong>Account Number:</strong> {bankData.account_number}
              </Typography>
              <Typography variant="body2">
                <strong>Bank Code:</strong> {bankData.bank_code}
              </Typography>
            </Stack>
          </Paper>
        )}

        {/* Action Buttons */}
        <Stack direction="row" spacing={2}>
          <Button
            variant="contained"
            onClick={handleAddBankAccount}
            disabled={submitting}
            startIcon={<Iconify icon={isEditing ? "eva:edit-fill" : "eva:plus-fill"} />}
            fullWidth
          >
            {submitting ? 'Verifying...' : (isEditing ? 'Update Account' : 'Add Account')}
          </Button>

          {isEditing && (
            <Button
              variant="outlined"
              onClick={loadBankDetails}
              startIcon={<Iconify icon="eva:refresh-fill" />}
            >
              Reset
            </Button>
          )}
        </Stack>
      </Stack>

      {/* Additional Info */}
      <Box sx={{ mt: 3 }}>
        <Typography variant="caption" color="text.secondary">
          {isEditing ? `Account added: ${bankData.date || 'Unknown'}` : 'Fill the form above to add your bank account'}
        </Typography>
      </Box>
    </Card>
  );
}
