import { useState, useRef, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';

// @mui
import {
  Container,
  Typography,
  Card,
  Box,
  Stack,
  TextField,
  Button,
  Tabs,
  Tab,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Alert,
  CircularProgress,
  Autocomplete,
} from '@mui/material';

// layouts
// components
import { useSettingsContext } from '../../../../../components/settings';
import CustomBreadcrumbs from '../../../../../components/custom-breadcrumbs';
import { useSnackbar } from '../../../../../components/snackbar';
import Iconify from '../../../../../components/iconify';

// routes
import { PATH_ADMIN } from '../../../../../routes/paths';

// hooks
import { useSettings } from '../../../../../hooks/useSettings';

// services
import { bulkSmsNotificationService, BulkSmsNotificationData } from '../../../../../services/admin/bulk-sms-notification';
import { walletManagementService, UserSearchResult } from '../../../../../services/admin/wallet-management';

// ----------------------------------------------------------------------

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`user-type-tabpanel-${index}`}
      aria-labelledby={`user-type-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

function a11yProps(index: number) {
  return {
    id: `user-type-tab-${index}`,
    'aria-controls': `user-type-tabpanel-${index}`,
  };
}

export default function BulkSmsNotificationPage() {
  const { general } = useSettings();
  const { themeStretch } = useSettingsContext();
  const { enqueueSnackbar } = useSnackbar();

  // State
  const [loading, setLoading] = useState(false);
  const [userTypeTab, setUserTypeTab] = useState(0);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [customUsernames, setCustomUsernames] = useState('');
  
  // User search state
  const [searchResults, setSearchResults] = useState<UserSearchResult[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchInput, setSearchInput] = useState('');

  // User search function
  const handleUserSearch = async (searchTerm: string) => {
    if (searchTerm.length < 3) {
      setSearchResults([]);
      return;
    }

    try {
      setSearchLoading(true);
      const userToken = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;

      if (!userToken) {
        return;
      }

      const results = await walletManagementService.searchUsers(userToken, searchTerm);
      setSearchResults(results);
    } catch (error) {
      console.error('Search error:', error);
      setSearchResults([]);
    } finally {
      setSearchLoading(false);
    }
  };

  // Debounce search function
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (searchInput.length >= 3) {
        handleUserSearch(searchInput);
      } else {
        setSearchResults([]);
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchInput]);

  // User type options
  const userTypes = [
    { label: 'ALL USERS', value: 'all_users' },
    { label: 'SMART USER', value: 'SMART' },
    { label: 'AWUF USERS', value: 'AWUF' },
    { label: 'API USERS', value: 'API' },
    { label: 'SPECIAL USERS', value: 'SPECIAL' },
    { label: 'AGENT USERS', value: 'AGENT' },
    { label: 'CUSTOM', value: 'custom' },
  ];

  // Handle tab change
  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setUserTypeTab(newValue);
    setSelectedUsers([]);
    setCustomUsernames('');
    setSearchInput('');
    setSearchResults([]);
  };

  // Handle user selection
  const handleUserSelection = (userType: string) => {
    if (selectedUsers.includes(userType)) {
      setSelectedUsers(selectedUsers.filter(user => user !== userType));
    } else {
      setSelectedUsers([...selectedUsers, userType]);
    }
  };

  // Handle form submission
  const handleSubmit = async () => {
    if (!title.trim()) {
      enqueueSnackbar('Please enter a title', { variant: 'error' });
      return;
    }

    if (!message.trim()) {
      enqueueSnackbar('Please enter a message', { variant: 'error' });
      return;
    }

    if (userTypeTab === 6 && !customUsernames.trim()) { // CUSTOM tab
      enqueueSnackbar('Please enter usernames for custom notification', { variant: 'error' });
      return;
    }

    // Validate custom usernames format
    if (userTypeTab === 6 && customUsernames.trim()) {
      const usernames = customUsernames.split(',').map(username => username.trim()).filter(username => username);
      if (usernames.length === 0) {
        enqueueSnackbar('Please enter valid usernames', { variant: 'error' });
        return;
      }
    }

    setLoading(true);

    try {
      const userToken = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
      
      if (!userToken) {
        throw new Error('No access token found');
      }

      const notificationData: BulkSmsNotificationData = {
        title: title.trim(),
        message: message.trim(),
        user_type: userTypes[userTypeTab].value,
        selected_users: selectedUsers,
        custom_usernames: userTypeTab === 6 ? customUsernames.split(',').map(username => username.trim()).filter(username => username) : [],
      };

      await bulkSmsNotificationService.sendBulkSmsNotification(userToken, notificationData);

      enqueueSnackbar('Bulk SMS notification sent successfully!', { variant: 'success' });
      
      // Reset form
      setTitle('');
      setMessage('');
      setSelectedUsers([]);
      setCustomUsernames('');
      setSearchInput('');
      setSearchResults([]);

    } catch (error: any) {
      console.error('Error sending bulk SMS notification:', error);
      enqueueSnackbar(error.message || 'Failed to send bulk SMS notification', { variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Bulk SMS Notification | {general?.app_name || 'Admin Panel'}</title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'xl'}>
        <CustomBreadcrumbs
          heading="Bulk SMS Notification"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'Bulk SMS Notification' },
          ]}
          sx={{
            mb: { xs: 3, md: 5 },
          }}
        />

        <Card>
          {/* User Type Tabs */}
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tabs 
              value={userTypeTab} 
              onChange={handleTabChange} 
              aria-label="user type tabs"
              variant="scrollable"
              scrollButtons="auto"
            >
              {userTypes.map((userType, index) => (
                <Tab 
                  key={userType.value}
                  label={userType.label} 
                  {...a11yProps(index)}
                  sx={{ 
                    minWidth: 'auto',
                    px: 2,
                    py: 1.5,
                  }}
                />
              ))}
            </Tabs>
          </Box>

          {/* Tab Panels */}
          {userTypes.map((userType, index) => (
            <TabPanel key={userType.value} value={userTypeTab} index={index}>
              {index === 6 ? (
                // Custom tab - show username autocomplete
                <Box sx={{ mb: 3 }}>
                  <Autocomplete
                    freeSolo
                    multiple
                    options={searchResults}
                    loading={searchLoading}
                    getOptionLabel={(option) => {
                      if (typeof option === 'string') return option;
                      return option.username;
                    }}
                    isOptionEqualToValue={(option, value) => {
                      if (typeof value === 'string') {
                        return option.username === value;
                      }
                      return option.username === value.username;
                    }}
                    renderOption={(props, option) => (
                      <Box component="li" {...props} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', py: 1 }}>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {option.username}
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                          {option.name} • {option.email} • ₦{option.bal?.toLocaleString()}
                        </Typography>
                      </Box>
                    )}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        fullWidth
                        label="Usernames"
                        placeholder="Type at least 3 characters to search users..."
                        size="medium"
                        helperText="Search and select users by username, or type usernames separated by commas"
                      />
                    )}
                    value={customUsernames.split(',').map(username => username.trim()).filter(username => username)}
                    inputValue={searchInput}
                    onInputChange={(event, newInputValue) => {
                      setSearchInput(newInputValue);
                    }}
                    onChange={(event, newValue) => {
                      if (Array.isArray(newValue)) {
                        // Extract usernames from the selected values
                        const usernames = newValue.map(item => {
                          if (typeof item === 'string') return item;
                          return item.username;
                        });
                        setCustomUsernames(usernames.join(', '));
                        // Clear search input and results after selection
                        setSearchInput('');
                        setSearchResults([]);
                      }
                    }}
                    noOptionsText={
                      searchInput.length < 3
                        ? "Type at least 3 characters to search"
                        : "No users found"
                    }
                  />
                </Box>
              ) : (
                // Other tabs - show nothing
                null
              )}
            </TabPanel>
          ))}

          {/* Notification Form */}
          <Box sx={{ p: 3 }}>
            <Stack spacing={3}>
              {/* Title Input */}
              <TextField
                fullWidth
                label="Title"
                placeholder="Enter SMS title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />

              {/* Message Input */}
              <TextField
                fullWidth
                label="Message"
                placeholder="Write your SMS message..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                multiline
                rows={4}
                required
                helperText="Keep your message concise for SMS delivery"
              />

              {/* Proceed Button */}
              <Button
                variant="contained"
                size="large"
                onClick={handleSubmit}
                disabled={loading || !title.trim() || !message.trim()}
                startIcon={loading ? <CircularProgress size={20} /> : <Iconify icon="eva:message-circle-fill" />}
                sx={{
                  py: 1.5,
                  px: 4,
                  fontSize: '1.1rem',
                  fontWeight: 'bold',
                }}
              >
                {loading ? 'Sending...' : 'Send SMS'}
              </Button>
            </Stack>
          </Box>
        </Card>
      </Container>
    </>
  );
}
