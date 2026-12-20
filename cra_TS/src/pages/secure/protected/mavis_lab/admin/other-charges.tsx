import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
// hooks
import { useSettings } from '../../../../../hooks/useSettings';

// @mui
import { Container, Typography, Stack, Card, TextField, Box, Button } from '@mui/material';
import Grid from '@mui/material/Unstable_Grid2';

// layouts
// components
import { useSettingsContext } from '../../../../../components/settings';
import CustomBreadcrumbs from '../../../../../components/custom-breadcrumbs';
import { useSnackbar } from '../../../../../components/snackbar';

// routes
import { PATH_ADMIN } from '../../../../../routes/paths';

// api
import { useAuthContext } from '../../../../../auth/useAuthContext';
import { otherChargesService } from '../../../../../services/admin/other-charges';

// ----------------------------------------------------------------------

export default function OtherChargesPage() {
  const { themeStretch } = useSettingsContext();
  const { user } = useAuthContext();
  const { enqueueSnackbar } = useSnackbar();
  const { general } = useSettings();

  const [loading, setLoading] = useState(false);
  const [charges, setCharges] = useState({
    bulk_sms: '5',
    bulk_length: '160',
    affliate_price: '30000',
    awuf_price: '3000',
    agent_price: '15000',
    referral_price: '1',
    earning_min: '1000',
    customer_amount: '500',
  });

  useEffect(() => {
    const fetchCharges = async () => {
      try {
        setLoading(true);

        const response = await otherChargesService.getOtherCharges();
        if (response.charges) {
          setCharges(response.charges);
        }
      } catch (error: any) {
        console.error('Error fetching charges:', error);
        enqueueSnackbar(error.message || 'Error fetching other charges', {
          variant: 'error',
          anchorOrigin: { vertical: 'top', horizontal: 'right' }
        });
      } finally {
        setLoading(false);
      }
    };

    fetchCharges();
  }, [enqueueSnackbar]);

  const handleSubmit = async () => {
    try {
      setLoading(true);
      const userToken = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;

      if (!userToken) {
        enqueueSnackbar('User authentication required', {
          variant: 'error',
          anchorOrigin: { vertical: 'top', horizontal: 'right' }
        });
        return;
      }

      const response = await otherChargesService.updateOtherCharges(userToken, charges);
      enqueueSnackbar(response.message || 'Other charges updated successfully', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } catch (error: any) {
      console.error('Error updating charges:', error);
      enqueueSnackbar(error.message || 'Error updating other charges', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: string) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setCharges(prev => ({
      ...prev,
      [field]: event.target.value
    }));
  };

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - Other Charges` : 'Other Charges'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs
          heading="Other Charges"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'Other Charges' },
          ]}
        />

        <Card sx={{ p: 3 }}>
          {/* Bulk SMS Section */}
          <Typography variant="h6" sx={{ mb: 3, color: 'text.primary' }}>
            Bulk SMS Settings
          </Typography>
          <Typography variant="body2" sx={{ mb: 3, color: 'text.secondary' }}>
            Configure bulk SMS pricing and limits.
          </Typography>

          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid xs={12} md={6}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  BULK SMS PRICE (₦)
                </Typography>
                <TextField
                  fullWidth
                  value={charges.bulk_sms}
                  onChange={handleChange('bulk_sms')}
                  type="number"
                  inputProps={{ min: 1 }}
                  helperText="Price per SMS in Naira"
                />
              </Stack>
            </Grid>
            <Grid xs={12} md={6}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  SMS LENGTH LIMIT
                </Typography>
                <TextField
                  fullWidth
                  value={charges.bulk_length}
                  onChange={handleChange('bulk_length')}
                  type="number"
                  inputProps={{ min: 1 }}
                  helperText="Maximum characters per SMS"
                />
              </Stack>
            </Grid>
          </Grid>

          {/* Account Upgrade Prices Section */}
          <Typography variant="h6" sx={{ mb: 3, color: 'text.primary' }}>
            Account Upgrade Prices
          </Typography>
          <Typography variant="body2" sx={{ mb: 3, color: 'text.secondary' }}>
            Set the prices for different account upgrade tiers.
          </Typography>

          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  AFFILIATE UPGRADE (₦)
                </Typography>
                <TextField
                  fullWidth
                  value={charges.affliate_price}
                  onChange={handleChange('affliate_price')}
                  type="number"
                  inputProps={{ min: 1 }}
                  helperText="Price to upgrade to Affiliate tier"
                />
              </Stack>
            </Grid>
            <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  AWUF UPGRADE (₦)
                </Typography>
                <TextField
                  fullWidth
                  value={charges.awuf_price}
                  onChange={handleChange('awuf_price')}
                  type="number"
                  inputProps={{ min: 1 }}
                  helperText="Price to upgrade to AWUF tier"
                />
              </Stack>
            </Grid>
            <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  AGENT UPGRADE (₦)
                </Typography>
                <TextField
                  fullWidth
                  value={charges.agent_price}
                  onChange={handleChange('agent_price')}
                  type="number"
                  inputProps={{ min: 1 }}
                  helperText="Price to upgrade to Agent tier"
                />
              </Stack>
            </Grid>
          </Grid>

          {/* Payment & Earning Section */}
          <Typography variant="h6" sx={{ mb: 3, color: 'text.primary' }}>
            Payment & Earning Settings
          </Typography>
          <Typography variant="body2" sx={{ mb: 3, color: 'text.secondary' }}>
            Configure payment charges and earning limits.
          </Typography>

          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  REFERRAL FIRST DEPOSIT (%)
                </Typography>
                <TextField
                  fullWidth
                  value={charges.referral_price}
                  onChange={handleChange('referral_price')}
                  type="number"
                  inputProps={{ min: 0, max: 100, step: 0.1 }}
                  helperText="Percentage earned on a referred user's first deposit"
                />
              </Stack>
            </Grid>
            <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  MINIMUM WITHDRAWAL (₦)
                </Typography>
                <TextField
                  fullWidth
                  value={charges.earning_min}
                  onChange={handleChange('earning_min')}
                  type="number"
                  inputProps={{ min: 1 }}
                  helperText="Minimum amount for withdrawal"
                />
              </Stack>
            </Grid>
            {/* <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  CUSTOMER AMOUNT (₦)
                </Typography>
                <TextField
                  fullWidth
                  value={charges.customer_amount}
                  onChange={handleChange('customer_amount')}
                  type="number"
                  inputProps={{ min: 1 }}
                  helperText="Customer-related amount setting"
                />
              </Stack>
            </Grid> */}
          </Grid>

          {/* Charge Format Note */}
          <Box sx={{ mt: 3, p: 2, bgcolor: 'info.lighter', borderRadius: 2, border: '1px solid', borderColor: 'info.main' }}>
            <Typography variant="body2" color="info.dark">
              <strong>Note:</strong> Charge format - Enter a number to represent either percentage or naira charges.
              <br />
              • Example: <strong>3</strong> means <strong>3%</strong> (percentage charge)
              <br />
              • Example: <strong>30</strong> means <strong>₦30</strong> (fixed naira charge)
            </Typography>
          </Box>

          <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              variant="contained"
              onClick={handleSubmit}
              disabled={loading}
              sx={{ 
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
                '&:hover': {
                  bgcolor: 'primary.dark',
                },
                minWidth: 200,
                height: 48,
              }}
            >
              {loading ? 'Saving...' : 'Proceed'}
            </Button>
          </Box>
        </Card>
      </Container>
    </>
  );
}
