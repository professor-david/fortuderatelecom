import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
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
  Avatar,
  IconButton,
  styled,
} from '@mui/material';
// hooks
import { useSettings } from '../../../../../../hooks/useSettings';
// layouts
// components
import { useSettingsContext } from '../../../../../../components/settings';
import CustomBreadcrumbs from '../../../../../../components/custom-breadcrumbs';
import { useSnackbar } from '../../../../../../components/snackbar';
// routes
import { PATH_ADMIN } from '../../../../../../routes/paths';
// services
import { userManagementService, CreateUserData } from '../../../../../../services/admin/user-management';
import { isOn, matchesStatus, toFlagString } from '../../../../../../constants/statusFlags';
// components
import Iconify from '../../../../../../components/iconify';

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

export default function CreateUserPage() {
  const { general } = useSettings();
  const { themeStretch } = useSettingsContext();
  const { enqueueSnackbar } = useSnackbar();
  const navigate = useNavigate();
  
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState<CreateUserData>({
    name: '',
    username: '',
    email: '',
    phone: '',
    password: '',
    pin: '',
    type: 'SMART',
    ref: '',
    kyc: "0",
    status: "1",
    address: '',
    about: '',
    webhook: '',
    email_verified: 0,
  });
  const [errors, setErrors] = useState<string[]>([]);
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');

  const handleInputChange = (field: keyof CreateUserData) => (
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

  const handleSelectChange = (field: keyof CreateUserData) => (
    event: any
  ) => {
    const value = event.target.value;
    setFormData(prev => ({
      ...prev,
      // Normalize status to string so radios + select stay in sync
      [field]: field === 'status' ? toFlagString(value) : value,
    }));
  };

  const handleSwitchChange = (field: keyof CreateUserData) => (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    // Keep status/kyc as string flags ("1"/"0") to match CreateUserData + backend expectations
    const checkedValue = field === 'kyc' || field === 'status'
      ? (event.target.checked ? '1' : '0')
      : (event.target.checked ? 1 : 0);

    setFormData(prev => ({
      ...prev,
      [field]: checkedValue as any,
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

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    
    try {
      setSubmitting(true);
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
      if (!formData.password.trim()) {
        setErrors(['Password is required']);
        return;
      }
      if (!formData.pin.trim()) {
        setErrors(['PIN is required']);
        return;
      }
      if (formData.pin.length !== 4) {
        setErrors(['PIN must be exactly 4 digits']);
        return;
      }

      // Call API to create user
      await userManagementService.createUser(userToken, formData);
      
      // Show success notification
      enqueueSnackbar('User created successfully!', { 
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });

      // Redirect to users list
      navigate('/secure/protected/mavis_lab/admin/users');

    } catch (error: any) {
      // Show error notification
      enqueueSnackbar(error.message || 'Failed to create user', { 
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
      setErrors([error.message || 'Failed to create user']);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - Create User` : 'Create User'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs
          heading="Create User"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'Users', href: PATH_ADMIN.users },
            { name: 'Create' },
          ]}
        />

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

        <Grid container spacing={3}>
          {/* Left Column - Profile Image and Status */}
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent sx={{ p: 3 }}>
                {/* Profile Image Upload */}
                <Box sx={{ textAlign: 'center', mb: 3 }}>
                  {imagePreview ? (
                    <Box sx={{ position: 'relative', display: 'inline-block' }}>
                      <Avatar
                        src={imagePreview}
                        sx={{ width: 120, height: 120, mx: 'auto' }}
                      />
                      <IconButton
                        onClick={removeImage}
                        sx={{
                          position: 'absolute',
                          top: -8,
                          right: -8,
                          bgcolor: 'error.main',
                          color: 'white',
                          '&:hover': { bgcolor: 'error.dark' },
                          width: 32,
                          height: 32,
                        }}
                      >
                        <Iconify icon="material-symbols:close" width={16} />
                      </IconButton>
                    </Box>
                  ) : (
                    <UploadBox
                      component="label"
                      sx={{ mx: 'auto' }}
                    >
                      <Iconify icon="material-symbols:camera-alt" width={32} color="text.secondary" />
                      <Typography variant="caption" color="text.secondary" sx={{ mt: 1 }}>
                        Upload photo
                      </Typography>
                    </UploadBox>
                  )}
                  <input
                    id="profile-image-upload"
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    style={{ display: 'none' }}
                  />
                  <Typography variant="caption" display="block" color="text.secondary" sx={{ mt: 1 }}>
                    Allowed *.jpeg, *.jpg, *.png, *.gif
                  </Typography>
                  <Typography variant="caption" display="block" color="text.secondary">
                    max size of 3.1 MB
                  </Typography>
                </Box>

                {/* Status Section */}
                <Typography variant="subtitle2" sx={{ mb: 2, color: 'text.primary' }}>
                  status
                </Typography>

                <Stack spacing={1} sx={{ mb: 3 }}>
                  <FormControlLabel
                    control={
                      <input
                        type="radio"
                        name="status"
                        checked={matchesStatus(formData.status, '1')}
                        onChange={() => setFormData(prev => ({ ...prev, status: "1" }))}
                      />
                    }
                    label="Active"
                  />
                  <FormControlLabel
                    control={
                      <input
                        type="radio"
                        name="status"
                        checked={matchesStatus(formData.status, '3')}
                        onChange={() => setFormData(prev => ({ ...prev, status: "3" }))}
                      />
                    }
                    label="Deactivate"
                  />
                  <FormControlLabel
                    control={
                      <input
                        type="radio"
                        name="status"
                        checked={matchesStatus(formData.status, '2')}
                        onChange={() => setFormData(prev => ({ ...prev, status: "2" }))}
                      />
                    }
                    label="Banned"
                  />
                  <FormControlLabel
                    control={
                      <input
                        type="radio"
                        name="status"
                        checked={matchesStatus(formData.status, '0')}
                        onChange={() => setFormData(prev => ({ ...prev, status: "0" }))}
                      />
                    }
                    label="Unverified"
                  />
                </Stack>

                {/* Email Verified Toggle */}
                <Typography variant="subtitle2" sx={{ mb: 1, color: 'text.primary' }}>
                  Email Verified
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1, fontSize: '0.875rem' }}>
                  Disabling this will automatically send the user a verification email
                </Typography>
                <FormControlLabel
                  control={
                    <Switch
                      checked={formData.email_verified === 1}
                      onChange={(e) => setFormData(prev => ({
                        ...prev,
                        email_verified: e.target.checked ? 1 : 0
                      }))}
                    />
                  }
                  label=""
                />

                {/* KYC Verification Toggle */}
                <Typography variant="subtitle2" sx={{ mb: 1, mt: 2, color: 'text.primary' }}>
                  KYC verification
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1, fontSize: '0.875rem' }}>
                  Disabling this means this user account has not been verified
                </Typography>
                <FormControlLabel
                  control={
                    <Switch
                      checked={isOn(formData.kyc)}
                      onChange={(e) => setFormData(prev => ({
                        ...prev,
                        kyc: e.target.checked ? "1" : "0"
                      }))}
                    />
                  }
                  label=""
                />
              </CardContent>
            </Card>
          </Grid>

          {/* Right Column - User Information */}
          <Grid item xs={12} md={8}>
            <Card>
              <CardContent sx={{ p: 4 }}>
                <Box component="form" onSubmit={handleSubmit}>
                  <Grid container spacing={3}>

                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Full Name"
                    value={formData.name}
                    onChange={handleInputChange('name')}
                    placeholder="Enter full name"
                    required
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                      },
                    }}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Username"
                    value={formData.username}
                    onChange={handleInputChange('username')}
                    placeholder="Enter username"
                    required
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                      },
                    }}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Email"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange('email')}
                    placeholder="Enter email address"
                    required
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                      },
                    }}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Phone"
                    value={formData.phone}
                    onChange={handleInputChange('phone')}
                    placeholder="Enter phone number"
                    required
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                      },
                    }}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Password"
                    type="password"
                    value={formData.password}
                    onChange={handleInputChange('password')}
                    placeholder="Enter password"
                    required
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                      },
                    }}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Transaction PIN"
                    value={formData.pin}
                    onChange={handleInputChange('pin')}
                    placeholder="4-digit PIN"
                    inputProps={{ maxLength: 4 }}
                    required
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                      },
                    }}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel>User Role</InputLabel>
                    <Select
                      value={formData.type}
                      label="User Role"
                      onChange={handleSelectChange('type')}
                    >
                      <MenuItem value="CUSTOMER">Customer</MenuItem>
                      <MenuItem value="SMART">Smart User</MenuItem>
                      <MenuItem value="AWUF">AWUF User</MenuItem>
                      <MenuItem value="AGENT">Agent</MenuItem>
                      <MenuItem value="ADMIN">Admin</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Address"
                    value={formData.address}
                    onChange={handleInputChange('address')}
                    placeholder="Enter address"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                      },
                    }}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    multiline
                    rows={4}
                    label="About User"
                    value={formData.about}
                    onChange={handleInputChange('about')}
                    placeholder="Enter information about the user"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                      },
                    }}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Webhook"
                    value={formData.webhook}
                    onChange={handleInputChange('webhook')}
                    placeholder="Enter webhook URL"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                      },
                    }}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Referral Code (Optional)"
                    value={formData.ref}
                    onChange={handleInputChange('ref')}
                    placeholder="Enter referral code"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                      },
                    }}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel>Account Status</InputLabel>
                    <Select
                      value={toFlagString(formData.status) || '1'}
                      label="Account Status"
                      onChange={handleSelectChange('status')}
                    >
                      <MenuItem value="0">Unverified</MenuItem>
                      <MenuItem value="1">Active</MenuItem>
                      <MenuItem value="2">Banned</MenuItem>
                      <MenuItem value="3">Deactivated</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} md={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={isOn(formData.kyc)}
                        onChange={handleSwitchChange('kyc')}
                      />
                    }
                    label="KYC Verified"
                  />
                </Grid>

                <Grid item xs={12}>
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="center">
                    <Button
                      type="submit"
                      variant="contained"
                      size="large"
                      disabled={submitting}
                      sx={{
                        py: 1.5,
                        px: 6,
                        fontSize: '1rem',
                        fontWeight: 600,
                        borderRadius: 2,
                        bgcolor: '#8B5CF6',
                        '&:hover': { bgcolor: '#7C3AED' },
                        minWidth: 250,
                      }}
                    >
                      {submitting ? 'Creating...' : 'Create User Then Return User List'}
                    </Button>
                    <Button
                      variant="contained"
                      size="large"
                      onClick={() => {
                        // Reset form after creation
                        setFormData({
                          name: '',
                          username: '',
                          email: '',
                          phone: '',
                          password: '',
                          pin: '',
                          type: 'SMART',
                          ref: '',
                          kyc: "0",
                          status: "1",
                          address: '',
                          about: '',
                          webhook: '',
                          email_verified: 0,
                        });
                        setProfileImage(null);
                        setImagePreview('');
                      }}
                      disabled={submitting}
                      sx={{
                        py: 1.5,
                        px: 6,
                        fontSize: '1rem',
                        fontWeight: 600,
                        borderRadius: 2,
                        bgcolor: '#F59E0B',
                        '&:hover': { bgcolor: '#D97706' },
                        minWidth: 200,
                      }}
                    >
                      Create Then Reset
                    </Button>
                  </Stack>
                </Grid>
              </Grid>
            </Box>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  </Container>
</>
);
}
