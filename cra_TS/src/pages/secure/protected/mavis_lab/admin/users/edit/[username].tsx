import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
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
  Select,
  FormControl,
  InputLabel,
  Switch,
  FormControlLabel,
  Divider,
  Avatar,
  IconButton,
  Chip,
  CircularProgress,
  Radio,
  RadioGroup,
  styled,
} from '@mui/material';
// hooks
import { useSettings } from '../../../../../../../hooks/useSettings';
// layouts
// components
import { useSettingsContext } from '../../../../../../../components/settings';
import CustomBreadcrumbs from '../../../../../../../components/custom-breadcrumbs';
import { useSnackbar } from '../../../../../../../components/snackbar';
// routes
import { PATH_ADMIN } from '../../../../../../../routes/paths';
// services
import {
  userManagementService,
  EditUserData,
  User,
  AccountResult,
  AccountState,
  CreateAccountsResponse,
  UserKycInfo,
} from '../../../../../../../services/admin/user-management';
import { isOn, toFlagString, type FlagValue } from '../../../../../../../constants/statusFlags';
// components
import Iconify from '../../../../../../../components/iconify';

// ----------------------------------------------------------------------

const UploadBox = styled(Box)(({ theme }) => ({
  width: 120,
  height: 120,
  borderRadius: '50%',
  border: `2px dashed ${theme.palette.divider}`,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  transition: 'all 0.3s ease',
  '&:hover': {
    borderColor: theme.palette.primary.main,
    backgroundColor: theme.palette.action.hover,
  },
}));

// ----------------------------------------------------------------------

export default function EditUserPage() {
  const { general } = useSettings();
  const { themeStretch } = useSettingsContext();
  const { enqueueSnackbar } = useSnackbar();
  const navigate = useNavigate();
  const { username } = useParams<{ username: string }>();
  const [searchParams] = useSearchParams();
  const returnPage = searchParams.get('page') || '1';
  
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitAction, setSubmitAction] = useState<'stay' | 'return'>('return');
  const [creatingAccounts, setCreatingAccounts] = useState(false);
  // KYC + one-click virtual account generation
  const [kycInfo, setKycInfo] = useState<UserKycInfo | null>(null);
  const [bvnInput, setBvnInput] = useState('');
  const [ninInput, setNinInput] = useState('');
  const [savingKyc, setSavingKyc] = useState(false);
  const [accountResults, setAccountResults] = useState<CreateAccountsResponse | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [formData, setFormData] = useState<EditUserData>({
    name: '',
    username: '',
    email: '',
    phone: '',
    type: 'SMART',
    kyc: "0",
    status: "1",
    bal: '',
    refbal: '',
    address: '',
    about: '',
    webhook: '',
    email_verified: 0,
    user_limit: '',
    reason: '',
    pin: '',
    ref: '',
    payvessel_9psb: '',
    payvessel_palmpay: '',
    payvessel_active: 0,
    virjupay_dotmfb: '',
    otp: '',
  });
  const [errors, setErrors] = useState<string[]>([]);
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');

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
        
        if (foundUser) {
          setUser(foundUser);
          
          // Normalize API fields that may arrive as string or number
          const normalizeStatus = (value: FlagValue, defaultValue: string = '0'): string => {
            const code = toFlagString(value);
            return code || defaultValue;
          };

          // Normalize boolean/status fields (handles ACTIVE, "1", 1, etc.)
          const normalizeBoolean = (value: FlagValue | string, defaultValue: number = 0): number => {
            if (value === undefined || value === null) return defaultValue;
            if (typeof value === 'string' && value.toUpperCase() === 'ACTIVE') return 1;
            return isOn(value) ? 1 : 0;
          };
          
          setFormData({
            user_id: foundUser.id, // Add user_id for backend identification
            name: foundUser.name,
            username: foundUser.username,
            email: foundUser.email,
            phone: foundUser.phone,
            type: foundUser.type,
            kyc: normalizeStatus(foundUser.kyc, "0"), // Handles both "1" and 1
            status: normalizeStatus(foundUser.status, "1"), // Handles both "1" and 1
            bal: foundUser.bal,
            refbal: foundUser.refbal,
            address: foundUser.address || '',
            about: foundUser.about || '',
            webhook: foundUser.webhook || '',
            email_verified: 1, // Assume verified for existing users (field may not exist in User type)
            user_limit: foundUser.user_limit || '',
            reason: foundUser.reason || '',
            pin: foundUser.pin || '',
            ref: foundUser.ref || '',
            payvessel_9psb: foundUser.payvessel_9psb || '',
            payvessel_palmpay: foundUser.payvessel_palmpay || '',
            payvessel_active: normalizeBoolean(foundUser.payvessel_active, 0),
            virjupay_dotmfb: foundUser.virjupay_dotmfb || '',
            otp: foundUser.otp || '',
          });

          // Set existing profile image if available
          if (foundUser.profile_image) {
            setImagePreview(foundUser.profile_image);
          }
        } else {
          setErrors(['User not found']);
        }

      } catch (error: any) {
        console.error('Failed to load user:', error);
        setErrors([error.message || 'Failed to load user']);
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, [username]);

  // Load which KYC (if any) is already on file for this user
  useEffect(() => {
    const loadKyc = async () => {
      if (!user?.username) return;
      const adminToken = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
      if (!adminToken) return;

      try {
        setKycInfo(await userManagementService.getUserKyc(adminToken, user.username));
      } catch (error) {
        // Non-critical - the section still works, it just can't show what is on file
        console.warn('Could not load user KYC:', error);
      }
    };

    loadKyc();
  }, [user?.username]);

  const handleInputChange = (field: keyof EditUserData) => (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setFormData(prev => ({
      ...prev,
      [field]: event.target.value,
    }));

    // Clear errors when user starts typing
    if (errors.length > 0) {
      setErrors([]);
    }
  };

  const handleSelectChange = (field: keyof EditUserData) => (
    event: any
  ) => {
    setFormData(prev => ({
      ...prev,
      [field]: event.target.value,
    }));
  };

  const handleSwitchChange = (field: keyof EditUserData) => (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setFormData(prev => ({
      ...prev,
      [field]: event.target.checked ? 1 : 0,
    }));
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
      if (!allowedTypes.includes(file.type)) {
        setErrors(['Please upload a valid image file (JPEG, PNG, GIF)']);
        return;
      }

      // Validate file size (3.1MB max)
      const maxSize = 3.1 * 1024 * 1024; // 3.1MB in bytes
      if (file.size > maxSize) {
        setErrors(['Image size must be less than 3.1MB']);
        return;
      }

      setProfileImage(file);

      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);

      // Clear errors
      setErrors([]);
    }
  };

  const removeImage = () => {
    setProfileImage(null);
    setImagePreview('');
  };

  const toast = (message: string, variant: 'success' | 'error' | 'warning') =>
    enqueueSnackbar(message, { variant, anchorOrigin: { vertical: 'top', horizontal: 'right' } });

  // BVN / NIN boxes: digits only, max 11
  const handleKycInput = (setter: (value: string) => void) => (
    event: React.ChangeEvent<HTMLInputElement>
  ) => setter(event.target.value.replace(/\D/g, '').slice(0, 11));

  const kycInputsValid =
    (bvnInput === '' || bvnInput.length === 11) && (ninInput === '' || ninInput.length === 11);

  // Saves whatever BVN / NIN was typed (a blank box keeps what is already on file)
  const saveTypedKyc = async (adminToken: string, targetUsername: string) => {
    await userManagementService.saveUserKyc(adminToken, targetUsername, {
      bvn: bvnInput,
      nin: ninInput,
    });
    setBvnInput('');
    setNinInput('');
    setKycInfo(await userManagementService.getUserKyc(adminToken, targetUsername));
    setFormData(prev => ({ ...prev, kyc: '1' }));
  };

  const handleSaveKyc = async () => {
    if (!user) return;
    try {
      setSavingKyc(true);
      const adminToken = localStorage.getItem('accessToken');
      if (!adminToken) throw new Error('Admin authentication required');
      if (!bvnInput && !ninInput) throw new Error('Enter a BVN or NIN first');

      await saveTypedKyc(adminToken, user.username);
      toast('KYC saved.', 'success');
    } catch (error: any) {
      toast(error.message || 'Failed to save KYC', 'error');
    } finally {
      setSavingKyc(false);
    }
  };

  // One click: save any typed KYC, then create Payvessel + VirjuPay accounts
  const handleCreateVirtualAccounts = async () => {
    if (!user) return;
    try {
      setCreatingAccounts(true);
      setAccountResults(null);
      const adminToken = localStorage.getItem('accessToken');
      if (!adminToken) throw new Error('Admin authentication required');

      if (bvnInput || ninInput) {
        await saveTypedKyc(adminToken, user.username);
      }

      const response = await userManagementService.adminCreateUserAccounts(adminToken, user.username);
      setAccountResults(response);

      // Show the new numbers straight away (no page reload, so the results below stay visible)
      if (response.accounts) {
        const { payvessel, virjupay } = response.accounts;
        setFormData(prev => ({
          ...prev,
          payvessel_9psb: payvessel['9psb'] || '',
          payvessel_palmpay: payvessel.palmpay || '',
          payvessel_active: payvessel.active === 'ACTIVE' ? 1 : prev.payvessel_active,
          virjupay_dotmfb: virjupay.dotmfb || '',
        }));
      }
      if (response.kyc?.has_kyc) {
        setKycInfo(await userManagementService.getUserKyc(adminToken, user.username));
      }

      toast(response.message, response.status === 'success' ? 'success' : 'warning');
    } catch (error: any) {
      toast(error.message || 'Failed to create virtual accounts', 'error');
    } finally {
      setCreatingAccounts(false);
    }
  };

  const accountStateStyle = (state: AccountState): { color: 'success' | 'warning' | 'error' | 'default'; label: string } => {
    switch (state) {
      case 'created':
        return { color: 'success', label: 'Created' };
      case 'exists':
        return { color: 'success', label: 'Already set' };
      case 'partial':
        return { color: 'warning', label: 'Partly created' };
      case 'needs_kyc':
        return { color: 'warning', label: 'Needs KYC' };
      case 'not_configured':
        return { color: 'error', label: 'Not configured' };
      case 'failed':
        return { color: 'error', label: 'Failed' };
      default:
        return { color: 'default', label: 'Switched off' };
    }
  };

  const handleSubmit = async (action: 'stay' | 'return') => {
    try {
      setSubmitting(true);
      setSubmitAction(action);
      setErrors([]);

      // Get user token from localStorage
      const userToken = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;

      if (!userToken) {
        setErrors(['User authentication required']);
        return;
      }

      // Validation
      if (!formData.name.trim()) {
        setErrors(['Name is required']);
        return;
      }
      if (!formData.username.trim()) {
        setErrors(['Username is required']);
        return;
      }
      if (!formData.email.trim()) {
        setErrors(['Email is required']);
        return;
      }
      if (!formData.phone.trim()) {
        setErrors(['Phone is required']);
        return;
      }

      // Call API to edit user
      await userManagementService.editUser(userToken, formData, profileImage || undefined);

      // Show success notification
      enqueueSnackbar('User updated successfully!', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });

      // Handle different actions
      if (action === 'return') {
        // Redirect to users list with the page we came from
        navigate(`/secure/protected/mavis_lab/admin/users?page=${returnPage}`);
      } else if (profileImage) {
        // Stay on the page - just show success message
        // Clear any uploaded profile image since it's now saved
        setProfileImage(null);
        // Keep the preview showing the uploaded image
        // No need to refresh - just stay on the page with success message
      }

    } catch (error: any) {
      // Show error notification
      enqueueSnackbar(error.message || 'Failed to update user', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
      setErrors([error.message || 'Failed to update user']);
    } finally {
      setSubmitting(false);
      setSubmitAction('return');
    }
  };

  const statusLabel = (s: FlagValue) => ({
    text: userManagementService.getStatusLabel(s),
    color: userManagementService.getStatusColor(s),
  });

  if (loading) {
    return (
      <Container maxWidth={themeStretch ? false : 'lg'} sx={{ py: 4, textAlign: 'center' }}>
        <CircularProgress />
        <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
          Loading user…
        </Typography>
      </Container>
    );
  }

  if (!user) {
    return (
      <Container maxWidth={themeStretch ? false : 'lg'}>
        <Alert severity="error">User not found</Alert>
      </Container>
    );
  }

  const SwitchRow = ({
    label,
    description,
    checked,
    onChange,
  }: {
    label: string;
    description: string;
    checked: boolean;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  }) => (
    <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={2}>
      <Box>
        <Typography variant="body2" fontWeight={600}>{label}</Typography>
        <Typography variant="caption" color="text.secondary">{description}</Typography>
      </Box>
      <Switch checked={checked} onChange={onChange} sx={{ flexShrink: 0 }} />
    </Stack>
  );

  return (
    <>
      <Helmet>
        <title>{general?.app_name ? `${general.app_name} - Edit User` : 'Edit User'}</title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs
          heading={`Edit: ${user.name}`}
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'Users', href: PATH_ADMIN.users },
            { name: 'Edit' },
          ]}
          action={
            <Stack direction="row" spacing={1}>
              <Button
                variant="contained"
                color="secondary"
                size="small"
                startIcon={<Iconify icon="material-symbols:security" width={16} />}
                onClick={() => navigate(`/secure/protected/mavis_lab/admin/users/security/${user?.username}`)}
                sx={{ borderRadius: 1.5, fontSize: '0.8rem' }}
              >
                Security
              </Button>
              <Button
                variant="outlined"
                size="small"
                startIcon={<Iconify icon="eva:arrow-back-fill" width={16} />}
                onClick={() => navigate(`/secure/protected/mavis_lab/admin/users?page=${returnPage}`)}
                sx={{ borderRadius: 1.5, fontSize: '0.8rem' }}
              >
                Back
              </Button>
            </Stack>
          }
        />

        {errors.length > 0 && (
          <Alert severity="error" sx={{ mb: 3 }}>
            <ul style={{ margin: 0, paddingLeft: 20 }}>
              {errors.map((error, index) => <li key={index}>{error}</li>)}
            </ul>
          </Alert>
        )}

        <Grid container spacing={3}>

          {/* ── Left sidebar ──────────────────────────────────────── */}
          <Grid item xs={12} md={4}>
            <Stack spacing={3}>

              {/* Profile photo */}
              <Card>
                <CardContent sx={{ p: 3, textAlign: 'center' }}>
                  <Box sx={{ position: 'relative', display: 'inline-block', mb: 1.5 }}>
                    {imagePreview ? (
                      <>
                        <Avatar src={imagePreview} sx={{ width: 100, height: 100, mx: 'auto' }} />
                        <IconButton
                          onClick={removeImage}
                          size="small"
                          sx={{
                            position: 'absolute', top: -6, right: -6,
                            bgcolor: 'error.main', color: 'white',
                            '&:hover': { bgcolor: 'error.dark' },
                            width: 28, height: 28,
                          }}
                        >
                          <Iconify icon="material-symbols:close" width={14} />
                        </IconButton>
                      </>
                    ) : (
                      <UploadBox component="label" sx={{ mx: 'auto', width: 100, height: 100 }}>
                        <Iconify icon="material-symbols:camera-alt" width={28} color="text.secondary" />
                        <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, fontSize: '0.7rem' }}>
                          Upload
                        </Typography>
                      </UploadBox>
                    )}
                  </Box>
                  <input id="profile-image-upload" type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} />
                  <Typography variant="caption" display="block" color="text.secondary">
                    JPEG · PNG · GIF · max 3.1 MB
                  </Typography>
                </CardContent>
              </Card>

              {/* Account status */}
              <Card>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="subtitle2" sx={{ mb: 1.5 }}>Account Status</Typography>
                  <RadioGroup
                    value={String(formData.status)}
                    onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value }))}
                  >
                    {[
                      { value: '1', label: 'Active' },
                      { value: '3', label: 'Deactivated' },
                      { value: '2', label: 'Banned' },
                      { value: '0', label: 'Unverified' },
                    ].map(({ value, label }) => (
                      <FormControlLabel
                        key={value}
                        value={value}
                        control={<Radio size="small" />}
                        label={<Typography variant="body2">{label}</Typography>}
                        sx={{ mb: 0.5 }}
                      />
                    ))}
                  </RadioGroup>

                  <Divider sx={{ my: 2 }} />

                  <Stack spacing={2}>
                    <SwitchRow
                      label="Email Verified"
                      description="Disable to send the user a verification email"
                      checked={formData.email_verified === 1}
                      onChange={(e) => setFormData(prev => ({ ...prev, email_verified: e.target.checked ? 1 : 0 }))}
                    />
                    <SwitchRow
                      label="KYC Verified"
                      description="Disable if this account has not been KYC verified"
                      checked={isOn(formData.kyc)}
                      onChange={(e) => setFormData(prev => ({ ...prev, kyc: e.target.checked ? '1' : '0' }))}
                    />
                  </Stack>
                </CardContent>
              </Card>

              {/* Quick stats */}
              <Card>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="subtitle2" sx={{ mb: 2 }}>Account Overview</Typography>
                  <Stack spacing={1.5}>
                    {[
                      { label: 'User ID', value: `#${user.id}` },
                      { label: 'Main Balance', value: `₦${user.bal}` },
                      { label: 'Referral Balance', value: `₦${user.refbal}` },
                      { label: 'Joined', value: new Date(user.date).toLocaleDateString() },
                      { label: 'Status', value: <Chip label={statusLabel(user.status).text} color={statusLabel(user.status).color} size="small" /> },
                    ].map(({ label, value }) => (
                      <Stack key={label} direction="row" justifyContent="space-between" alignItems="center">
                        <Typography variant="caption" color="text.secondary">{label}</Typography>
                        {typeof value === 'string'
                          ? <Typography variant="body2" fontWeight={600}>{value}</Typography>
                          : value}
                      </Stack>
                    ))}
                  </Stack>
                </CardContent>
              </Card>

            </Stack>
          </Grid>

          {/* ── Right main content ────────────────────────────────── */}
          <Grid item xs={12} md={8}>
            <Stack spacing={3}>

              {/* User info form */}
              <Card>
                <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
                  <Typography variant="h6" sx={{ mb: 3 }}>User Information</Typography>
                  <Grid container spacing={2}>

                    <Grid item xs={12} sm={6}>
                      <TextField fullWidth label="Full Name" value={formData.name}
                        onChange={handleInputChange('name')} placeholder="Enter full name" required />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField fullWidth label="Username" value={formData.username}
                        onChange={handleInputChange('username')} disabled />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField fullWidth label="Email" type="email" value={formData.email}
                        onChange={handleInputChange('email')} placeholder="Enter email" required />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField fullWidth label="Phone" value={formData.phone}
                        onChange={handleInputChange('phone')} placeholder="Enter phone number" required />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <FormControl fullWidth>
                        <InputLabel>User Type</InputLabel>
                        <Select value={formData.type} label="User Type" onChange={handleSelectChange('type')}>
                          <MenuItem value="SMART">Smart User</MenuItem>
                          <MenuItem value="AWUF">AWUF User</MenuItem>
                          <MenuItem value="AGENT">Agent</MenuItem>
                          <MenuItem value="API">API User</MenuItem>
                          <MenuItem value="SPECIAL">Special User</MenuItem>
                          <MenuItem value="ADMIN">Administrator</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField fullWidth label="Transaction PIN" value={formData.pin}
                        onChange={handleInputChange('pin')} placeholder="4-digit PIN"
                        inputProps={{ maxLength: 4 }} />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField fullWidth label="User Limit" value={formData.user_limit}
                        onChange={handleInputChange('user_limit')} placeholder="Enter limit" type="number" />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField fullWidth label="Referral Username" value={formData.ref}
                        onChange={handleInputChange('ref')} placeholder="Enter referral username" />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField fullWidth label="Webhook URL" value={formData.webhook}
                        onChange={handleInputChange('webhook')} placeholder="https://…" />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField fullWidth label="Address" value={formData.address}
                        onChange={handleInputChange('address')} placeholder="Enter address" />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField fullWidth label="Reason" value={formData.reason}
                        onChange={handleInputChange('reason')} placeholder="Reason for status change" />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField fullWidth multiline rows={3} label="About User" value={formData.about}
                        onChange={handleInputChange('about')} placeholder="About this user" />
                    </Grid>

                  </Grid>
                </CardContent>
              </Card>

              {/* Payment settings */}
              <Card>
                <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
                  <Typography variant="h6" sx={{ mb: 2 }}>Payment Settings</Typography>
                  <Stack spacing={2} divider={<Divider />}>
                    <SwitchRow
                      label="Payvessel Active"
                      description="Enable Payvessel (9PSB / PalmPay) for this user"
                      checked={formData.payvessel_active === 1}
                      onChange={(e) => setFormData(prev => ({ ...prev, payvessel_active: e.target.checked ? 1 : 0 }))}
                    />
                  </Stack>
                </CardContent>
              </Card>

              {/* Action buttons */}
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} justifyContent="flex-end">
                <Button
                  fullWidth={false}
                  variant="outlined"
                  onClick={() => navigate(`/secure/protected/mavis_lab/admin/users?page=${returnPage}`)}
                  disabled={submitting}
                  sx={{ order: { xs: 3, sm: 1 } }}
                >
                  Cancel
                </Button>
                <Button
                  variant="contained"
                  color="success"
                  disabled={submitting}
                  onClick={() => handleSubmit('stay')}
                  startIcon={submitting && submitAction === 'stay' ? <CircularProgress size={16} color="inherit" /> : null}
                  sx={{ order: { xs: 2, sm: 2 } }}
                >
                  {submitting && submitAction === 'stay' ? 'Saving…' : 'Save & Stay'}
                </Button>
                <Button
                  variant="contained"
                  color="primary"
                  disabled={submitting}
                  onClick={() => handleSubmit('return')}
                  startIcon={submitting && submitAction === 'return' ? <CircularProgress size={16} color="inherit" /> : null}
                  sx={{ order: { xs: 1, sm: 3 } }}
                >
                  {submitting && submitAction === 'return' ? 'Saving…' : 'Save & Return'}
                </Button>
              </Stack>

            </Stack>
          </Grid>

          {/* ── KYC & Virtual Accounts ───────────────────────────── */}
          <Grid item xs={12}>
            <Card>
              <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
                <Typography variant="h6" sx={{ mb: 0.5 }}>KYC &amp; Virtual Accounts</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                  Some providers need the user&apos;s BVN or NIN before they will create an account (PalmPay does).
                  Enter it below, then generate — it is saved first and every account is created in one click.
                </Typography>

                <Stack spacing={3}>
                  {/* KYC */}
                  <Box>
                    <Stack
                      direction={{ xs: 'column', sm: 'row' }}
                      alignItems={{ xs: 'flex-start', sm: 'center' }}
                      spacing={1}
                      sx={{ mb: 1.5 }}
                    >
                      <Typography variant="subtitle2" fontWeight="bold" sx={{ minWidth: 110 }}>
                        KYC on file
                      </Typography>
                      <Chip
                        size="small"
                        variant="outlined"
                        color={kycInfo?.has_bvn ? 'success' : 'default'}
                        label={kycInfo?.has_bvn ? `BVN ••••${kycInfo.bvn_last4}` : 'No BVN'}
                      />
                      <Chip
                        size="small"
                        variant="outlined"
                        color={kycInfo?.has_nin ? 'success' : 'default'}
                        label={kycInfo?.has_nin ? `NIN ••••${kycInfo.nin_last4}` : 'No NIN'}
                      />
                    </Stack>
                    <Grid container spacing={1.5}>
                      <Grid item xs={12} sm={6}>
                        <TextField
                          fullWidth
                          size="small"
                          label="BVN"
                          value={bvnInput}
                          onChange={handleKycInput(setBvnInput)}
                          error={bvnInput !== '' && bvnInput.length !== 11}
                          helperText={
                            bvnInput !== '' && bvnInput.length !== 11
                              ? 'BVN must be 11 digits'
                              : kycInfo?.has_bvn
                              ? 'Leave blank to keep the BVN on file'
                              : '11 digits'
                          }
                          inputProps={{ inputMode: 'numeric', maxLength: 11, autoComplete: 'off' }}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <TextField
                          fullWidth
                          size="small"
                          label="NIN"
                          value={ninInput}
                          onChange={handleKycInput(setNinInput)}
                          error={ninInput !== '' && ninInput.length !== 11}
                          helperText={
                            ninInput !== '' && ninInput.length !== 11
                              ? 'NIN must be 11 digits'
                              : kycInfo?.has_nin
                              ? 'Leave blank to keep the NIN on file'
                              : '11 digits'
                          }
                          inputProps={{ inputMode: 'numeric', maxLength: 11, autoComplete: 'off' }}
                        />
                      </Grid>
                    </Grid>
                  </Box>

                  <Divider />

                  {/* Payvessel */}
                  <Box>
                    <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1.5 }}>
                      <Typography variant="subtitle2" fontWeight="bold" sx={{ minWidth: 110 }}>
                        Payvessel
                      </Typography>
                      <Chip
                        label={formData.payvessel_9psb || formData.payvessel_palmpay ? 'Set' : 'Not Set'}
                        size="small"
                        color={formData.payvessel_9psb || formData.payvessel_palmpay ? 'success' : 'default'}
                        variant="outlined"
                      />
                    </Stack>
                    <Grid container spacing={1.5}>
                      <Grid item xs={12} sm={6}>
                        <TextField
                          fullWidth
                          label="9PSB Account"
                          size="small"
                          value={formData.payvessel_9psb}
                          onChange={handleInputChange('payvessel_9psb')}
                          placeholder="Enter 9PSB account number"
                        />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <TextField
                          fullWidth
                          label="PalmPay Account"
                          size="small"
                          value={formData.payvessel_palmpay}
                          onChange={handleInputChange('payvessel_palmpay')}
                          placeholder="Enter PalmPay account number"
                        />
                      </Grid>
                    </Grid>
                  </Box>

                  {/* VirjuPay */}
                  <Box>
                    <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1.5 }}>
                      <Typography variant="subtitle2" fontWeight="bold" sx={{ minWidth: 110 }}>
                        VirjuPay
                      </Typography>
                      <Chip
                        label={formData.virjupay_dotmfb ? 'Set' : 'Not Set'}
                        size="small"
                        color={formData.virjupay_dotmfb ? 'success' : 'default'}
                        variant="outlined"
                      />
                    </Stack>
                    <Grid container spacing={1.5}>
                      <Grid item xs={12} sm={6}>
                        <TextField
                          fullWidth
                          label="DOT MFB Account"
                          size="small"
                          value={formData.virjupay_dotmfb}
                          onChange={handleInputChange('virjupay_dotmfb')}
                          placeholder="Enter DOT MFB account number"
                        />
                      </Grid>
                    </Grid>
                  </Box>

                  {/* One-click actions */}
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} justifyContent="flex-end">
                    <Button
                      variant="outlined"
                      disabled={savingKyc || creatingAccounts || (!bvnInput && !ninInput) || !kycInputsValid}
                      onClick={handleSaveKyc}
                      startIcon={
                        savingKyc ? (
                          <CircularProgress size={14} color="inherit" />
                        ) : (
                          <Iconify icon="mdi:card-account-details-outline" width={18} />
                        )
                      }
                    >
                      {savingKyc ? 'Saving…' : 'Save KYC only'}
                    </Button>
                    <Button
                      variant="contained"
                      disabled={creatingAccounts || savingKyc || !kycInputsValid}
                      onClick={handleCreateVirtualAccounts}
                      startIcon={
                        creatingAccounts ? (
                          <CircularProgress size={14} color="inherit" />
                        ) : (
                          <Iconify icon="mdi:bank-plus" width={18} />
                        )
                      }
                    >
                      {creatingAccounts ? 'Creating…' : 'Generate Payvessel + VirjuPay'}
                    </Button>
                  </Stack>

                  {/* What happened, per provider */}
                  {accountResults?.results && (
                    <Stack spacing={1}>
                      {(
                        [
                          ['Payvessel', accountResults.results.payvessel],
                          ['VirjuPay', accountResults.results.virjupay],
                        ] as [string, AccountResult][]
                      ).map(([label, result]) => {
                        const style = accountStateStyle(result.state);
                        return (
                          <Alert
                            key={label}
                            severity={style.color === 'default' ? 'info' : style.color}
                            icon={false}
                          >
                            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                              <Typography variant="subtitle2">{label}</Typography>
                              <Chip size="small" color={style.color} label={style.label} />
                              <Typography variant="body2">{result.message}</Typography>
                            </Stack>
                          </Alert>
                        );
                      })}
                    </Stack>
                  )}

                  <Alert severity="info">
                    Payvessel creates 9PSB + PalmPay (PalmPay needs BVN or NIN). VirjuPay creates a DOT MFB account.
                    Providers switched off in Other Lock, or without keys in Payment Keys, are skipped and reported above.
                  </Alert>
                </Stack>
              </CardContent>
            </Card>
          </Grid>

        </Grid>
      </Container>
    </>
  );
}
