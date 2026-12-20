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
import { resultChargesService } from '../../../../../services/admin/result-charges';

// ----------------------------------------------------------------------

export default function ResultChargesPage() {
  const { themeStretch } = useSettingsContext();
  const { user } = useAuthContext();
  const { enqueueSnackbar } = useSnackbar();
  const { general } = useSettings();

  const [loading, setLoading] = useState(false);
  const [charges, setCharges] = useState({
    waec: '100',
    neco: '100',
    nabteb: '100',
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

        const response = await resultChargesService.getResultCharges(userToken);
        if (response.charges) {
          setCharges(response.charges);
        }
      } catch (error: any) {
        console.error('Error fetching charges:', error);
        enqueueSnackbar(error.message || 'Error fetching result charges', {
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

      const response = await resultChargesService.updateResultCharges(userToken, charges);
      enqueueSnackbar(response.message || 'Result charges updated successfully', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } catch (error: any) {
      console.error('Error updating charges:', error);
      enqueueSnackbar(error.message || 'Error updating result charges', {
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
          {general?.app_name ? `${general.app_name} - Result Checker Charges` : 'Result Checker Charges'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs
          heading="Result Checker Charges"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'Result Checker Charges' },
          ]}
        />

        <Card sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ mb: 3, color: 'text.primary' }}>
            Exam Result Checker Prices
          </Typography>
          <Typography variant="body2" sx={{ mb: 3, color: 'text.secondary' }}>
            Set the prices for each exam result checker service. These are fixed prices.
          </Typography>

          <Grid container spacing={3}>
            {/* WAEC Charges */}
            <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  WAEC RESULT CHECKER (₦)
                </Typography>
                <TextField
                  fullWidth
                  value={charges.waec}
                  onChange={handleChange('waec')}
                  type="number"
                  inputProps={{ min: 1 }}
                  helperText="Price for WAEC result checker in Naira"
                />
              </Stack>
            </Grid>

            {/* NECO Charges */}
            <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  NECO RESULT CHECKER (₦)
                </Typography>
                <TextField
                  fullWidth
                  value={charges.neco}
                  onChange={handleChange('neco')}
                  type="number"
                  inputProps={{ min: 1 }}
                  helperText="Price for NECO result checker in Naira"
                />
              </Stack>
            </Grid>

            {/* NABTEB Charges */}
            <Grid xs={12} md={4}>
              <Stack spacing={2}>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
                  NABTEB RESULT CHECKER (₦)
                </Typography>
                <TextField
                  fullWidth
                  value={charges.nabteb}
                  onChange={handleChange('nabteb')}
                  type="number"
                  inputProps={{ min: 1 }}
                  helperText="Price for NABTEB result checker in Naira"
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
