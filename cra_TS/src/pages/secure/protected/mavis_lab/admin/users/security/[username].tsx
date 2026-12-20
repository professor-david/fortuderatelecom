import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate, useParams } from 'react-router-dom';
import { useSnackbar } from 'notistack';
import {
  Container,
  Typography,
  Card,
  CardContent,
  Grid,
  TextField,
  Button,
  Stack,
  Box,
  Alert,
  Switch,
  FormControlLabel,
  Divider,
  IconButton,
  Tooltip,
  useTheme,
  useMediaQuery,
  Collapse,
} from '@mui/material';
import { LoadingButton } from '@mui/lab';
// hooks
import { useSettings } from '../../../../../../../hooks/useSettings';
// layouts
// components
import { useSettingsContext } from '../../../../../../../components/settings';
import CustomBreadcrumbs from '../../../../../../../components/custom-breadcrumbs';
import { useSnackbar as useSnackbarComponent } from '../../../../../../../components/snackbar';
import Iconify from '../../../../../../../components/iconify';
// routes
import { PATH_ADMIN } from '../../../../../../../routes/paths';
// services
import { userManagementService, User } from '../../../../../../../services/admin/user-management';
import { userSecurityService, ResetPasswordData, ChangeApiKeyData } from '../../../../../../../services/admin/user-security';

// ----------------------------------------------------------------------

export default function UserSecurityPage() {
  const navigate = useNavigate();
  const { username } = useParams<{ username: string }>();
  const { enqueueSnackbar } = useSnackbar();
  const { themeStretch } = useSettingsContext();
  const { general } = useSettings();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const isSmallMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState<string[]>([]);
  const [submitAction, setSubmitAction] = useState<'stay' | 'return'>('return');
  const [expandedSection, setExpandedSection] = useState<'password' | 'apikey' | null>(isMobile ? null : 'password');

  // Password reset state
  const [passwordData, setPasswordData] = useState({
    password: '',
    confirmPassword: '',
    sendNotification: true,
  });
  const [resettingPassword, setResettingPassword] = useState(false);

  // API key state
  const [changingApiKey, setChangingApiKey] = useState(false);
  const [showApiKey, setShowApiKey] = useState(false);

  const handleCopyApiKey = async () => {
    if (!user?.apikey) {
      enqueueSnackbar('No API key available to copy', {
        variant: 'warning',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
      return;
    }

    try {
      // Try modern clipboard API first
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(user.apikey);
      } else {
        // Fallback for older browsers or non-secure contexts
        const textArea = document.createElement('textarea');
        textArea.value = user.apikey;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();

        const successful = document.execCommand('copy');
        document.body.removeChild(textArea);

        if (!successful) {
          throw new Error('Copy command failed');
        }
      }

      enqueueSnackbar('API key copied to clipboard!', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } catch (error) {
      console.error('Copy failed:', error);

      // Show the API key in a prompt as final fallback
      const userConfirmed = window.confirm(
        'Failed to copy automatically. Click OK to see the API key in an alert box where you can manually copy it.'
      );

      if (userConfirmed) {
        window.alert(`API Key: ${user.apikey}`);
      }

      enqueueSnackbar('Copy failed - API key shown in alert', {
        variant: 'info',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    }
  };

  // Load user data
  useEffect(() => {
    const loadUser = async () => {
      if (!username) return;
      
      try {
        setLoading(true);
        const userToken = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
        
        if (!userToken) {
          setErrors(['User authentication required']);
          return;
        }

        // Get users and find the specific user
        // Use a larger perPage to ensure we find the user even if search returns multiple results
        const response = await userManagementService.getUsers(userToken, {
          role: 'ALL',
          status: 'ALL',
          search: username as string,
          page: 1,
          perPage: 100, // Increased from 1 to ensure we get the user in results
        });

        // Case-insensitive username comparison to handle any case differences
        const foundUser = response.all_users.data.find(
          u => u.username.toLowerCase() === username.toLowerCase()
        );
        
        if (!foundUser) {
          setErrors(['User not found']);
          return;
        }

        setUser(foundUser);
      } catch (error: any) {
        setErrors([error.message || 'Failed to load user']);
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, [username]);

  const handlePasswordReset = async (action: 'stay' | 'return') => {
    try {
      setResettingPassword(true);
      setSubmitAction(action);
      setErrors([]);

      // Validation
      if (!passwordData.password.trim()) {
        setErrors(['Password is required']);
        return;
      }
      if (passwordData.password !== passwordData.confirmPassword) {
        setErrors(['Passwords do not match']);
        return;
      }
      if (passwordData.password.length < 8) {
        setErrors(['Password must be at least 8 characters']);
        return;
      }

      const userToken = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
      if (!userToken) {
        setErrors(['User authentication required']);
        return;
      }

      const resetData: ResetPasswordData = {
        user_username: user!.username,
        password: passwordData.password,
        isnotif: passwordData.sendNotification,
      };

      await userSecurityService.resetUserPassword(userToken, resetData);

      enqueueSnackbar('Password reset successfully!', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });

      // Clear form
      setPasswordData({
        password: '',
        confirmPassword: '',
        sendNotification: true,
      });

      // Handle different actions
      if (action === 'return') {
        // Redirect to users list
        navigate('/secure/protected/mavis_lab/admin/users');
      }
      // If action is 'stay', just stay on the page with success message

    } catch (error: any) {
      enqueueSnackbar(error.message || 'Failed to reset password', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
      setErrors([error.message || 'Failed to reset password']);
    } finally {
      setResettingPassword(false);
      setSubmitAction('return');
    }
  };

  const handleApiKeyChange = async (action: 'stay' | 'return') => {
    try {
      setChangingApiKey(true);
      setSubmitAction(action);
      setErrors([]);

      const userToken = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
      if (!userToken) {
        setErrors(['User authentication required']);
        return;
      }

      const apiKeyData: ChangeApiKeyData = {
        username: user!.username,
      };

      await userSecurityService.changeUserApiKey(userToken, apiKeyData);

      enqueueSnackbar('API key changed successfully!', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });

      // Handle different actions
      if (action === 'return') {
        // Redirect to users list
        navigate('/secure/protected/mavis_lab/admin/users');
      } else {
        // Reload user data to get the new API key
        window.location.reload();
      }

    } catch (error: any) {
      enqueueSnackbar(error.message || 'Failed to change API key', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
      setErrors([error.message || 'Failed to change API key']);
    } finally {
      setChangingApiKey(false);
      setSubmitAction('return');
    }
  };

  if (loading) {
    return (
      <Container maxWidth={themeStretch ? false : 'lg'}>
        <Typography>Loading user security settings...</Typography>
      </Container>
    );
  }

  if (!user) {
    return (
      <Container maxWidth={themeStretch ? false : 'lg'}>
        <Typography color="error">User not found</Typography>
      </Container>
    );
  }

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - User Security: ${user.name}` : `User Security: ${user.name}`}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs
          heading={isMobile ? `Security: ${user.username}` : `User Security: ${user.name}`}
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'Users', href: PATH_ADMIN.users },
            { name: user.username, href: `/secure/protected/mavis_lab/admin/users/edit/${user.username}` },
            { name: 'Security' },
          ]}
          action={
            <Stack direction={isMobile ? "column" : "row"} spacing={isMobile ? 1 : 2}>
              <Button
                variant="outlined"
                color="primary"
                startIcon={!isSmallMobile ? <Iconify icon="eva:arrow-back-fill" width={16} /> : undefined}
                onClick={() => navigate(-1)}
                size="small"
                fullWidth={isMobile}
                sx={{
                  py: 0.75,
                  px: 2,
                  fontSize: '0.8rem',
                  fontWeight: 500,
                  borderRadius: 1.5,
                  minWidth: 'auto',
                }}
              >
                {isMobile ? "Back" : "Back to Edit"}
              </Button>
              <Button
                variant="outlined"
                color="secondary"
                startIcon={!isSmallMobile ? <Iconify icon="material-symbols:list" width={16} /> : undefined}
                onClick={() => navigate('/secure/protected/mavis_lab/admin/users')}
                size="small"
                fullWidth={isMobile}
                sx={{
                  py: 0.75,
                  px: 2,
                  fontSize: '0.8rem',
                  fontWeight: 500,
                  borderRadius: 1.5,
                  minWidth: 'auto',
                }}
              >
                {isMobile ? "Users" : "Users List"}
              </Button>
            </Stack>
          }
        />

        {errors.length > 0 && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {errors.map((error, index) => (
              <div key={index}>{error}</div>
            ))}
          </Alert>
        )}

        <Grid container spacing={3}>
          {/* User Info Card */}
          <Grid item xs={12}>
            <Card>
              <CardContent sx={{ p: isMobile ? 2 : 3 }}>
                <Stack direction={isMobile ? "column" : "row"} alignItems={isMobile ? "flex-start" : "center"} spacing={2}>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant={isMobile ? "h6" : "h6"} color="primary.main" sx={{ fontSize: isMobile ? '1.1rem' : '1.25rem' }}>
                      {user.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: isMobile ? '0.8rem' : '0.875rem' }}>
                      @{user.username}
                    </Typography>
                    {!isMobile && (
                      <Typography variant="body2" color="text.secondary">
                        {user.email}
                      </Typography>
                    )}
                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: isMobile ? '0.8rem' : '0.875rem' }}>
                      {user.type} • ID: #{user.id}
                    </Typography>
                    {isMobile && (
                      <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.8rem', mt: 0.5 }}>
                        {user.email}
                      </Typography>
                    )}
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          {/* Password Reset Card */}
          <Grid item xs={12} md={isMobile ? 12 : 6}>
            <Card>
              <CardContent sx={{ p: isMobile ? 2 : 4 }}>
                <Stack
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                  sx={{ mb: isMobile ? 2 : 3, cursor: isMobile ? 'pointer' : 'default' }}
                  onClick={isMobile ? () => setExpandedSection(expandedSection === 'password' ? null : 'password') : undefined}
                >
                  <Stack direction="row" alignItems="center" spacing={2}>
                    <Iconify icon="material-symbols:lock-reset" width={isMobile ? 20 : 24} color="primary.main" />
                    <Typography variant={isMobile ? "subtitle1" : "h6"} color="primary.main">
                      Reset Password
                    </Typography>
                  </Stack>
                  {isMobile && (
                    <IconButton size="small">
                      <Iconify
                        icon={expandedSection === 'password' ? "material-symbols:expand-less" : "material-symbols:expand-more"}
                        width={20}
                      />
                    </IconButton>
                  )}
                </Stack>

                <Collapse in={!isMobile || expandedSection === 'password'}>
                  <Stack spacing={isMobile ? 2 : 3}>
                    <TextField
                      fullWidth
                      type="password"
                      label="New Password"
                      value={passwordData.password}
                      onChange={(e) => setPasswordData(prev => ({ ...prev, password: e.target.value }))}
                      placeholder="Enter new password"
                      size={isMobile ? "small" : "medium"}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 2,
                        },
                      }}
                    />

                    <TextField
                      fullWidth
                      type="password"
                      label="Confirm Password"
                      value={passwordData.confirmPassword}
                      onChange={(e) => setPasswordData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                      placeholder="Confirm new password"
                      size={isMobile ? "small" : "medium"}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 2,
                        },
                      }}
                    />

                    <FormControlLabel
                      control={
                        <Switch
                          checked={passwordData.sendNotification}
                          onChange={(e) => setPasswordData(prev => ({
                            ...prev,
                            sendNotification: e.target.checked
                          }))}
                          size={isMobile ? "small" : "medium"}
                        />
                      }
                      label={
                        <Typography variant={isMobile ? "body2" : "body1"}>
                          Send email notification to user
                        </Typography>
                      }
                    />

                    <Stack direction="column" spacing={isMobile ? 1.5 : 2}>
                      <LoadingButton
                        fullWidth
                        size="small"
                        variant="contained"
                        color="success"
                        loading={resettingPassword && submitAction === 'stay'}
                        onClick={() => handlePasswordReset('stay')}
                        sx={{
                          py: 0.75,
                          px: 2.5,
                          fontSize: '0.8rem',
                          fontWeight: 600,
                          borderRadius: 1.5,
                          minWidth: 'auto',
                        }}
                      >
                        {resettingPassword && submitAction === 'stay' ? 'Resetting...' : 'Reset & Stay'}
                      </LoadingButton>

                      <LoadingButton
                        fullWidth
                        size="small"
                        variant="contained"
                        color="error"
                        loading={resettingPassword && submitAction === 'return'}
                        onClick={() => handlePasswordReset('return')}
                        sx={{
                          py: 0.75,
                          px: 2.5,
                          fontSize: '0.8rem',
                          fontWeight: 600,
                          borderRadius: 1.5,
                          minWidth: 'auto',
                        }}
                      >
                        {resettingPassword && submitAction === 'return' ? 'Resetting...' : 'Reset & Return to List'}
                      </LoadingButton>
                    </Stack>
                  </Stack>
                </Collapse>
              </CardContent>
            </Card>
          </Grid>

          {/* API Key Management Card */}
          <Grid item xs={12} md={isMobile ? 12 : 6}>
            <Card>
              <CardContent sx={{ p: isMobile ? 2 : 4 }}>
                <Stack
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                  sx={{ mb: isMobile ? 2 : 3, cursor: isMobile ? 'pointer' : 'default' }}
                  onClick={isMobile ? () => setExpandedSection(expandedSection === 'apikey' ? null : 'apikey') : undefined}
                >
                  <Stack direction="row" alignItems="center" spacing={2}>
                    <Iconify icon="material-symbols:key" width={isMobile ? 20 : 24} color="primary.main" />
                    <Typography variant={isMobile ? "subtitle1" : "h6"} color="primary.main">
                      API Key Management
                    </Typography>
                  </Stack>
                  {isMobile && (
                    <IconButton size="small">
                      <Iconify
                        icon={expandedSection === 'apikey' ? "material-symbols:expand-less" : "material-symbols:expand-more"}
                        width={20}
                      />
                    </IconButton>
                  )}
                </Stack>

                <Collapse in={!isMobile || expandedSection === 'apikey'}>
                  <Stack spacing={isMobile ? 2 : 3}>
                    <Alert severity="info" sx={{ fontSize: isMobile ? '0.8rem' : '0.875rem' }}>
                      Changing the API key will generate a new unique key for this user.
                      The old API key will no longer work.
                    </Alert>

                    <Box sx={{ p: isMobile ? 1.5 : 2, bgcolor: 'grey.100', borderRadius: 1 }}>
                      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
                        <Typography variant="body2" color="text.secondary" sx={{ fontSize: isMobile ? '0.8rem' : '0.875rem' }}>
                          Current API Key
                        </Typography>
                        <Stack direction="row" spacing={0.5}>
                          <Tooltip title="Copy API Key">
                            <IconButton
                              size="small"
                              onClick={handleCopyApiKey}
                              disabled={!user?.apikey}
                              sx={{ color: 'success.main', p: isMobile ? 0.5 : 1 }}
                            >
                              <Iconify icon="material-symbols:content-copy" width={isMobile ? 16 : 20} />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title={showApiKey ? "Hide API Key" : "Show API Key"}>
                            <IconButton
                              size="small"
                              onClick={() => setShowApiKey(!showApiKey)}
                              sx={{ color: 'primary.main', p: isMobile ? 0.5 : 1 }}
                            >
                              <Iconify
                                icon={showApiKey ? "material-symbols:visibility-off" : "material-symbols:visibility"}
                                width={isMobile ? 16 : 20}
                              />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      </Stack>
                      <Box sx={{
                        p: isMobile ? 0.75 : 1,
                        bgcolor: 'background.paper',
                        borderRadius: 1,
                        border: 1,
                        borderColor: 'divider',
                        position: 'relative',
                        minHeight: isMobile ? 32 : 40
                      }}>
                        <Typography
                          variant="body2"
                          sx={{
                            fontFamily: 'monospace',
                            fontSize: isMobile ? '0.75rem' : '0.875rem',
                            wordBreak: 'break-all',
                            color: showApiKey ? 'text.primary' : 'transparent',
                            textShadow: showApiKey ? 'none' : '0 0 8px rgba(0,0,0,0.5)',
                            userSelect: showApiKey ? 'text' : 'none',
                            lineHeight: isMobile ? 1.2 : 1.4
                          }}
                        >
                          {user?.apikey || 'No API key available'}
                        </Typography>
                        {!showApiKey && (
                          <Box sx={{
                            position: 'absolute',
                            top: '50%',
                            left: '50%',
                            transform: 'translate(-50%, -50%)',
                            color: 'text.secondary',
                            fontSize: isMobile ? '0.75rem' : '0.875rem',
                            pointerEvents: 'none'
                          }}>
                            {isMobile ? '••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••' : '••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••'}
                          </Box>
                        )}
                      </Box>
                    </Box>

                    <Stack direction="column" spacing={isMobile ? 1.5 : 2}>
                      <LoadingButton
                        fullWidth
                        size="small"
                        variant="contained"
                        color="success"
                        loading={changingApiKey && submitAction === 'stay'}
                        onClick={() => handleApiKeyChange('stay')}
                        sx={{
                          py: 0.75,
                          px: 2.5,
                          fontSize: '0.8rem',
                          fontWeight: 600,
                          borderRadius: 1.5,
                          minWidth: 'auto',
                        }}
                      >
                        {changingApiKey && submitAction === 'stay' ? 'Generating...' : 'Generate & Stay'}
                      </LoadingButton>

                      <LoadingButton
                        fullWidth
                        size="small"
                        variant="contained"
                        color="warning"
                        loading={changingApiKey && submitAction === 'return'}
                        onClick={() => handleApiKeyChange('return')}
                        sx={{
                          py: 0.75,
                          px: 2.5,
                          fontSize: '0.8rem',
                          fontWeight: 600,
                          borderRadius: 1.5,
                          minWidth: 'auto',
                        }}
                      >
                        {changingApiKey && submitAction === 'return' ? 'Generating...' : 'Generate & Return to List'}
                      </LoadingButton>
                    </Stack>
                  </Stack>
                </Collapse>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </>
  );
}

// ----------------------------------------------------------------------


