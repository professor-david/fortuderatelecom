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
import { cashDiscountService } from '../../../../../services/admin/cash-discount';

// ----------------------------------------------------------------------

export default function CashDiscountPage() {
  const { themeStretch } = useSettingsContext();
  const { user } = useAuthContext();
  const { enqueueSnackbar } = useSnackbar();
  const { general } = useSettings();

  const [loading, setLoading] = useState(false);
  const [discount, setDiscount] = useState({
    mtn: '80',
    airtel: '100',
    glo: '100',
    mobile: '100',
    mtn_number: '',
    airtel_number: '',
    glo_number: '',
    mobile_number: '',
  });

  useEffect(() => {
    const fetchDiscount = async () => {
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

        const response = await cashDiscountService.getCashDiscount(userToken);
        if (response.discount) {
          setDiscount(response.discount);
        }
      } catch (error: any) {
        console.error('Error fetching discount:', error);
        enqueueSnackbar(error.message || 'Error fetching cash discount', {
          variant: 'error',
          anchorOrigin: { vertical: 'top', horizontal: 'right' }
        });
      } finally {
        setLoading(false);
      }
    };

    fetchDiscount();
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

      const response = await cashDiscountService.updateCashDiscount(userToken, discount);
      enqueueSnackbar(response.message || 'Cash discount updated successfully', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } catch (error: any) {
      console.error('Error updating discount:', error);
      enqueueSnackbar(error.message || 'Error updating cash discount', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: string) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setDiscount(prev => ({
      ...prev,
      [field]: event.target.value
    }));
  };

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - Airtime 2 Cash Discount` : 'Airtime 2 Cash Discount'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs
          heading="Airtime 2 Cash Discount"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'Airtime 2 Cash Discount' },
          ]}
        />

        <Card sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ mb: 3, color: 'text.primary' }}>
            Discount Percentages
          </Typography>
          <Typography variant="body2" sx={{ mb: 3, color: 'text.secondary' }}>
            Set the percentage of airtime value that will be converted to cash for each network.
          </Typography>

          <Grid container spacing={3}>
            {/* MTN Discount */}
            <Grid xs={12} md={6}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  MTN DISCOUNT (%)
                </Typography>
                <TextField
                  fullWidth
                  value={discount.mtn}
                  onChange={handleChange('mtn')}
                  type="number"
                  inputProps={{ min: 0, max: 100 }}
                  helperText="Percentage of airtime value converted to cash (0-100)"
                />
              </Stack>
            </Grid>

            {/* Airtel Discount */}
            <Grid xs={12} md={6}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  AIRTEL DISCOUNT (%)
                </Typography>
                <TextField
                  fullWidth
                  value={discount.airtel}
                  onChange={handleChange('airtel')}
                  type="number"
                  inputProps={{ min: 0, max: 100 }}
                  helperText="Percentage of airtime value converted to cash (0-100)"
                />
              </Stack>
            </Grid>

            {/* GLO Discount */}
            <Grid xs={12} md={6}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  GLO DISCOUNT (%)
                </Typography>
                <TextField
                  fullWidth
                  value={discount.glo}
                  onChange={handleChange('glo')}
                  type="number"
                  inputProps={{ min: 0, max: 100 }}
                  helperText="Percentage of airtime value converted to cash (0-100)"
                />
              </Stack>
            </Grid>

            {/* 9mobile Discount */}
            <Grid xs={12} md={6}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  9MOBILE DISCOUNT (%)
                </Typography>
                <TextField
                  fullWidth
                  value={discount.mobile}
                  onChange={handleChange('mobile')}
                  type="number"
                  inputProps={{ min: 0, max: 100 }}
                  helperText="Percentage of airtime value converted to cash (0-100)"
                />
              </Stack>
            </Grid>
          </Grid>

          <Typography variant="h6" sx={{ mt: 4, mb: 3, color: 'text.primary' }}>
            Conversion Numbers
          </Typography>
          <Typography variant="body2" sx={{ mb: 3, color: 'text.secondary' }}>
            Set the phone numbers where users will send airtime for conversion to cash.
          </Typography>

          <Grid container spacing={3}>
            {/* MTN Number */}
            <Grid xs={12} md={6}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  MTN CONVERSION NUMBER
                </Typography>
                <TextField
                  fullWidth
                  value={discount.mtn_number}
                  onChange={handleChange('mtn_number')}
                  placeholder="e.g., 08012345678"
                  helperText="Phone number for MTN airtime conversion"
                />
              </Stack>
            </Grid>

            {/* Airtel Number */}
            <Grid xs={12} md={6}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  AIRTEL CONVERSION NUMBER
                </Typography>
                <TextField
                  fullWidth
                  value={discount.airtel_number}
                  onChange={handleChange('airtel_number')}
                  placeholder="e.g., 08012345678"
                  helperText="Phone number for Airtel airtime conversion"
                />
              </Stack>
            </Grid>

            {/* GLO Number */}
            <Grid xs={12} md={6}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  GLO CONVERSION NUMBER
                </Typography>
                <TextField
                  fullWidth
                  value={discount.glo_number}
                  onChange={handleChange('glo_number')}
                  placeholder="e.g., 08012345678"
                  helperText="Phone number for GLO airtime conversion"
                />
              </Stack>
            </Grid>

            {/* 9mobile Number */}
            <Grid xs={12} md={6}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  9MOBILE CONVERSION NUMBER
                </Typography>
                <TextField
                  fullWidth
                  value={discount.mobile_number}
                  onChange={handleChange('mobile_number')}
                  placeholder="e.g., 08012345678"
                  helperText="Phone number for 9mobile airtime conversion"
                />
              </Stack>
            </Grid>
          </Grid>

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
