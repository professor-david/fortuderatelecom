import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
// @mui
import {
  Container,
  Card,
  Stack,
  Typography,
  Alert,
  TextField,
  Button,
  Box,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Breadcrumbs,
  Link,
} from '@mui/material';
// hooks
import { useSettings } from '../../../hooks/useSettings';
import { useSettingsContext } from '../../../components/settings';
import { useAuthContext } from '../../../auth/useAuthContext';
import { useSnackbar } from '../../../components/snackbar';
// routes
import { PATH_DASHBOARD } from '../../../routes/paths';
// components
import { Helmet } from 'react-helmet-async';
// services
import { kycService, KycUpdateRequest } from '../../../services/user/kyc';

// ----------------------------------------------------------------------

export default function KycPage() {
  const navigate = useNavigate();
  const { themeStretch } = useSettingsContext();
  const { general } = useSettings();
  const { enqueueSnackbar } = useSnackbar();
  const { user, refreshUser } = useAuthContext();

  const [loading, setLoading] = useState(false);
  const [kycType, setKycType] = useState<'bvn' | 'nin' | ''>('');
  const [formData, setFormData] = useState({
    bvn_number: '',
    nin_number: '',
    date_of_birth: '',
  });
  const [errors, setErrors] = useState<{
    bvn_number?: string;
    nin_number?: string;
    date_of_birth?: string;
    general?: string;
  }>({});

  // Format date for backend (d-M-Y format)
  const formatDateForBackend = (dateString: string): string => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, '0');
    const monthNames = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
    ];
    const month = monthNames[date.getMonth()];
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };

  const validateForm = (): boolean => {
    const newErrors: typeof errors = {};

    if (!kycType) {
      newErrors.general = 'Please select BVN or NIN';
      setErrors(newErrors);
      return false;
    }

    if (kycType === 'bvn') {
      if (!formData.bvn_number) {
        newErrors.bvn_number = 'BVN is required';
      } else if (formData.bvn_number.length < 11 || formData.bvn_number.length > 11 || !/^\d+$/.test(formData.bvn_number)) {
        newErrors.bvn_number = 'BVN must be 11 digits';
      }
      if (!formData.date_of_birth) {
        newErrors.date_of_birth = 'Date of birth is required';
      } else {
        const date = new Date(formData.date_of_birth);
        if (isNaN(date.getTime()) || date >= new Date()) {
          newErrors.date_of_birth = 'Invalid date';
        }
      }
    } else if (kycType === 'nin') {
      if (!formData.nin_number) {
        newErrors.nin_number = 'NIN is required';
      } else if (formData.nin_number.length < 11 || formData.nin_number.length > 11 || !/^\d+$/.test(formData.nin_number)) {
        newErrors.nin_number = 'NIN must be 11 digits';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    // Get token from localStorage (same as other pages)
    const accessToken = localStorage.getItem('accessToken');

    if (!accessToken) {
      enqueueSnackbar('Authentication required. Please login again.', { variant: 'error' });
      return;
    }

    setLoading(true);
    setErrors({});

    try {
      const requestData: Omit<KycUpdateRequest, 'token'> = {
        data: {
          ...(kycType === 'bvn' && formData.bvn_number && { bvn_number: formData.bvn_number }),
          ...(kycType === 'nin' && formData.nin_number && { nin_number: formData.nin_number }),
          ...(kycType === 'bvn' && formData.date_of_birth && {
            date_of_birth: formatDateForBackend(formData.date_of_birth),
          }),
        },
      };

      const response = await kycService.updateKyc(accessToken, requestData);

      if (response.status === 'success') {
        enqueueSnackbar(response.message || 'KYC updated successfully!', {
          variant: 'success',
        });

        // Reset form
        setKycType('');
        setFormData({
          bvn_number: '',
          nin_number: '',
          date_of_birth: '',
        });

        // Refresh KYC status, then go to dashboard
        try {
          await refreshUser?.();
        } catch (refreshError) {
          console.warn('Failed to refresh user after KYC:', refreshError);
        }
        navigate(PATH_DASHBOARD.general.app);
      } else {
        throw new Error(response.message || 'Failed to update KYC');
      }
    } catch (error: any) {
      console.error('KYC update error:', error);
      const errorMessage =
        error.message || 'Failed to update KYC. Please try again.';
      setErrors({ general: errorMessage });
      enqueueSnackbar(errorMessage, { variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: keyof typeof formData) => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const value = e.target.value;
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear error for this field
    if (errors[field as keyof typeof errors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name
            ? `${general.app_name} - KYC Verification`
            : 'KYC Verification'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <Box sx={{ py: 4 }}>
          {/* Header */}
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
            KYC Verification
          </Typography>

          {/* Breadcrumb */}
          <Breadcrumbs separator="." sx={{ mb: 4 }}>
            <Link href="/dashboard" color="primary" underline="hover">
              Dashboard
            </Link>
            <Typography color="text.primary">KYC</Typography>
          </Breadcrumbs>

          {/* Form */}
          <Box sx={{ maxWidth: 500, mx: { xs: 'auto', md: 0 } }}>
            <Card sx={{ p: 3 }}>
              <Stack spacing={3}>
                {errors.general && (
                  <Alert severity="error">{errors.general}</Alert>
                )}

                <Box component="form" onSubmit={handleSubmit}>
                  <Stack spacing={3}>
                    {/* KYC Type Selection */}
                    <FormControl fullWidth>
                      <InputLabel>Select Type</InputLabel>
                      <Select
                        value={kycType}
                        onChange={(e) => {
                          setKycType(e.target.value as 'bvn' | 'nin');
                          setFormData({
                            bvn_number: '',
                            nin_number: '',
                            date_of_birth: '',
                          });
                          setErrors({});
                        }}
                        label="Select Type"
                      >
                        <MenuItem value="bvn">BVN</MenuItem>
                        <MenuItem value="nin">NIN</MenuItem>
                      </Select>
                    </FormControl>

                    {/* BVN Input */}
                    {kycType === 'bvn' && (
                      <>
                        <TextField
                          fullWidth
                          label="BVN"
                          placeholder="Enter 11 digit BVN"
                          value={formData.bvn_number}
                          onChange={handleChange('bvn_number')}
                          error={!!errors.bvn_number}
                          helperText={errors.bvn_number}
                          inputProps={{
                            minLength: 11,
                            maxLength: 11,
                            pattern: '[0-9]*',
                          }}
                        />
                        <TextField
                          fullWidth
                          type="date"
                          label="Date of Birth"
                          value={formData.date_of_birth}
                          onChange={handleChange('date_of_birth')}
                          error={!!errors.date_of_birth}
                          helperText={errors.date_of_birth}
                          InputLabelProps={{
                            shrink: true,
                          }}
                        />
                      </>
                    )}

                    {/* NIN Input */}
                    {kycType === 'nin' && (
                      <TextField
                        fullWidth
                        label="NIN"
                        placeholder="Enter 11 digit NIN"
                        value={formData.nin_number}
                        onChange={handleChange('nin_number')}
                        error={!!errors.nin_number}
                        helperText={errors.nin_number}
                        inputProps={{
                          minLength: 11,
                          maxLength: 11,
                          pattern: '[0-9]*',
                        }}
                      />
                    )}

                    {/* Submit Button */}
                    <Button
                      type="submit"
                      variant="contained"
                      size="large"
                      fullWidth
                      disabled={loading || !kycType}
                      sx={{
                        py: 2,
                        bgcolor: 'primary.main',
                        '&:hover': {
                          bgcolor: 'primary.dark',
                        },
                      }}
                    >
                      {loading ? (
                        <Box display="flex" alignItems="center" gap={1}>
                          <CircularProgress size={20} color="inherit" />
                          Verifying...
                        </Box>
                      ) : (
                        'Submit'
                      )}
                    </Button>
                  </Stack>
                </Box>
              </Stack>
            </Card>
          </Box>
        </Box>
      </Container>
    </>
  );
}

