// react
import { Helmet } from 'react-helmet-async';
// @mui
import { Container, Box } from '@mui/material';
// hooks
import { useSettings } from '../../hooks/useSettings';
// components
import CustomBreadcrumbs from '../../components/custom-breadcrumbs';
import { useSettingsContext } from '../../components/settings';
// sections
import AccountStockBalance from '../../sections/@dashboard/user/account/AccountStockBalance';
// routes
import { PATH_DASHBOARD } from '../../routes/paths';

// ----------------------------------------------------------------------

export default function StockPage() {
  const { themeStretch } = useSettingsContext();
  const { general } = useSettings();

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - Stock Balance` : 'Stock Balance'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'} sx={{ px: { xs: 2, md: 3 } }}>
        <Box sx={{ py: 3 }}>
          <CustomBreadcrumbs
            heading="Stock Balance"
            links={[
              { name: 'Dashboard', href: PATH_DASHBOARD.root },
              { name: 'Stock' },
            ]}
            sx={{ mb: 3 }}
          />

          <AccountStockBalance />
        </Box>
      </Container>
    </>
  );
}
