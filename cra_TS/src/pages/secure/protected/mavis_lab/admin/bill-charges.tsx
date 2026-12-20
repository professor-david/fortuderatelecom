/* eslint-disable eqeqeq */
// Using == for loose equality to handle both string and number types (e.g., "1" or 1) as per user requirement
import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
// hooks
import { useSettings } from '../../../../../hooks/useSettings';

// @mui
import { Container, Typography, Stack, Card, TextField, Box, Button, FormControlLabel, Switch } from '@mui/material';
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
import { billChargesService } from '../../../../../services/admin/bill-charges';

// ----------------------------------------------------------------------

export default function BillChargesPage() {
  const { themeStretch } = useSettingsContext();
  const { user } = useAuthContext();
  const { enqueueSnackbar } = useSnackbar();
  const { general } = useSettings();

  const [loading, setLoading] = useState(false);
  const [charges, setCharges] = useState<{
    bill: string;
    bill_max: string;
    bill_min: string;
    direct: number | string;
    is_discount: number | string;
  }>({
    bill: '7',
    bill_max: '10000',
    bill_min: '300',
    direct: 0,
    is_discount: 0,
  });

  useEffect(() => {
    const fetchCharges = async () => {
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

        const response = await billChargesService.getBillCharges(userToken);
        if (response.charges) {
          setCharges({
            ...response.charges,
            direct: response.charges.direct == 1 || response.charges.direct == '1' ? 1 : 0,
            is_discount: response.charges.is_discount == 1 || response.charges.is_discount == '1' ? 1 : 0
          });
        }
      } catch (error: any) {
        console.error('Error fetching charges:', error);
        enqueueSnackbar(error.message || 'Error fetching bill charges', {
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

      const response = await billChargesService.updateBillCharges(userToken, charges);
      enqueueSnackbar(response.message || 'Bill charges updated successfully', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } catch (error: any) {
      console.error('Error updating charges:', error);
      enqueueSnackbar(error.message || 'Error updating bill charges', {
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

  const handleDirectChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setCharges(prev => ({
      ...prev,
      direct: event.target.checked ? 1 : 0
    }));
  };

  const handleDiscountChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setCharges(prev => ({
      ...prev,
      is_discount: event.target.checked ? 1 : 0
    }));
  };
  
  // Helper function to check discount status (handles both string and number)
  const isDiscountMode = () => {
    return charges.is_discount == 1; // Loose equality for string/number compatibility
  };

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - Bill Service Charges` : 'Bill Service Charges'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs
          heading="Bill Service Charges"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'Bill Service Charges' },
          ]}
        />

        <Card sx={{ p: 3 }}>
          <Grid container spacing={3}>
            {/* Bill Charges */}
            <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  BILL CHARGES
                </Typography>
                <TextField
                  fullWidth
                  value={charges.bill}
                  onChange={handleChange('bill')}
                  type="number"
                  inputProps={{ 
                    min: charges.direct == 1 ? 1 : 0, 
                    max: charges.direct == 1 ? 1000 : 100,
                    step: charges.direct == 1 ? 1 : 0.1
                  }}
                  helperText={
                    charges.is_discount == 1
                      ? charges.direct == 1 
                        ? "Fixed amount to discount" 
                        : "Percentage to discount (0-100)"
                      : charges.direct == 1 
                        ? "Fixed amount to add as charge" 
                        : "Percentage to add as charge (0-100)"
                  }
                />
              </Stack>
            </Grid>

            {/* Minimum Bill Amount */}
            <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  MINIMUM BILL AMOUNT
                </Typography>
                <TextField
                  fullWidth
                  value={charges.bill_min}
                  onChange={handleChange('bill_min')}
                  type="number"
                  inputProps={{ min: 1 }}
                  helperText="Minimum amount allowed for bill payment"
                />
              </Stack>
            </Grid>

            {/* Maximum Bill Amount */}
            <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  MAXIMUM BILL AMOUNT
                </Typography>
                <TextField
                  fullWidth
                  value={charges.bill_max}
                  onChange={handleChange('bill_max')}
                  type="number"
                  inputProps={{ min: 1 }}
                  helperText="Maximum amount allowed for bill payment"
                />
              </Stack>
            </Grid>
          </Grid>

          {/* Discount/Charge Toggle */}
          <Box sx={{ mt: 4 }}>
            <FormControlLabel
              control={
                <Switch
                  checked={charges.is_discount == 1}
                  onChange={handleDiscountChange}
                  color="success"
                />
              }
              label={
                <Typography variant="subtitle1" sx={{ color: charges.is_discount == 1 ? 'success.main' : 'error.main' }}>
                  {charges.is_discount == 1 ? '✓ Discount Mode' : '✗ Charge Mode'}
                </Typography>
              }
            />
            <Typography variant="body2" sx={{ color: 'text.secondary', mt: 1 }}>
              {charges.is_discount == 1 
                ? '💰 Users will pay LESS (discount will be subtracted from bill amount)'
                : '💵 Users will pay MORE (charge will be added to bill amount)'
              }
            </Typography>
          </Box>

          {/* Direct Charges Toggle */}
          <Box sx={{ mt: 3 }}>
            <FormControlLabel
              control={
                <Switch
                  checked={charges.direct == 1}
                  onChange={handleDirectChange}
                  color="primary"
                />
              }
              label={
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  Fixed Amount Mode
                </Typography>
              }
            />
            <Typography variant="body2" sx={{ color: 'text.secondary', mt: 1 }}>
              {charges.direct == 1 
                ? charges.is_discount == 1
                  ? 'Fixed discount: Set amount will be subtracted from bill (e.g., ₦50 discount on every bill)'
                  : 'Fixed charge: Set amount will be added to bill (e.g., ₦50 charge on every bill)'
                : charges.is_discount == 1
                  ? 'Percentage discount: Percentage will be subtracted from bill (e.g., 5% discount)'
                  : 'Percentage charge: Percentage will be added to bill (e.g., 5% charge)'
              }
            </Typography>
          </Box>

          {/* Example Display */}
          <Box sx={{ mt: 3, p: 2, bgcolor: 'background.neutral', borderRadius: 1 }}>
            <Typography variant="subtitle2" sx={{ mb: 1 }}>
              📊 Example Calculation (for ₦10,000 bill):
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {charges.direct == 1 
                ? `${charges.is_discount == 1 ? 'Discount' : 'Charge'}: ₦${charges.bill}`
                : `${charges.is_discount == 1 ? 'Discount' : 'Charge'}: ${charges.bill}% = ₦${(10000 * parseFloat(charges.bill || '0') / 100).toFixed(2)}`
              }
            </Typography>
            <Typography variant="body2" sx={{ color: charges.is_discount == 1 ? 'success.main' : 'error.main', fontWeight: 'bold' }}>
              {charges.direct == 1 
                ? charges.is_discount == 1
                  ? `User pays: ₦${(10000 - parseFloat(charges.bill || '0')).toLocaleString()}`
                  : `User pays: ₦${(10000 + parseFloat(charges.bill || '0')).toLocaleString()}`
                : charges.is_discount == 1
                  ? `User pays: ₦${(10000 - (10000 * parseFloat(charges.bill || '0') / 100)).toLocaleString()}`
                  : `User pays: ₦${(10000 + (10000 * parseFloat(charges.bill || '0') / 100)).toLocaleString()}`
              }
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
