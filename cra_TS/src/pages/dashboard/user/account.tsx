import { useState, useEffect } from 'react';
// react
import { Helmet } from 'react-helmet-async';
import { useSearchParams } from 'react-router-dom';
// @mui
import { Container, Tab, Tabs, Box, useTheme } from '@mui/material';
// routes
import { PATH_DASHBOARD } from '../../../routes/paths';
// _mock_

// hooks
import { useSettings } from '../../../hooks/useSettings';
// layouts
import DashboardLayout from '../../../layouts/dashboard';
// components
import CustomBreadcrumbs from '../../../components/custom-breadcrumbs';
import { useSettingsContext } from '../../../components/settings';
// sections
import {
  AccountGeneral,
  
  AccountChangePassword,
} from '../../../sections/@dashboard/user/account';
import AccountStockVending from '../../../sections/@dashboard/user/account/AccountStockVending';
import AccountBankDetails from '../../../sections/@dashboard/user/account/AccountBankDetails';
import AccountChangePin from '../../../sections/@dashboard/user/account/AccountChangePin';
// assets - SVG icons
import userIcon from '../../../assets/data/person.svg';
import walletIcon from '../../../assets/data/accountdetail.svg';
import vendIcon from '../../../assets/data/alarm.svg';
import keyIcon from '../../../assets/data/key.svg';
import lockIcon from '../../../assets/data/key.svg';

// ----------------------------------------------------------------------

// Layout will be handled by routing

// ----------------------------------------------------------------------

export default function UserAccountPage() {
  const { themeStretch } = useSettingsContext();
  const { general } = useSettings();
  const theme = useTheme();
  const [searchParams] = useSearchParams();

  const [currentTab, setCurrentTab] = useState('general');

  // Handle tab parameter from URL
  useEffect(() => {
    const tabFromUrl = searchParams.get('tab');
    if (tabFromUrl) {
      setCurrentTab(tabFromUrl);
    }
  }, [searchParams]);

  // Icon wrapper - uses mask to match text color exactly
  const IconWrapper = ({ src, alt }: { src: string; alt: string }) => (
    <Box
      sx={{
        width: 24,
        height: 24,
        WebkitMaskImage: `url(${src})`,
        WebkitMaskRepeat: 'no-repeat',
        WebkitMaskPosition: 'center',
        WebkitMaskSize: 'contain',
        maskImage: `url(${src})`,
        maskRepeat: 'no-repeat',
        maskPosition: 'center',
        maskSize: 'contain',
        backgroundColor: 'text.secondary',
        // Inherit color from parent Tab
        '&': {
          color: 'inherit',
        },
      }}
    />
  );

  const TABS = [
    {
      value: 'general',
      label: 'General',
      icon: <IconWrapper src={userIcon} alt="General" />,
      component: <AccountGeneral />,
    },
    {
      value: 'bank_details',
      label: 'Bank Account',
      icon: <IconWrapper src={walletIcon} alt="Bank Account" />,
      component: <AccountBankDetails />,
    },
    {
      value: 'stock_vending',
      label: 'Gifting Vending',
      icon: <IconWrapper src={vendIcon} alt="Gifting Vending" />,
      component: <AccountStockVending />,
    },
    {
      value: 'change_password',
      label: 'Change Password',
      icon: <IconWrapper src={keyIcon} alt="Change Password" />,
      component: <AccountChangePassword />,
    },
    {
      value: 'change_pin',
      label: 'Change Transaction Pin',
      icon: <IconWrapper src={lockIcon} alt="Change Pin" />,
      component: <AccountChangePin />,
    },
  ];

  return (
    <>
      <Helmet>
         <title>
          {general?.app_name ? `${general.app_name} - Account Settings` : 'Account Settings'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs
          heading="Account"
          links={[
            { name: 'Dashboard', href: PATH_DASHBOARD.root },
           
            { name: 'Account Settings' },
          ]}
        />

        <Tabs 
          value={currentTab} 
          onChange={(_, newValue) => setCurrentTab(newValue)}
          sx={{
            '& .MuiTab-root': {
              '& .MuiBox-root': {
                // Icons will use backgroundColor from IconWrapper
                backgroundColor: 'text.secondary',
              },
              '&.Mui-selected .MuiBox-root': {
                backgroundColor: 'primary.main',
              },
            },
          }}
        >
          {TABS.map((tab) => (
            <Tab key={tab.value} label={tab.label} icon={tab.icon} value={tab.value} />
          ))}
        </Tabs>

        {TABS.map(
          (tab) =>
            tab.value === currentTab && (
              <Box key={tab.value} sx={{ mt: 5 }}>
                {tab.component}
              </Box>
            )
        )}
      </Container>
    </>
  );
}
