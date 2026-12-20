import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useSnackbar } from 'notistack';
import {
  Container,
  Typography,
  Card,
  CardContent,
  Grid,
  TextField,
  Stack,
  Box,
  Alert,
  Switch,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  useTheme,
  useMediaQuery,
  Autocomplete,
  Chip,
} from '@mui/material';
import { LoadingButton } from '@mui/lab';
// hooks
import { useSettings } from '../../../../../../hooks/useSettings';

// components
import { useSettingsContext } from '../../../../../../components/settings';
import CustomBreadcrumbs from '../../../../../../components/custom-breadcrumbs';

// routes
import { PATH_ADMIN } from '../../../../../../routes/paths';
// services
import { walletManagementService, CreditDebitData, UserSearchResult } from '../../../../../../services/admin/wallet-management';

// ----------------------------------------------------------------------

export default function CreditDebitUserPage() {
  const navigate = useNavigate();
  const { username: usernameParam } = useParams<{ username: string }>();
  const [searchParams] = useSearchParams();
  const { enqueueSnackbar } = useSnackbar();
  const { themeStretch } = useSettingsContext();
  const { general } = useSettings();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [searchResults, setSearchResults] = useState<UserSearchResult[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);

  const [formData, setFormData] = useState({
    user_username: '',
    wallet: 'wallet', // default to Wallet
    amount: '',
    credit: 'credit', // 'credit' or 'debit'
    reason: 'manuel funding',
    isnotif: true,
  });

  // Pre-fill username from path param or ?username= query
  useEffect(() => {
    const usernameFromQuery = searchParams.get('username');
    const username = usernameParam || usernameFromQuery;
    if (username && typeof username === 'string') {
      setFormData((prev) => ({
        ...prev,
        user_username: username,
      }));
    }
  }, [usernameParam, searchParams]);

  const handleInputChange = (field: string) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [field]: event.target.value
    }));
  };

  const handleSelectChange = (field: string) => (event: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: event.target.value
    }));
  };

  // Handle user search with debouncing
  const handleUserSearch = async (searchTerm: string) => {
    if (searchTerm.length < 3) {
      setSearchResults([]);
      return;
    }

    try {
      setSearchLoading(true);
      const userToken = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;

      if (!userToken) {
        return;
      }

      const results = await walletManagementService.searchUsers(userToken, searchTerm);
      setSearchResults(results);
    } catch (error) {
      console.error('Search error:', error);
      setSearchResults([]);
    } finally {
      setSearchLoading(false);
    }
  };

  // Debounce search function
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (formData.user_username.length >= 3) {
        handleUserSearch(formData.user_username);
      } else {
        setSearchResults([]);
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [formData.user_username]);

  const handleSubmit = async (action: 'stay' | 'history') => {
    try {
      setLoading(true);
      setErrors([]);

      // Get user token from localStorage
      const userToken = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
      
      if (!userToken) {
        setErrors(['User authentication required']);
        return;
      }

      // Validation
      if (!formData.user_username.trim()) {
        setErrors(['Username is required']);
        return;
      }
      if (!formData.amount.trim()) {
        setErrors(['Amount is required']);
        return;
      }
      if (parseFloat(formData.amount) <= 0) {
        setErrors(['Amount must be greater than 0']);
        return;
      }
      if (!formData.reason.trim()) {
        setErrors(['Reason is required']);
        return;
      }

      const transactionData: CreditDebitData = {
        user_username: formData.user_username,
        wallet: formData.wallet,
        amount: parseFloat(formData.amount),
        credit: formData.credit,
        reason: formData.reason,
        isnotif: formData.isnotif,
      };

      await walletManagementService.creditDebitUser(userToken, transactionData);
      
      // Show success notification
      const actionText = formData.credit === 'credit' ? 'credited' : 'debited';
      const getWalletDisplayName = (wallet: string) => {
        const walletMap: { [key: string]: string } = {
          'wallet': 'User Wallet',
          'mtn_cg_bal': 'MTN CG Wallet',
          'mtn_g_bal': 'MTN Gifting Wallet',
          'mtn_sme_bal': 'MTN SME Wallet',
          'airtel_cg_bal': 'Airtel CG Wallet',
          'airtel_g_bal': 'Airtel Gifting Wallet',
          'airtel_sme_bal': 'Airtel SME Wallet',
          'glo_cg_bal': 'Glo CG Wallet',
          'glo_g_bal': 'Glo Gifting Wallet',
          'glo_sme_bal': 'Glo SME Wallet',
          'mobile_cg_bal': '9Mobile CG Wallet',
          'mobile_g_bal': '9Mobile Gifting Wallet',
          'mobile_sme_bal': '9Mobile SME Wallet',
        };
        return walletMap[wallet] || wallet;
      };
      const walletText = getWalletDisplayName(formData.wallet);
      enqueueSnackbar(`User ${actionText} successfully! ₦${formData.amount} ${actionText} to ${walletText}`, {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });

      // Handle different actions
      if (action === 'history') {
        // Redirect to funding history
        navigate('/secure/protected/mavis_lab/admin/funding-history');
      } else {
        // Stay on the page - reset form but keep username
        setFormData(prev => ({
          user_username: prev.user_username, // Keep the username
          wallet: 'wallet',
          amount: '',
          credit: 'credit',
          reason: 'manuel funding',
          isnotif: true,
        }));
      }

    } catch (error: any) {
      // Show error notification
      enqueueSnackbar(error.message || 'Transaction failed', { 
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
      setErrors([error.message || 'Transaction failed']);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - Credit/Debit User Wallet` : 'Credit/Debit User Wallet'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs
          heading="Credit / Debit User Wallet"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'user-list' },
          ]}
        />

        {errors.length > 0 && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {errors.map((error, index) => (
              <div key={index}>{error}</div>
            ))}
          </Alert>
        )}

        <Grid container spacing={3}>
          <Grid item xs={12} md={6} lg={5}>
            <Box sx={{ maxWidth: isMobile ? '100%' : '500px' }}>
              <Box component="form" onSubmit={(e) => e.preventDefault()}>
                <Stack spacing={isMobile ? 2.5 : 3}>
                    <Box>
                      <Typography variant="body2" sx={{ mb: 1, color: 'text.secondary', fontWeight: 500 }}>
                        User Username
                      </Typography>
                      <Autocomplete
                        freeSolo
                        options={searchResults}
                        loading={searchLoading}
                        getOptionLabel={(option) => {
                          if (typeof option === 'string') return option;
                          return option.username;
                        }}
                        renderOption={(props, option) => (
                          <Box component="li" {...props} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', py: 1 }}>
                            <Typography variant="body2" sx={{ fontWeight: 500 }}>
                              {option.username}
                            </Typography>
                            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                              {option.name} • {option.email} • ₦{option.bal?.toLocaleString()}
                            </Typography>
                          </Box>
                        )}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            fullWidth
                            placeholder="Type at least 3 characters to search..."
                            size="medium"
                            sx={{
                              '& .MuiOutlinedInput-root': {
                                borderRadius: 1,
                                backgroundColor: '#F8F9FA',
                                border: '1px solid #E9ECEF',
                                '&:hover': {
                                  borderColor: '#DEE2E6',
                                },
                                '&.Mui-focused': {
                                  borderColor: 'primary.main',
                                  backgroundColor: '#FFFFFF',
                                },
                              },
                              '& .MuiOutlinedInput-input': {
                                padding: '12px 14px',
                              },
                              '& .MuiInputLabel-root': {
                                display: 'none',
                              },
                            }}
                          />
                        )}
                        value={formData.user_username}
                        onInputChange={(event, newValue) => {
                          setFormData(prev => ({
                            ...prev,
                            user_username: newValue
                          }));
                        }}
                        onChange={(event, newValue) => {
                          if (typeof newValue === 'object' && newValue) {
                            setFormData(prev => ({
                              ...prev,
                              user_username: newValue.username
                            }));
                          }
                        }}
                        noOptionsText={
                          formData.user_username.length < 3
                            ? "Type at least 3 characters to search"
                            : "No users found"
                        }
                      />
                    </Box>

                    <Box>
                      <Typography variant="body2" sx={{ mb: 1, color: 'text.secondary', fontWeight: 500 }}>
                        Debit/Credit
                      </Typography>
                      <FormControl fullWidth size="medium">
                        <Select
                          value={formData.credit}
                          onChange={handleSelectChange('credit')}
                          displayEmpty
                          sx={{
                            borderRadius: 1,
                            backgroundColor: '#F8F9FA',
                            border: '1px solid #E9ECEF',
                            '&:hover': {
                              borderColor: '#DEE2E6',
                            },
                            '&.Mui-focused': {
                              borderColor: 'primary.main',
                              backgroundColor: '#FFFFFF',
                            },
                            '& .MuiSelect-select': {
                              padding: '12px 14px',
                            },
                          }}
                        >
                          <MenuItem value="credit">Credit User</MenuItem>
                          <MenuItem value="debit">Debit User</MenuItem>
                        </Select>
                      </FormControl>
                    </Box>

                    <Box>
                      <Typography variant="body2" sx={{ mb: 1, color: 'text.secondary', fontWeight: 500 }}>
                        Wallet Funding
                      </Typography>
                      <FormControl fullWidth size="medium">
                        <Select
                          value={formData.wallet}
                          onChange={handleSelectChange('wallet')}
                          displayEmpty
                          sx={{
                            borderRadius: 1,
                            backgroundColor: '#F8F9FA',
                            border: '1px solid #E9ECEF',
                            '&:hover': {
                              borderColor: '#DEE2E6',
                            },
                            '&.Mui-focused': {
                              borderColor: 'primary.main',
                              backgroundColor: '#FFFFFF',
                            },
                            '& .MuiSelect-select': {
                              padding: '12px 14px',
                            },
                          }}
                        >
                          <MenuItem value="wallet">User Wallet</MenuItem>
                          <MenuItem value="mtn_cg_bal">MTN CG Wallet</MenuItem>
                          <MenuItem value="mtn_g_bal">MTN Gifting Wallet</MenuItem>
                          <MenuItem value="mtn_sme_bal">MTN SME Wallet</MenuItem>
                          <MenuItem value="airtel_cg_bal">Airtel CG Wallet</MenuItem>
                          <MenuItem value="airtel_g_bal">Airtel Gifting Wallet</MenuItem>
                          <MenuItem value="airtel_sme_bal">Airtel SME Wallet</MenuItem>
                          <MenuItem value="glo_cg_bal">Glo CG Wallet</MenuItem>
                          <MenuItem value="glo_g_bal">Glo Gifting Wallet</MenuItem>
                          <MenuItem value="glo_sme_bal">Glo SME Wallet</MenuItem>
                          <MenuItem value="mobile_cg_bal">9Mobile CG Wallet</MenuItem>
                          <MenuItem value="mobile_g_bal">9Mobile Gifting Wallet</MenuItem>
                          <MenuItem value="mobile_sme_bal">9Mobile SME Wallet</MenuItem>
                        </Select>
                      </FormControl>
                    </Box>

                    <Box>
                      <Typography variant="body2" sx={{ mb: 1, color: 'text.secondary', fontWeight: 500 }}>
                        Amount
                      </Typography>
                      <TextField
                        fullWidth
                        value={formData.amount}
                        onChange={handleInputChange('amount')}
                        placeholder=""
                        type="number"
                        size="medium"
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 1,
                            backgroundColor: '#F8F9FA',
                            border: '1px solid #E9ECEF',
                            '&:hover': {
                              borderColor: '#DEE2E6',
                            },
                            '&.Mui-focused': {
                              borderColor: 'primary.main',
                              backgroundColor: '#FFFFFF',
                            },
                          },
                          '& .MuiOutlinedInput-input': {
                            padding: '12px 14px',
                          },
                          '& .MuiInputLabel-root': {
                            display: 'none',
                          },
                        }}
                      />
                    </Box>

                    <Box>
                      <Typography variant="body2" sx={{ mb: 1, color: 'text.secondary', fontWeight: 500 }}>
                        Reason
                      </Typography>
                      <TextField
                        fullWidth
                        multiline
                        rows={4}
                        value={formData.reason}
                        onChange={handleInputChange('reason')}
                        placeholder="Reason"
                        size="medium"
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 1,
                            backgroundColor: '#F8F9FA',
                            border: '1px solid #E9ECEF',
                            '&:hover': {
                              borderColor: '#DEE2E6',
                            },
                            '&.Mui-focused': {
                              borderColor: 'primary.main',
                              backgroundColor: '#FFFFFF',
                            },
                          },
                          '& .MuiOutlinedInput-input': {
                            padding: '12px 14px',
                          },
                          '& .MuiInputLabel-root': {
                            display: 'none',
                          },
                        }}
                      />
                    </Box>

                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 1 }}>
                      <Typography variant="body1" sx={{ color: 'text.primary', fontWeight: 500 }}>
                        Email Notification
                      </Typography>
                      <Switch
                        checked={formData.isnotif}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          isnotif: e.target.checked
                        }))}
                        size={isMobile ? "small" : "medium"}
                        sx={{
                          '& .MuiSwitch-switchBase.Mui-checked': {
                            color: 'primary.main',
                          },
                          '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                            backgroundColor: 'primary.main',
                          },
                        }}
                      />
                    </Box>

                    <Stack direction={isMobile ? "column" : "row"} spacing={2} sx={{ mt: 3 }}>
                      <LoadingButton
                        fullWidth
                        size="large"
                        variant="contained"
                        color="primary"
                        loading={loading}
                        onClick={() => handleSubmit('stay')}
                        sx={{
                          py: isMobile ? 1.5 : 2,
                          px: 3,
                          fontSize: isMobile ? '0.9rem' : '1rem',
                          fontWeight: 600,
                          borderRadius: 1.5,
                        }}
                      >
                        {loading ? 'Processing...' : 'Fund and Stay'}
                      </LoadingButton>

                      <LoadingButton
                        fullWidth
                        size="large"
                        variant="outlined"
                        color="primary"
                        loading={loading}
                        onClick={() => handleSubmit('history')}
                        sx={{
                          py: isMobile ? 1.5 : 2,
                          px: 3,
                          fontSize: isMobile ? '0.9rem' : '1rem',
                          fontWeight: 600,
                          borderRadius: 1.5,
                        }}
                      >
                        {loading ? 'Processing...' : 'Fund and Go to History'}
                      </LoadingButton>
                    </Stack>
                  </Stack>
                </Box>
              </Box>
            </Grid>
          </Grid>
      </Container>
    </>
  );
}

// ----------------------------------------------------------------------
