import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
// hooks
import { useSettings } from '../../../../../hooks/useSettings';

// @mui
import { Container, Typography, Stack, Card, TextField, Box, Button, Alert } from '@mui/material';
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
import { airtimeDiscountService } from '../../../../../services/admin/airtime-discount';

// ----------------------------------------------------------------------

// ----------------------------------------------------------------------

export default function AirtimeDiscountPage() {
  const { themeStretch } = useSettingsContext();
  const { user } = useAuthContext();
  const { enqueueSnackbar } = useSnackbar();
  const { general } = useSettings();
  

  const [loading, setLoading] = useState(false);
  const [discounts, setDiscounts] = useState({
    // VTU Sections
    mtn_vtu_smart: '97',
    mtn_vtu_awuf: '97',
    mtn_vtu_agent: '97',
    mtn_vtu_api: '97',
    mtn_vtu_special: '97',
    mobile_vtu_smart: '97',
    mobile_vtu_awuf: '97',
    mobile_vtu_agent: '97',
    mobile_vtu_api: '97',
    mobile_vtu_special: '97',
    airtel_vtu_smart: '97',
    airtel_vtu_awuf: '97',
    airtel_vtu_agent: '97',
    airtel_vtu_api: '97',
    airtel_vtu_special: '97',
    glo_vtu_smart: '97',
    glo_vtu_awuf: '97',
    glo_vtu_agent: '97',
    glo_vtu_api: '97',
    glo_vtu_special: '97',
    // Share & Sell Sections
    mtn_share_smart: '97',
    mtn_share_awuf: '97',
    mtn_share_agent: '97',
    mtn_share_api: '97',
    mtn_share_special: '97',
    airtel_share_smart: '97',
    airtel_share_awuf: '97',
    airtel_share_agent: '97',
    airtel_share_api: '97',
    airtel_share_special: '97',
    glo_share_smart: '97',
    glo_share_awuf: '97',
    glo_share_agent: '97',
    glo_share_api: '97',
    glo_share_special: '97',
    mobile_share_smart: '97',
    mobile_share_awuf: '97',
    mobile_share_agent: '97',
    mobile_share_api: '97',
    mobile_share_special: '97',
    // Limits
    min_airtime: '50',
    max_airtime: '10000',
  });

  useEffect(() => {
    const fetchDiscounts = async () => {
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

        const response = await airtimeDiscountService.getAirtimeDiscounts(userToken);
        if (response.discounts) {
          setDiscounts(response.discounts);
        }
      } catch (error: any) {
        console.error('Error fetching discounts:', error);
        enqueueSnackbar(error.message || 'Error fetching discount rates', {
          variant: 'error',
          anchorOrigin: { vertical: 'top', horizontal: 'right' }
        });
      } finally {
        setLoading(false);
      }
    };

    fetchDiscounts();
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

      const response = await airtimeDiscountService.updateAirtimeDiscounts(userToken, discounts);
      enqueueSnackbar(response.message || 'Discount rates updated successfully', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } catch (error: any) {
      console.error('Error updating discounts:', error);
      enqueueSnackbar(error.message || 'Error updating discount rates', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: string) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setDiscounts(prev => ({
      ...prev,
      [field]: event.target.value
    }));
  };

  return (
    <>
            <Helmet>
        <title>
      {general?.app_name ? `${general.app_name} - Airtime Discount` : 'Airtime Discount'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs
          heading="Airtime Discount"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'Airtime Discount' },
          ]}
        />

        <Card sx={{ p: 3 }}>
          <Alert severity="info" sx={{ mb: 3 }}>
            Values are the % of face value the user is debited. Example: set <strong>99</strong> so a ₦100
            purchase charges ₦99 (₦1 discount).
          </Alert>
          <Grid container spacing={3}>
            {/* MTN VTU Section */}
            <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  MTN VTU SMART
                </Typography>
                <TextField
                  fullWidth
                  value={discounts.mtn_vtu_smart}
                  onChange={handleChange('mtn_vtu_smart')}
                  type="number"
                />
              </Stack>
            </Grid>

            <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  MTN VTU AWUF
                </Typography>
                <TextField
                  fullWidth
                  value={discounts.mtn_vtu_awuf}
                  onChange={handleChange('mtn_vtu_awuf')}
                  type="number"
                />
              </Stack>
            </Grid>

            <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  MTN VTU AGENT
                </Typography>
                <TextField
                  fullWidth
                  value={discounts.mtn_vtu_agent}
                  onChange={handleChange('mtn_vtu_agent')}
                  type="number"
                />
              </Stack>
            </Grid>

            <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  MTN VTU API
                </Typography>
                <TextField
                  fullWidth
                  value={discounts.mtn_vtu_api}
                  onChange={handleChange('mtn_vtu_api')}
                  type="number"
                />
              </Stack>
            </Grid>

            <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  MTN VTU SPECIAL
                </Typography>
                <TextField
                  fullWidth
                  value={discounts.mtn_vtu_special}
                  onChange={handleChange('mtn_vtu_special')}
                  type="number"
                />
              </Stack>
            </Grid>

            {/* Airtel VTU Section */}
            <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  AIRTEL VTU SMART
                </Typography>
                <TextField
                  fullWidth
                  value={discounts.airtel_vtu_smart}
                  onChange={handleChange('airtel_vtu_smart')}
                  type="number"
                />
              </Stack>
            </Grid>

            <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  AIRTEL VTU AWUF
                </Typography>
                <TextField
                  fullWidth
                  value={discounts.airtel_vtu_awuf}
                  onChange={handleChange('airtel_vtu_awuf')}
                  type="number"
                />
              </Stack>
            </Grid>

            <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  AIRTEL VTU AGENT
                </Typography>
                <TextField
                  fullWidth
                  value={discounts.airtel_vtu_agent}
                  onChange={handleChange('airtel_vtu_agent')}
                  type="number"
                />
              </Stack>
            </Grid>

            <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  AIRTEL VTU API
                </Typography>
                <TextField
                  fullWidth
                  value={discounts.airtel_vtu_api}
                  onChange={handleChange('airtel_vtu_api')}
                  type="number"
                />
              </Stack>
            </Grid>

            <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  AIRTEL VTU SPECIAL
                </Typography>
                <TextField
                  fullWidth
                  value={discounts.airtel_vtu_special}
                  onChange={handleChange('airtel_vtu_special')}
                  type="number"
                />
              </Stack>
            </Grid>

            {/* GLO VTU Section */}
            <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  GLO VTU SMART
                </Typography>
                <TextField
                  fullWidth
                  value={discounts.glo_vtu_smart}
                  onChange={handleChange('glo_vtu_smart')}
                  type="number"
                />
              </Stack>
            </Grid>

            <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  GLO VTU AWUF
                </Typography>
                <TextField
                  fullWidth
                  value={discounts.glo_vtu_awuf}
                  onChange={handleChange('glo_vtu_awuf')}
                  type="number"
                />
              </Stack>
            </Grid>

            <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  GLO VTU AGENT
                </Typography>
                <TextField
                  fullWidth
                  value={discounts.glo_vtu_agent}
                  onChange={handleChange('glo_vtu_agent')}
                  type="number"
                />
              </Stack>
            </Grid>

            <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  GLO VTU API
                </Typography>
                <TextField
                  fullWidth
                  value={discounts.glo_vtu_api}
                  onChange={handleChange('glo_vtu_api')}
                  type="number"
                />
              </Stack>
            </Grid>

            <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  GLO VTU SPECIAL
                </Typography>
                <TextField
                  fullWidth
                  value={discounts.glo_vtu_special}
                  onChange={handleChange('glo_vtu_special')}
                  type="number"
                />
              </Stack>
            </Grid>

            {/* 9mobile VTU Section */}
            <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  9MOBILE VTU SMART
                </Typography>
                <TextField
                  fullWidth
                  value={discounts.mobile_vtu_smart}
                  onChange={handleChange('mobile_vtu_smart')}
                  type="number"
                />
              </Stack>
            </Grid>

            <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  9MOBILE VTU AWUF
                </Typography>
                <TextField
                  fullWidth
                  value={discounts.mobile_vtu_awuf}
                  onChange={handleChange('mobile_vtu_awuf')}
                  type="number"
                />
              </Stack>
            </Grid>

            <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  9MOBILE VTU AGENT
                </Typography>
                <TextField
                  fullWidth
                  value={discounts.mobile_vtu_agent}
                  onChange={handleChange('mobile_vtu_agent')}
                  type="number"
                />
              </Stack>
            </Grid>

            <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  9MOBILE VTU API
                </Typography>
                <TextField
                  fullWidth
                  value={discounts.mobile_vtu_api}
                  onChange={handleChange('mobile_vtu_api')}
                  type="number"
                />
              </Stack>
            </Grid>

            <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  9MOBILE VTU SPECIAL
                </Typography>
                <TextField
                  fullWidth
                  value={discounts.mobile_vtu_special}
                  onChange={handleChange('mobile_vtu_special')}
                  type="number"
                />
              </Stack>
            </Grid>
          </Grid>

          {/* Share & Sell Section */}
          <Typography variant="h6" sx={{ mt: 4, mb: 2 }}>
            Share & Sell Settings
          </Typography>

          <Grid container spacing={3}>
            {/* MTN Share & Sell */}
            <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  MTN SHARE AND SELL SMART
                </Typography>
                <TextField
                  fullWidth
                  value={discounts.mtn_share_smart}
                  onChange={handleChange('mtn_share_smart')}
                  type="number"
                />
              </Stack>
            </Grid>

            <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  MTN SHARE AND SELL AWUF
                </Typography>
                <TextField
                  fullWidth
                  value={discounts.mtn_share_awuf}
                  onChange={handleChange('mtn_share_awuf')}
                  type="number"
                />
              </Stack>
            </Grid>

            <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  MTN SHARE AND SELL AGENT
                </Typography>
                <TextField
                  fullWidth
                  value={discounts.mtn_share_agent}
                  onChange={handleChange('mtn_share_agent')}
                  type="number"
                />
              </Stack>
            </Grid>

            <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  MTN SHARE AND SELL API
                </Typography>
                <TextField
                  fullWidth
                  value={discounts.mtn_share_api}
                  onChange={handleChange('mtn_share_api')}
                  type="number"
                />
              </Stack>
            </Grid>

            <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  MTN SHARE AND SELL SPECIAL
                </Typography>
                <TextField
                  fullWidth
                  value={discounts.mtn_share_special}
                  onChange={handleChange('mtn_share_special')}
                  type="number"
                />
              </Stack>
            </Grid>

            {/* Airtel Share & Sell */}
            <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  AIRTEL SHARE AND SELL SMART
                </Typography>
                <TextField
                  fullWidth
                  value={discounts.airtel_share_smart}
                  onChange={handleChange('airtel_share_smart')}
                  type="number"
                />
              </Stack>
            </Grid>

            <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  AIRTEL SHARE AND SELL AWUF
                </Typography>
                <TextField
                  fullWidth
                  value={discounts.airtel_share_awuf}
                  onChange={handleChange('airtel_share_awuf')}
                  type="number"
                />
              </Stack>
            </Grid>

            <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  AIRTEL SHARE AND SELL AGENT
                </Typography>
                <TextField
                  fullWidth
                  value={discounts.airtel_share_agent}
                  onChange={handleChange('airtel_share_agent')}
                  type="number"
                />
              </Stack>
            </Grid>

            <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  AIRTEL SHARE AND SELL API
                </Typography>
                <TextField
                  fullWidth
                  value={discounts.airtel_share_api}
                  onChange={handleChange('airtel_share_api')}
                  type="number"
                />
              </Stack>
            </Grid>

            <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  AIRTEL SHARE AND SELL SPECIAL
                </Typography>
                <TextField
                  fullWidth
                  value={discounts.airtel_share_special}
                  onChange={handleChange('airtel_share_special')}
                  type="number"
                />
              </Stack>
            </Grid>

            {/* GLO Share & Sell */}
            <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  GLO SHARE AND SELL SMART
                </Typography>
                <TextField
                  fullWidth
                  value={discounts.glo_share_smart}
                  onChange={handleChange('glo_share_smart')}
                  type="number"
                />
              </Stack>
            </Grid>

            <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  GLO SHARE AND SELL AWUF
                </Typography>
                <TextField
                  fullWidth
                  value={discounts.glo_share_awuf}
                  onChange={handleChange('glo_share_awuf')}
                  type="number"
                />
              </Stack>
            </Grid>

            <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  GLO SHARE AND SELL AGENT
                </Typography>
                <TextField
                  fullWidth
                  value={discounts.glo_share_agent}
                  onChange={handleChange('glo_share_agent')}
                  type="number"
                />
              </Stack>
            </Grid>

            <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  GLO SHARE AND SELL API
                </Typography>
                <TextField
                  fullWidth
                  value={discounts.glo_share_api}
                  onChange={handleChange('glo_share_api')}
                  type="number"
                />
              </Stack>
            </Grid>

            <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  GLO SHARE AND SELL SPECIAL
                </Typography>
                <TextField
                  fullWidth
                  value={discounts.glo_share_special}
                  onChange={handleChange('glo_share_special')}
                  type="number"
                />
              </Stack>
            </Grid>

            {/* 9mobile Share & Sell */}
            <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  9MOBILE SHARE AND SELL SMART
                </Typography>
                <TextField
                  fullWidth
                  value={discounts.mobile_share_smart}
                  onChange={handleChange('mobile_share_smart')}
                  type="number"
                />
              </Stack>
            </Grid>

            <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  9MOBILE SHARE AND SELL AWUF
                </Typography>
                <TextField
                  fullWidth
                  value={discounts.mobile_share_awuf}
                  onChange={handleChange('mobile_share_awuf')}
                  type="number"
                />
              </Stack>
            </Grid>

            <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  9MOBILE SHARE AND SELL AGENT
                </Typography>
                <TextField
                  fullWidth
                  value={discounts.mobile_share_agent}
                  onChange={handleChange('mobile_share_agent')}
                  type="number"
                />
              </Stack>
            </Grid>

            <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  9MOBILE SHARE AND SELL API
                </Typography>
                <TextField
                  fullWidth
                  value={discounts.mobile_share_api}
                  onChange={handleChange('mobile_share_api')}
                  type="number"
                />
              </Stack>
            </Grid>

            <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  9MOBILE SHARE AND SELL SPECIAL
                </Typography>
                <TextField
                  fullWidth
                  value={discounts.mobile_share_special}
                  onChange={handleChange('mobile_share_special')}
                  type="number"
                />
              </Stack>
            </Grid>
          </Grid>

          {/* Airtime Limits Section */}
          <Typography variant="h6" sx={{ mt: 4, mb: 2 }}>
            Airtime Limits
          </Typography>

          <Grid container spacing={3}>
            <Grid xs={12} md={6}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  MINIMUM AIRTIME
                </Typography>
                <TextField
                  fullWidth
                  value={discounts.min_airtime}
                  onChange={handleChange('min_airtime')}
                  type="number"
                />
              </Stack>
            </Grid>

            <Grid xs={12} md={6}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  MAXIMUM AIRTIME
                </Typography>
                <TextField
                  fullWidth
                  value={discounts.max_airtime}
                  onChange={handleChange('max_airtime')}
                  type="number"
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
