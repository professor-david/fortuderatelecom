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
import { cableChargesService } from '../../../../../services/admin/cable-charges';

// ----------------------------------------------------------------------

export default function CableChargesPage() {
  const { themeStretch } = useSettingsContext();
  const { user } = useAuthContext();
  const { enqueueSnackbar } = useSnackbar();
  const { general } = useSettings();

  const [loading, setLoading] = useState(false);
  const [charges, setCharges] = useState<{
    dstv: string;
    gotv: string;
    startime: string;
    direct: number | string;
    is_discount: number | string;
  }>({
    dstv: '50',
    gotv: '50',
    startime: '50',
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

        const response = await cableChargesService.getCableCharges(userToken);
        if (response.charges) {
          setCharges({
            ...response.charges,
            direct: response.charges.direct == 1 || response.charges.direct == '1' ? 1 : 0,
            is_discount: response.charges.is_discount == 1 || response.charges.is_discount == '1' ? 1 : 0
          });
        }
      } catch (error: any) {
        console.error('Error fetching charges:', error);
        enqueueSnackbar(error.message || 'Error fetching cable charges', {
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

      const response = await cableChargesService.updateCableCharges(userToken, charges);
      enqueueSnackbar(response.message || 'Cable charges updated successfully', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } catch (error: any) {
      console.error('Error updating charges:', error);
      enqueueSnackbar(error.message || 'Error updating cable charges', {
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

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - Cable Service Charges` : 'Cable Service Charges'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs
          heading="Cable Service Charges"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'Cable Service Charges' },
          ]}
        />

        <Card sx={{ p: 3 }}>
          <Grid container spacing={3}>
            {/* DSTV Charges */}
            <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  DSTV CHARGES
                </Typography>
                <TextField
                  fullWidth
                  value={charges.dstv}
                  onChange={handleChange('dstv')}
                  type="number"
                  inputProps={{ min: 0, max: 100 }}
                  helperText={charges.direct == 1 ? "Fixed amount to add" : "Percentage to add (0-100)"}
                />
              </Stack>
            </Grid>

            {/* GOTV Charges */}
            <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  GOTV CHARGES
                </Typography>
                <TextField
                  fullWidth
                  value={charges.gotv}
                  onChange={handleChange('gotv')}
                  type="number"
                  inputProps={{ min: 0, max: 100 }}
                  helperText={charges.direct == 1 ? "Fixed amount to add" : "Percentage to add (0-100)"}
                />
              </Stack>
            </Grid>

            {/* STARTIME Charges */}
            <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  STARTIME CHARGES
                </Typography>
                <TextField
                  fullWidth
                  value={charges.startime}
                  onChange={handleChange('startime')}
                  type="number"
                  inputProps={{ min: 0, max: 100 }}
                  helperText={charges.direct == 1 ? "Fixed amount to add" : "Percentage to add (0-100)"}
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
                ? '💰 Users will pay LESS (discount will be subtracted from cable subscription)'
                : '💵 Users will pay MORE (charge will be added to cable subscription)'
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
                  ? 'Fixed discount: Set amount will be subtracted from cable plan (e.g., ₦50 discount on every subscription)'
                  : 'Fixed charge: Set amount will be added to cable plan (e.g., ₦50 charge on every subscription)'
                : charges.is_discount == 1
                  ? 'Percentage discount: Percentage will be subtracted from cable plan (e.g., 5% discount)'
                  : 'Percentage charge: Percentage will be added to cable plan (e.g., 5% charge)'
              }
            </Typography>
          </Box>

          {/* Example Calculation */}
          <Box sx={{ mt: 4, p: 2, bgcolor: 'background.neutral', borderRadius: 1 }}>
            <Typography variant="subtitle2" sx={{ mb: 2, color: 'text.primary' }}>
              📊 Example Calculation (for ₦10,000 plan):
            </Typography>
            <Stack spacing={1}>
              {/* DSTV Example */}
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                <strong>DSTV:</strong>{' '}
                {charges.direct == 1
                  ? charges.is_discount == 1
                    ? `₦10,000 - ₦${charges.dstv} = ₦${(10000 - Number(charges.dstv)).toLocaleString()} (Customer pays less)`
                    : `₦10,000 + ₦${charges.dstv} = ₦${(10000 + Number(charges.dstv)).toLocaleString()} (Customer pays more)`
                  : charges.is_discount == 1
                    ? `₦10,000 - (${charges.dstv}% of ₦10,000) = ₦${(10000 - (10000 * Number(charges.dstv)) / 100).toLocaleString()} (Customer pays less)`
                    : `₦10,000 + (${charges.dstv}% of ₦10,000) = ₦${(10000 + (10000 * Number(charges.dstv)) / 100).toLocaleString()} (Customer pays more)`
                }
              </Typography>

              {/* GOTV Example */}
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                <strong>GOTV:</strong>{' '}
                {charges.direct == 1
                  ? charges.is_discount == 1
                    ? `₦10,000 - ₦${charges.gotv} = ₦${(10000 - Number(charges.gotv)).toLocaleString()} (Customer pays less)`
                    : `₦10,000 + ₦${charges.gotv} = ₦${(10000 + Number(charges.gotv)).toLocaleString()} (Customer pays more)`
                  : charges.is_discount == 1
                    ? `₦10,000 - (${charges.gotv}% of ₦10,000) = ₦${(10000 - (10000 * Number(charges.gotv)) / 100).toLocaleString()} (Customer pays less)`
                    : `₦10,000 + (${charges.gotv}% of ₦10,000) = ₦${(10000 + (10000 * Number(charges.gotv)) / 100).toLocaleString()} (Customer pays more)`
                }
              </Typography>

              {/* STARTIME Example */}
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                <strong>STARTIME:</strong>{' '}
                {charges.direct == 1
                  ? charges.is_discount == 1
                    ? `₦10,000 - ₦${charges.startime} = ₦${(10000 - Number(charges.startime)).toLocaleString()} (Customer pays less)`
                    : `₦10,000 + ₦${charges.startime} = ₦${(10000 + Number(charges.startime)).toLocaleString()} (Customer pays more)`
                  : charges.is_discount == 1
                    ? `₦10,000 - (${charges.startime}% of ₦10,000) = ₦${(10000 - (10000 * Number(charges.startime)) / 100).toLocaleString()} (Customer pays less)`
                    : `₦10,000 + (${charges.startime}% of ₦10,000) = ₦${(10000 + (10000 * Number(charges.startime)) / 100).toLocaleString()} (Customer pays more)`
                }
              </Typography>
            </Stack>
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
