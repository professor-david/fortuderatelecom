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
  Switch,
  FormControlLabel,
  Stack,
  Box,
  Alert,
} from '@mui/material';
// hooks
import { useSettings } from '../../../../../hooks/useSettings';
// auth
import { useAuthContext } from '../../../../../auth/useAuthContext';
// layouts
// components
import { useSettingsContext } from '../../../../../components/settings';
import CustomBreadcrumbs from '../../../../../components/custom-breadcrumbs';
import { useSnackbar } from '../../../../../components/snackbar';
// routes
import { PATH_ADMIN } from '../../../../../routes/paths';
// services
import { welcomeMessageService, WelcomeMessageData } from '../../../../../services/admin/welcome-message';

// ----------------------------------------------------------------------

export default function WelcomeMessagePage() {
  const { user } = useAuthContext();
  const { general } = useSettings();
  const { themeStretch } = useSettingsContext();
  const { enqueueSnackbar } = useSnackbar();
  
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState<WelcomeMessageData>({
    message: '',
    enabled: false,
  });
  const [errors, setErrors] = useState<string[]>([]);

  // Load existing welcome message data
  useEffect(() => {
    const loadWelcomeMessage = async () => {
      try {
        setLoading(true);
        const response = await welcomeMessageService.getWelcomeMessage();
        setFormData(response);
      } catch (error: any) {
        console.error('Failed to load welcome message:', error);
        setErrors([error.message || 'Failed to load welcome message']);
        // Set default values on error
        setFormData({
          message: 'NO MESSAGE OR ERROR LOADING',
          enabled: true,
        });
      } finally {
        setLoading(false);
      }
    };

    loadWelcomeMessage();
  }, []);

  const handleInputChange = (field: keyof WelcomeMessageData) => (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const value = field === 'enabled' ? event.target.checked : event.target.value;
    
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));

    // Clear errors when user starts typing
    if (errors.length > 0) {
      setErrors([]);
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    try {
      setSubmitting(true);
      setErrors([]);

      // Validation
      if (!formData.message.trim()) {
        setErrors(['Welcome message is required']);
        return;
      }

      // Get user token from localStorage (this is the standard pattern)
      const userToken = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;

      if (!userToken) {
        setErrors(['User authentication required']);
        console.error('No access token found in localStorage');
        return;
      }

      console.log('🔑 [WelcomeMessage] Using token:', userToken.substring(0, 10) + '...');

      // Call API to update welcome message
      await welcomeMessageService.updateWelcomeMessage(userToken, formData);

      // Show success notification
      enqueueSnackbar('Welcome message updated successfully!', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });

    } catch (error: any) {
      // Show error notification
      enqueueSnackbar(error.message || 'Failed to update welcome message', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
      setErrors([error.message || 'Failed to update welcome message']);
    } finally {
      setSubmitting(false);
    }
  };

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
        <title>
          {general?.app_name ? `${general.app_name} - Welcome Message` : 'Welcome Message'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs
          heading="Welcome Message"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'Welcome Message' },
          ]}
        />

        <Card>
          <CardContent sx={{ p: 4 }}>
            {/* Error Messages */}
            {errors.length > 0 && (
              <Alert severity="error" sx={{ mb: 3 }}>
                <ul style={{ margin: 0, paddingLeft: 20 }}>
                  {errors.map((error, index) => (
                    <li key={index}>{error}</li>
                  ))}
                </ul>
              </Alert>
            )}

            <Box component="form" onSubmit={handleSubmit} sx={{ maxWidth: 600 }}>
              <Stack spacing={4}>
                {/* Welcome Message Input */}
                <Box>
                  <Typography 
                    variant="subtitle2" 
                    sx={{ mb: 1, color: 'text.secondary' }}
                  >
                    Welcome Message
                  </Typography>
                  <TextField
                    fullWidth
                    multiline
                    rows={4}
                    placeholder="Enter your welcome message here..."
                    value={formData.message}
                    onChange={handleInputChange('message')}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                      },
                    }}
                  />
                </Box>

                {/* Enabled Toggle */}
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    Enabled
                  </Typography>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={formData.enabled}
                        onChange={handleInputChange('enabled')}
                        sx={{
                          '& .MuiSwitch-switchBase.Mui-checked': {
                            color: 'primary.main',
                          },
                          '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                            backgroundColor: 'primary.main',
                          },
                        }}
                      />
                    }
                    label=""
                    sx={{ m: 0 }}
                  />
                </Box>

                {/* Submit Button */}
                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  fullWidth
                  disabled={submitting}
                  sx={{
                    py: 1.5,
                    fontSize: '1rem',
                    fontWeight: 600,
                    borderRadius: 2,
                  }}
                >
                  {submitting ? 'Processing...' : 'Proceed'}
                </Button>
              </Stack>
            </Box>
          </CardContent>
        </Card>
      </Container>
    </>
  );
}
