import { useState, useRef } from 'react';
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
import { gmailNotificationService, GmailNotificationData } from '../../../../../services/admin/gmail-notification';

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

export default function GmailNotificationPage() {
  const { general } = useSettings();
  const { themeStretch } = useSettingsContext();
  const { enqueueSnackbar } = useSnackbar();

  // State
  const [loading, setLoading] = useState(false);
  const [userTypeTab, setUserTypeTab] = useState(0);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [customEmails, setCustomEmails] = useState('');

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
    setCustomEmails('');
  };

  // Handle user selection
  const handleUserSelection = (userType: string) => {
    if (selectedUsers.includes(userType)) {
      setSelectedUsers(selectedUsers.filter(user => user !== userType));
    } else {
      setSelectedUsers([...selectedUsers, userType]);
    }
  };

  // Handle custom emails change
  const handleCustomEmailsChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setCustomEmails(event.target.value);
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

    if (userTypeTab === 6 && !customEmails.trim()) { // CUSTOM tab
      enqueueSnackbar('Please enter email addresses for custom notification', { variant: 'error' });
      return;
    }

    // Validate custom emails format
    if (userTypeTab === 6 && customEmails.trim()) {
      const emails = customEmails.split(',').map(email => email.trim()).filter(email => email);
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const invalidEmails = emails.filter(email => !emailRegex.test(email));
      
      if (invalidEmails.length > 0) {
        enqueueSnackbar(`Invalid email format: ${invalidEmails.join(', ')}`, { variant: 'error' });
        return;
      }
    }

    setLoading(true);

    try {
      const userToken = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
      
      if (!userToken) {
        throw new Error('No access token found');
      }

      const notificationData: GmailNotificationData = {
        title: title.trim(),
        message: message.trim(),
        user_type: userTypes[userTypeTab].value,
        selected_users: selectedUsers,
        custom_emails: userTypeTab === 6 ? customEmails.split(',').map(email => email.trim()).filter(email => email) : [],
      };

      await gmailNotificationService.sendGmailNotification(userToken, notificationData);

      enqueueSnackbar('Gmail notification sent successfully!', { variant: 'success' });
      
      // Reset form
      setTitle('');
      setMessage('');
      setSelectedUsers([]);
      setCustomEmails('');

    } catch (error: any) {
      console.error('Error sending Gmail notification:', error);
      enqueueSnackbar(error.message || 'Failed to send Gmail notification', { variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Gmail Notification | {general?.app_name || 'Admin Panel'}</title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'xl'}>
        <CustomBreadcrumbs
          heading="Gmail Notification"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'Gmail Notification' },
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
                  // Custom tab - show email input
                  <Box sx={{ mb: 3 }}>
                    <TextField
                      fullWidth
                      label="Email Addresses"
                      placeholder="Enter email addresses separated by commas"
                      value={customEmails}
                      onChange={handleCustomEmailsChange}
                      multiline
                      rows={3}
                      helperText="Enter email addresses separated by commas (e.g., user1@example.com, user2@example.com)"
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
                placeholder="Enter notification title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />

              {/* Message Input */}
              <TextField
                fullWidth
                label="Message"
                placeholder="Write something awesome..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                multiline
                rows={8}
                required
              />

              {/* Proceed Button */}
              <Button
                variant="contained"
                size="large"
                onClick={handleSubmit}
                disabled={loading || !title.trim() || !message.trim()}
                startIcon={loading ? <CircularProgress size={20} /> : <Iconify icon="eva:email-fill" />}
                sx={{
                  py: 1.5,
                  px: 4,
                  fontSize: '1.1rem',
                  fontWeight: 'bold',
                }}
              >
                {loading ? 'Sending...' : 'Proceed'}
              </Button>
            </Stack>
          </Box>
        </Card>
      </Container>
    </>
  );
}
