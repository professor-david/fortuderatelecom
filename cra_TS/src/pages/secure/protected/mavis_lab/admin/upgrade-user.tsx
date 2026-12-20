import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import { useSnackbar } from 'notistack';
// form
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import * as Yup from 'yup';
// @mui
import {
  Container,
  Typography,
  Card,
  CardContent,
  Grid,
  TextField,
  Stack,
  Box,
  Alert,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Avatar,
  Chip,
  Autocomplete,
  useTheme,
  useMediaQuery,
  Divider,
  Switch,
  FormControlLabel,
} from '@mui/material';
import { LoadingButton } from '@mui/lab';
// hooks
import { useSettings } from '../../../../../hooks/useSettings';
// layouts
// components
import { useSettingsContext } from '../../../../../components/settings';
import CustomBreadcrumbs from '../../../../../components/custom-breadcrumbs';
import Iconify from '../../../../../components/iconify';
import FormProvider, {
  RHFTextField,
  RHFSelect,
  RHFSwitch,
  RHFAutocomplete,
} from '../../../../../components/hook-form';
// routes
import { PATH_ADMIN } from '../../../../../routes/paths';
// services
import { userManagementService, User } from '../../../../../services/admin/user-management';

// ----------------------------------------------------------------------

// Form validation schema
const UpgradeUserSchema = Yup.object().shape({
  username: Yup.string().required('Username is required'),
  role: Yup.string().required('Account role is required'),
  emailNotification: Yup.boolean(),
});

// Default form values
const defaultValues = {
  username: '',
  role: '',
  emailNotification: true,
};

type FormValuesProps = {
  username: string;
  role: string;
  emailNotification: boolean;
};

// ----------------------------------------------------------------------

export default function UpgradeUserPage() {
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const { themeStretch } = useSettingsContext();
  const { general } = useSettings();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const [searchLoading, setSearchLoading] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  // Form methods
  const methods = useForm<FormValuesProps>({
    resolver: yupResolver(UpgradeUserSchema),
    defaultValues,
  });

  const {
    reset,
    watch,
    setValue,
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  const values = watch();

  // Get role hierarchy for comparison
  const getRoleHierarchy = (role: string): number => {
    const hierarchy = {
      'SMART': 1,
      'AWUF': 2,
      'AGENT': 3,
      'API': 4,
      'SPECIAL': 5,
      'ADMIN': 6
    };
    return hierarchy[role as keyof typeof hierarchy] || 0;
  };

  // Get available roles for upgrade/downgrade
  const getAvailableRoles = (currentRole: string): string[] => {
    const allRoles = ['SMART', 'AWUF', 'AGENT', 'API', 'SPECIAL', 'ADMIN'];
    return allRoles.filter(role => role !== currentRole);
  };

  // Get role display name
  const getRoleDisplayName = (role: string): string => {
    const roleNames = {
      'SMART': 'Smart User',
      'AWUF': 'AWUF User',
      'AGENT': 'Agent',
      'API': 'API User',
      'SPECIAL': 'Special User',
      'ADMIN': 'Administrator'
    };
    return roleNames[role as keyof typeof roleNames] || role;
  };

  // Get type chip
  const getTypeChip = (type: string) => {
    const colors = {
      'SMART': 'default',
      'AWUF': 'info',
      'AGENT': 'primary',
      'API': 'secondary',
      'SPECIAL': 'warning',
      'ADMIN': 'error'
    } as const;

    return (
      <Chip
        label={type}
        color={colors[type as keyof typeof colors] || 'default'}
        size="small"
        variant="outlined"
      />
    );
  };

  // Search users with comprehensive search across multiple pages
  const searchUsers = async (searchValue: string) => {
    if (!searchValue || searchValue.length < 2) {
      setUsers([]);
      return;
    }

    try {
      setSearchLoading(true);
      const userToken = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;

      if (!userToken) {
        enqueueSnackbar('User authentication required', {
          variant: 'error',
          anchorOrigin: { vertical: 'top', horizontal: 'right' }
        });
        return;
      }

      // Use the same working endpoint as the main users page
      // This endpoint properly handles search across all users
      const response = await userManagementService.getUsers(userToken, {
        search: searchValue,
        role: 'ALL',
        status: 'ALL',
        perPage: 1000, // High limit to search more users
        page: 1
      });

      const allUsers = response.all_users.data;
      
      console.log('🔍 [UpgradeUser] Search results:', {
        totalResults: response.all_users.total,
        foundUsers: allUsers.length,
        searchTerm: searchValue
      });

      setUsers(allUsers);
    } catch (error: any) {
      enqueueSnackbar(error.message || 'Failed to search users', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    } finally {
      setSearchLoading(false);
    }
  };

  // Handle user search
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      searchUsers(searchTerm);
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [searchTerm]);

  // Handle form submission
  const onSubmit = async (data: FormValuesProps) => {
    try {
      const userToken = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
      if (!userToken) {
        enqueueSnackbar('User authentication required', {
          variant: 'error',
          anchorOrigin: { vertical: 'top', horizontal: 'right' }
        });
        return;
      }

      await userManagementService.upgradeUser(userToken, data.username, data.role);

      enqueueSnackbar(`Successfully updated ${data.username} to ${data.role} role`, {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });

      // Reset form
      reset();
      setUsers([]);
      setSearchTerm('');

    } catch (error: any) {
      enqueueSnackbar(error.message || 'Failed to update user role', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    }
  };

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - Upgrade User` : 'Upgrade User'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" sx={{ fontWeight: 600, color: 'text.primary', mb: 1 }}>
            Upgrade / Downgrade User Account
          </Typography>
          <Stack direction="row" spacing={1} alignItems="center">
            <Typography variant="body2" color="text.secondary">
              Dashboard
            </Typography>
            <Typography variant="body2" color="text.secondary">
              •
            </Typography>
            <Typography variant="body2" color="text.disabled">
              mavislab-system
            </Typography>
          </Stack>
        </Box>

        {/* Main Form */}
        <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={8}>
              <Card sx={{ boxShadow: 'none', border: '1px solid', borderColor: 'divider' }}>
                <CardContent sx={{ p: { xs: 3, md: 4 } }}>
                  <Stack spacing={3}>
                    {/* User Username Field */}
                    <Box>
                      <Autocomplete
                        options={users}
                        getOptionLabel={(option) => typeof option === 'string' ? option : option.username}
                        value={users.find(user => (typeof user === 'string' ? user : user.username) === values.username) || null}
                        onChange={(event, newValue) => {
                          const username = typeof newValue === 'string' ? newValue : newValue?.username || '';
                          setValue('username', username, { shouldValidate: true });
                          setSearchTerm(username); // Sync search term with selected value
                        }}
                        inputValue={searchTerm}
                        onInputChange={(event, newInputValue, reason) => {
                          setSearchTerm(newInputValue);
                          if (reason === 'clear' || !newInputValue) {
                            setValue('username', '', { shouldValidate: true });
                          }
                        }}
                        loading={searchLoading}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            label="User Username"
                            placeholder="Enter or search username"
                            fullWidth
                            variant="outlined"
                            sx={{
                              '& .MuiOutlinedInput-root': {
                                borderRadius: 2,
                                backgroundColor: 'background.paper',
                              }
                            }}
                            InputProps={{
                              ...params.InputProps,
                              endAdornment: (
                                <>
                                  {searchLoading && <Iconify icon="material-symbols:progress-activity" sx={{ animation: 'spin 1s linear infinite' }} />}
                                  {params.InputProps.endAdornment}
                                </>
                              ),
                            }}
                          />
                        )}
                        renderOption={(props, option) => {
                          if (typeof option === 'string') {
                            return (
                              <Box component="li" {...props}>
                                <Typography variant="body2">{option}</Typography>
                              </Box>
                            );
                          }
                          return (
                            <Box component="li" {...props}>
                              <Stack direction="row" spacing={2} alignItems="center" sx={{ width: '100%' }}>
                                <Avatar src={option.profile_image} alt={option.name} sx={{ width: 32, height: 32 }}>
                                  {option.name.charAt(0).toUpperCase()}
                                </Avatar>
                                <Box sx={{ flex: 1 }}>
                                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                    {option.name} (@{option.username})
                                  </Typography>
                                  <Typography variant="caption" color="text.secondary">
                                    {option.email} • Current: {option.type}
                                  </Typography>
                                </Box>
                              </Stack>
                            </Box>
                          );
                        }}
                        noOptionsText={searchTerm.length < 2 ? "Type at least 2 characters to search" : "No users found"}
                        freeSolo
                        clearOnBlur={false}
                        selectOnFocus
                        handleHomeEndKeys
                      />
                    </Box>

                    {/* Account Role Field */}
                    <RHFSelect name="role" label="Account Role">
                      <MenuItem value="">Select Role</MenuItem>
                      <MenuItem value="SMART">Smart User</MenuItem>
                      <MenuItem value="AWUF">AWUF User</MenuItem>
                      <MenuItem value="AGENT">Agent</MenuItem>
                      <MenuItem value="API">API User</MenuItem>
                      <MenuItem value="SPECIAL">Special User</MenuItem>
                      <MenuItem value="ADMIN">Administrator</MenuItem>
                    </RHFSelect>

                    {/* Email Notification Toggle */}
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 1 }}>
                      <Typography variant="body1" sx={{ fontWeight: 500 }}>
                        Email Notification
                      </Typography>
                      <RHFSwitch name="emailNotification" label="" />
                    </Box>

                    {/* Proceed Button */}
                    <LoadingButton
                      fullWidth
                      size="medium"
                      variant="contained"
                      type="submit"
                      loading={isSubmitting}
                      disabled={!values.username || !values.role}
                      color="primary"
                      sx={{
                        py: 1,
                        fontSize: '0.9rem',
                        fontWeight: 500,
                        borderRadius: 0.5,
                        mt: 2,
                        textTransform: 'none',
                      }}
                    >
                      {isSubmitting ? 'Processing...' : 'Proceed'}
                    </LoadingButton>

                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </FormProvider>
      </Container>
    </>
  );
}

// ----------------------------------------------------------------------


