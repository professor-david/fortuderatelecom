import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
// @mui
import {
  Container,
  Typography,
  Card,
  CardContent,
  TextField,
  Button,
  Stack,
  Box,
  Alert,
  Grid,
  MenuItem,
  Chip,
} from '@mui/material';
// hooks
import { useSettings } from '../../../../../hooks/useSettings';
// components
import { useSettingsContext } from '../../../../../components/settings';
import CustomBreadcrumbs from '../../../../../components/custom-breadcrumbs';
import { useSnackbar } from '../../../../../components/snackbar';
// routes
import { PATH_ADMIN } from '../../../../../routes/paths';
// services
import {
  paymentKeyService,
  PaymentKeyData,
  MaskedKeys,
} from '../../../../../services/admin/payment-key';

// ----------------------------------------------------------------------

const emptyMasked: MaskedKeys = {
  payvessel_api_key: null,
  payvessel_api_secret: null,
  payvessel_business_id: null,
  virjupay_api_key: null,
  virjupay_api_secret: null,
  virjupay_business_id: null,
};

function MaskedBadge({ value }: { value: string | null }) {
  if (!value) return null;
  return (
    <Chip
      label={`Current: ${value}`}
      size="small"
      variant="outlined"
      color="default"
      sx={{ fontFamily: 'monospace', fontSize: '0.75rem', mt: -1.5 }}
    />
  );
}

// ----------------------------------------------------------------------

export default function PaymentKeyPage() {
  const { general } = useSettings();
  const { themeStretch } = useSettingsContext();
  const { enqueueSnackbar } = useSnackbar();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [maskedKeys, setMaskedKeys] = useState<MaskedKeys>(emptyMasked);
  const [formData, setFormData] = useState<PaymentKeyData>({
    min: '',
    max: '',
    account_number: '',
    bank_name: '',
    account_name: '',
    payvessel_api_key: '',
    payvessel_api_secret: '',
    payvessel_business_id: '',
    payvessel_charge: '',
    payvessel_charge_type: 'fixed',
    virjupay_api_key: '',
    virjupay_api_secret: '',
    virjupay_business_id: '',
    virjupay_charge: '',
  });
  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const { formData: data, maskedKeys: mk } = await paymentKeyService.getPaymentKeys();
        setFormData(data);
        setMaskedKeys(mk);
      } catch (error: any) {
        setErrors([error.message || 'Failed to load payment keys']);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleInputChange =
    (field: keyof PaymentKeyData) => (event: React.ChangeEvent<HTMLInputElement>) => {
      setFormData((prev) => ({ ...prev, [field]: event.target.value }));
      if (errors.length > 0) setErrors([]);
    };

  const getToken = () =>
    typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;

  const handleSubmitPayvessel = async (event: React.FormEvent) => {
    event.preventDefault();
    const userToken = getToken();
    if (!userToken) {
      setErrors(['User authentication required']);
      return;
    }
    try {
      setSubmitting(true);
      setErrors([]);
      await paymentKeyService.updatePayvesselKeys(userToken, {
        payvessel_api_key: formData.payvessel_api_key,
        payvessel_api_secret: formData.payvessel_api_secret,
        payvessel_business_id: formData.payvessel_business_id,
        payvessel_charge: formData.payvessel_charge,
        payvessel_charge_type: formData.payvessel_charge_type,
      });
      enqueueSnackbar('Payvessel settings updated successfully!', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' },
      });
      const refreshed = await paymentKeyService.getPaymentKeys();
      setMaskedKeys(refreshed.maskedKeys);
      setFormData((prev) => ({
        ...prev,
        payvessel_api_key: '',
        payvessel_api_secret: '',
        payvessel_business_id: '',
        payvessel_charge: refreshed.formData.payvessel_charge,
        payvessel_charge_type: refreshed.formData.payvessel_charge_type,
      }));
    } catch (error: any) {
      enqueueSnackbar(error.message || 'Failed to update Payvessel settings', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' },
      });
      setErrors([error.message || 'Failed to update Payvessel settings']);
    } finally {
      setSubmitting(false);
    }
  };

  const fieldSx = { '& .MuiOutlinedInput-root': { borderRadius: 2 } };

  if (loading) {
    return (
      <Container maxWidth={themeStretch ? false : 'lg'}>
        <Typography>Loading...</Typography>
      </Container>
    );
  }

  return (
    <>
      <Helmet>
        <title>{general?.app_name ? `${general.app_name} - Payment Key` : 'Payment Key'}</title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs
          heading="Payment Key"
          links={[{ name: 'Dashboard', href: PATH_ADMIN.root }, { name: 'adex-system' }]}
        />

        <Alert severity="info" sx={{ mb: 3 }}>
          <Typography variant="body2">
            <strong>Payvessel:</strong> Enter API key, API secret, and business ID from your
            Payvessel dashboard. Leave blank to keep current values.
            <br />
            Webhook URL:{' '}
            <code>/api/payvessel/webhook/mavislab/system</code>
            <br />
            VirjuPay webhook: <code>/api/virjupay/webhook/mavislab/system</code>
          </Typography>
        </Alert>

        {errors.length > 0 && (
          <Alert severity="error" sx={{ mb: 3 }}>
            <ul style={{ margin: 0, paddingLeft: 20 }}>
              {errors.map((e, i) => (
                <li key={i}>{e}</li>
              ))}
            </ul>
          </Alert>
        )}

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent sx={{ p: 4 }}>
                <Typography variant="h6" sx={{ mb: 3, color: 'primary.main' }}>
                  Payvessel Configuration
                </Typography>

                <Box component="form" onSubmit={handleSubmitPayvessel}>
                  <Stack spacing={3}>
                    <Stack spacing={1}>
                      <TextField
                        fullWidth
                        label="Payvessel API Key"
                        type="password"
                        value={formData.payvessel_api_key}
                        onChange={handleInputChange('payvessel_api_key')}
                        placeholder="PVKEY-..."
                        helperText="Leave blank to keep the current key"
                        sx={fieldSx}
                      />
                      <MaskedBadge value={maskedKeys.payvessel_api_key} />
                    </Stack>

                    <Stack spacing={1}>
                      <TextField
                        fullWidth
                        label="Payvessel API Secret"
                        type="password"
                        value={formData.payvessel_api_secret}
                        onChange={handleInputChange('payvessel_api_secret')}
                        placeholder="PVSECRET-..."
                        helperText="Leave blank to keep the current key"
                        sx={fieldSx}
                      />
                      <MaskedBadge value={maskedKeys.payvessel_api_secret} />
                    </Stack>

                    <Stack spacing={1}>
                      <TextField
                        fullWidth
                        label="Payvessel Business ID"
                        value={formData.payvessel_business_id}
                        onChange={handleInputChange('payvessel_business_id')}
                        placeholder="Leave blank to keep existing"
                        helperText="Merchant business ID from Payvessel"
                        sx={fieldSx}
                      />
                      <MaskedBadge value={maskedKeys.payvessel_business_id} />
                    </Stack>

                    <Grid container spacing={2}>
                      <Grid item xs={8}>
                        <TextField
                          fullWidth
                          label="Payvessel Charges"
                          type="number"
                          value={formData.payvessel_charge}
                          onChange={handleInputChange('payvessel_charge')}
                          placeholder="0"
                          helperText="Amount to deduct per funding"
                          sx={fieldSx}
                        />
                      </Grid>
                      <Grid item xs={4}>
                        <TextField
                          fullWidth
                          select
                          label="Charge Type"
                          value={formData.payvessel_charge_type}
                          onChange={handleInputChange('payvessel_charge_type')}
                          helperText="Fixed ₦ or %"
                          sx={fieldSx}
                        >
                          <MenuItem value="fixed">Fixed (₦)</MenuItem>
                          <MenuItem value="percent">Percent (%)</MenuItem>
                        </TextField>
                      </Grid>
                    </Grid>

                    <Button
                      type="submit"
                      variant="contained"
                      color="primary"
                      size="large"
                      fullWidth
                      disabled={submitting}
                      sx={{ py: 1.5, fontSize: '1rem', fontWeight: 600, borderRadius: 2 }}
                    >
                      {submitting ? 'Updating...' : 'Update Payvessel'}
                    </Button>
                  </Stack>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card>
              <CardContent sx={{ p: 4 }}>
                <Typography variant="h6" sx={{ mb: 3, color: 'info.main' }}>
                  VirjuPay Configuration
                </Typography>
                <Box
                  component="form"
                  onSubmit={async (event) => {
                    event.preventDefault();
                    const userToken = getToken();
                    if (!userToken) {
                      setErrors(['User authentication required']);
                      return;
                    }
                    if (
                      !formData.virjupay_api_key.trim() ||
                      !formData.virjupay_api_secret.trim() ||
                      !formData.virjupay_business_id.trim()
                    ) {
                      setErrors(['VirjuPay API key, secret, and business id are required']);
                      return;
                    }
                    try {
                      setSubmitting(true);
                      setErrors([]);
                      await paymentKeyService.updateVirjuPayKeys(userToken, {
                        virjupay_api_key: formData.virjupay_api_key,
                        virjupay_api_secret: formData.virjupay_api_secret,
                        virjupay_business_id: formData.virjupay_business_id,
                        virjupay_charge: formData.virjupay_charge,
                      });
                      enqueueSnackbar('VirjuPay settings updated successfully!', {
                        variant: 'success',
                        anchorOrigin: { vertical: 'top', horizontal: 'right' },
                      });
                      const refreshed = await paymentKeyService.getPaymentKeys();
                      setMaskedKeys(refreshed.maskedKeys);
                      setFormData((prev) => ({
                        ...prev,
                        virjupay_api_key: '',
                        virjupay_api_secret: '',
                        virjupay_business_id: '',
                        virjupay_charge: refreshed.formData.virjupay_charge,
                      }));
                    } catch (error: any) {
                      enqueueSnackbar(error.message || 'Failed to update VirjuPay settings', {
                        variant: 'error',
                        anchorOrigin: { vertical: 'top', horizontal: 'right' },
                      });
                      setErrors([error.message || 'Failed to update VirjuPay settings']);
                    } finally {
                      setSubmitting(false);
                    }
                  }}
                >
                  <Stack spacing={3}>
                    <Stack spacing={1}>
                      <TextField
                        fullWidth
                        label="VirjuPay API Key"
                        type="password"
                        value={formData.virjupay_api_key}
                        onChange={handleInputChange('virjupay_api_key')}
                        sx={fieldSx}
                      />
                      <MaskedBadge value={maskedKeys.virjupay_api_key} />
                    </Stack>
                    <Stack spacing={1}>
                      <TextField
                        fullWidth
                        label="VirjuPay API Secret"
                        type="password"
                        value={formData.virjupay_api_secret}
                        onChange={handleInputChange('virjupay_api_secret')}
                        sx={fieldSx}
                      />
                      <MaskedBadge value={maskedKeys.virjupay_api_secret} />
                    </Stack>
                    <Stack spacing={1}>
                      <TextField
                        fullWidth
                        label="VirjuPay Business ID"
                        value={formData.virjupay_business_id}
                        onChange={handleInputChange('virjupay_business_id')}
                        sx={fieldSx}
                      />
                      <MaskedBadge value={maskedKeys.virjupay_business_id} />
                    </Stack>
                    <TextField
                      fullWidth
                      label="VirjuPay Charge"
                      type="number"
                      value={formData.virjupay_charge}
                      onChange={handleInputChange('virjupay_charge')}
                      helperText="Percent if 20 or below, otherwise a flat ₦ amount"
                      sx={fieldSx}
                    />
                    <Button type="submit" variant="contained" size="large" fullWidth disabled={submitting}>
                      {submitting ? 'Updating...' : 'Update VirjuPay'}
                    </Button>
                  </Stack>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </>
  );
}
