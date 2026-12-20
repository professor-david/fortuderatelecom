import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
// @mui
import {
  Container,
  Typography,
  Card,
  CardContent,
  Grid,
  Box,
  Stack,
  Alert,
  Chip,
  LinearProgress,
  useTheme,
  Skeleton,
} from '@mui/material';
import { useSnackbar } from 'notistack';
// hooks
import { useSettings } from '../../../../../hooks/useSettings';
// layouts
// components
import { useSettingsContext } from '../../../../../components/settings';
import CustomBreadcrumbs from '../../../../../components/custom-breadcrumbs';
import Iconify from '../../../../../components/iconify';
import Chart, { useChart } from '../../../../../components/chart';
// routes
import { PATH_ADMIN } from '../../../../../routes/paths';
// services
import { analyticsService, AnalyticsData } from '../../../../../services/admin/analytics';

// ----------------------------------------------------------------------

// UsersChart Component
const UsersChart = ({ analyticsData }: { analyticsData: AnalyticsData }) => {
  const theme = useTheme();

  // Use real user status data from analytics
  const activeUsers = analyticsData.active_user;
  const unverifiedUsers = analyticsData.unverified_user;
  const bannedUsers = analyticsData.banned_user;
  const deactivatedUsers = analyticsData.deactivate_user;
  
  // Calculate percentages
  const totalUsers = analyticsData.all_user;
  const activePercentage = totalUsers > 0 ? (activeUsers / totalUsers) * 100 : 0;
  const unverifiedPercentage = totalUsers > 0 ? (unverifiedUsers / totalUsers) * 100 : 0;
  const bannedPercentage = totalUsers > 0 ? (bannedUsers / totalUsers) * 100 : 0;
  const deactivatedPercentage = totalUsers > 0 ? (deactivatedUsers / totalUsers) * 100 : 0;
  
  const chartData = [activeUsers, unverifiedUsers, bannedUsers, deactivatedUsers];

  const chartOptions = useChart({
    labels: ['Active', 'Unverified', 'Banned', 'Deactivated'],
    colors: [
      '#2196F3', // Blue for Active
      '#F44336', // Red for Unverified
      '#FFC107', // Yellow for Banned
      '#E91E63', // Pink for Deactivated
    ],
    stroke: {
      show: false,
    },
    legend: {
      show: false, // Disable built-in legend
    },
    dataLabels: {
      enabled: true,
      formatter: function(val: any, opts: any) {
        return val.toFixed(1) + '%';
      },
      style: {
        fontSize: '16px',
        fontWeight: 'bold',
        colors: ['#ffffff'],
      },
      background: {
        enabled: false,
      },
      dropShadow: {
        enabled: false,
      },
    },
    plotOptions: {
      pie: {
        donut: {
          size: '0%',
          labels: {
            show: false,
          },
        },
        startAngle: 0,
        endAngle: 360,
        expandOnClick: false,
        offsetX: 0,
        offsetY: 0,
      },
    },
    tooltip: {
      enabled: false,
    },
    states: {
      hover: {
        filter: {
          type: 'none',
        },
      },
    },
  });

  return (
    <Card sx={{ 
      height: '100%', 
      background: '#ffffff',
      boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
      borderRadius: 2,
    }}>
      <CardContent sx={{ 
        height: '100%', 
        display: 'flex', 
        flexDirection: 'column',
        p: 1.5,
      }}>
        <Typography 
          variant="h6" 
          sx={{ 
            mb: 2, 
            color: '#333', 
            fontWeight: 600,
            fontSize: '14px',
          }}
        >
          Users Chat
        </Typography>
        
        <Box sx={{ 
          flex: 1, 
          display: 'flex', 
          flexDirection: 'column',
          alignItems: 'center', 
          justifyContent: 'center',
          position: 'relative',
        }}>
          
          <Chart 
            type="pie" 
            series={chartData} 
            options={chartOptions} 
            height={280} 
            width="100%"
          />
        </Box>
        
        {/* Separator line between chart and legend */}
        <Box sx={{
          width: '100%',
          height: '1px',
          backgroundColor: '#e0e0e0',
          my: 1,
        }} />
        
        {/* Custom legend */}
        <Box sx={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: 2,
          mt: 1,
        }}>
          {[
            { label: `Active (${activeUsers})`, color: '#2196F3' },
            { label: `Unverified (${unverifiedUsers})`, color: '#F44336' },
            { label: `Banned (${bannedUsers})`, color: '#FFC107' },
            { label: `Deactivated (${deactivatedUsers})`, color: '#E91E63' },
          ].map((item, index) => (
            <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Box sx={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                backgroundColor: item.color,
              }} />
              <Typography variant="caption" sx={{ fontSize: '12px', color: '#666' }}>
                {item.label}
              </Typography>
            </Box>
          ))}
        </Box>
      </CardContent>
    </Card>
  );
};

// ----------------------------------------------------------------------

// StatCard Component
const StatCard = ({ 
  title, 
  value, 
  color = 'primary',
  isCurrency = false,
  isNumber = false,
  subtitle = '',
  showActionButtons = false,
  onAllSuccess,
  onRefundAll
}: {
  title: string;
  value: number | string;
  color?: 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info';
  isCurrency?: boolean;
  isNumber?: boolean;
  subtitle?: string;
  showActionButtons?: boolean;
  onAllSuccess?: () => void;
  onRefundAll?: () => void;
}) => (
  <Card sx={{ 
    height: '100%',
    background: '#ffffff',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    borderRadius: 2,
  }}>
    <CardContent sx={{ p: 1.5 }}>
      <Stack spacing={2} sx={{ height: '100%' }}>
        <Box sx={{ flex: 1 }}>
          <Typography 
            variant="h4" 
            sx={{ 
              fontWeight: 'bold', 
              mb: 0.5,
              fontSize: '24px',
              color: '#333',
            }}
          >
            {isCurrency ? analyticsService.formatCurrency(Number(value)) : 
             isNumber ? analyticsService.formatNumber(Number(value)) : 
             value}
          </Typography>
          <Typography 
            variant="body2" 
            sx={{ 
              fontWeight: 500,
              color: '#666',
              fontSize: '12px',
            }}
          >
            {title}
          </Typography>
          {subtitle && (
            <Typography variant="caption" color="text.secondary">
              {subtitle}
            </Typography>
          )}
        </Box>
        
        {showActionButtons && (
          <Stack direction="row" spacing={1}>
            <Box
              sx={{
                flex: 1,
                bgcolor: '#7B42F6',
                color: 'white',
                py: 1,
                px: 2,
                borderRadius: 1,
                textAlign: 'center',
                cursor: 'pointer',
                fontWeight: 'bold',
                fontSize: '12px',
                '&:hover': {
                  bgcolor: '#6A35E5',
                },
              }}
              onClick={onAllSuccess}
            >
              All Success
            </Box>
            <Box
              sx={{
                flex: 1,
                bgcolor: '#F44336',
                color: 'white',
                py: 1,
                px: 2,
                borderRadius: 1,
                textAlign: 'center',
                cursor: 'pointer',
                fontWeight: 'bold',
                fontSize: '12px',
                '&:hover': {
                  bgcolor: '#D32F2F',
                },
              }}
              onClick={onRefundAll}
            >
              Refund All
            </Box>
          </Stack>
        )}
      </Stack>
    </CardContent>
  </Card>
);

// ----------------------------------------------------------------------

export default function AnalyticsPage() {
  const { general } = useSettings();
  const { themeStretch } = useSettingsContext();
  const theme = useTheme();
  const { enqueueSnackbar } = useSnackbar();
  
  const [loading, setLoading] = useState(true);
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [errors, setErrors] = useState<string[]>([]);

  // Load analytics data
  useEffect(() => {
    const loadAnalytics = async () => {
      try {
        setLoading(true);
        setErrors([]);

        const data = await analyticsService.getAnalytics();
        setAnalyticsData(data);

      } catch (error: any) {
        console.error('Failed to load analytics:', error);
        setErrors([error.message || 'Failed to load analytics']);
      } finally {
        setLoading(false);
      }
    };

    loadAnalytics();
  }, []);

  if (loading) {
    return (
      <>
        <Helmet>
          <title>
            {general?.app_name ? `${general.app_name} - Analytics` : 'Analytics'}
          </title>
        </Helmet>

        <Container maxWidth={themeStretch ? false : 'lg'}>
          <CustomBreadcrumbs
            heading="Analytics Dashboard"
            links={[
              { name: 'Dashboard', href: PATH_ADMIN.root },
              { name: 'Analytics' },
            ]}
          />

          <Grid container spacing={3}>
            {[...Array(15)].map((_, index) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={index}>
                <Card sx={{ height: '100%' }}>
                  <CardContent>
                    <Stack spacing={2}>
                      <Skeleton variant="text" width="60%" height={32} />
                      <Skeleton variant="text" width="40%" height={24} />
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </>
    );
  }

  if (!analyticsData) {
    return (
      <Container maxWidth={themeStretch ? false : 'lg'}>
        <Alert severity="error">No analytics data available</Alert>
      </Container>
    );
  }

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - Analytics` : 'Analytics'}
        </title>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs
          heading="Analytics Dashboard"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'Analytics' },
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

        <Grid container spacing={2}>
          {/* Row 1 */}
          {/* Total Users Wallet Balance */}
          <Grid item xs={12} sm={6} md={4}>
            <StatCard
              title="Total Users Wallet Balance"
              value={analyticsData.wallet_balance}
              color="success"
              isCurrency={true}
            />
          </Grid>

          {/* Total User's Earning Balance */}
          <Grid item xs={12} sm={6} md={4}>
            <StatCard
              title="Total User's Earning Balance"
              value={analyticsData.ref_balance}
              color="info"
              isCurrency={true}
            />
          </Grid>

          {/* Total User */}
          <Grid item xs={12} sm={6} md={4}>
            <StatCard
              title="Total User"
              value={analyticsData.all_user}
              color="primary"
              isNumber={true}
            />
          </Grid>

          {/* Row 2 */}
          {/* Total Smart User */}
          <Grid item xs={12} sm={6} md={4}>
            <StatCard
              title="Total Smart User"
              value={analyticsData.smart_total}
              color="primary"
              isNumber={true}
            />
          </Grid>

          {/* Total Awuf User */}
          <Grid item xs={12} sm={6} md={4}>
            <StatCard
              title="Total Awuf User"
              value={analyticsData.awuf_total}
              color="secondary"
              isNumber={true}
            />
          </Grid>

          {/* Total AGENT User */}
          <Grid item xs={12} sm={6} md={4}>
            <StatCard
              title="Total AGENT User"
              value={analyticsData.agent_total}
              color="info"
              isNumber={true}
            />
          </Grid>

          {/* Row 3 */}
          {/* Total API User */}
          <Grid item xs={12} sm={6} md={4}>
            <StatCard
              title="Total API User"
              value={analyticsData.api_total}
              color="warning"
              isNumber={true}
            />
          </Grid>

          {/* Total Special User */}
          <Grid item xs={12} sm={6} md={4}>
            <StatCard
              title="Total Special User"
              value={analyticsData.special_total}
              color="secondary"
              isNumber={true}
            />
          </Grid>

          {/* Total CUSTOMER CARE */}
          <Grid item xs={12} sm={6} md={4}>
            <StatCard
              title="Total CUSTOMER CARE"
              value={analyticsData.customer_total}
              color="info"
              isNumber={true}
            />
          </Grid>

          {/* Row 4 */}
          {/* Total Admin */}
          <Grid item xs={12} sm={6} md={4}>
            <StatCard
              title="Total Admin"
              value={analyticsData.admin_total}
              color="error"
              isNumber={true}
            />
          </Grid>

          {/* Total MTN CG Balance */}
          <Grid item xs={12} sm={6} md={4}>
            <StatCard
              title="Total MTN CG Balance"
              value={analyticsData.mtn_cg_bal}
              color="success"
              isCurrency={true}
            />
          </Grid>

          {/* Total MTN GIFTING Balance */}
          <Grid item xs={12} sm={6} md={4}>
            <StatCard
              title="Total MTN GIFTING Balance"
              value={analyticsData.mtn_g_bal}
              color="secondary"
              isCurrency={true}
            />
          </Grid>

          {/* Row 5 */}

          {/* Total MTN SME Balance */}
          <Grid item xs={12} sm={6} md={4}>
            <StatCard
              title="Total MTN SME Balance"
              value={analyticsData.mtn_sme_bal}
              color="primary"
              isCurrency={true}
            />
          </Grid>

          {/* Total AIRTEL CG Balance */}
          <Grid item xs={12} sm={6} md={4}>
            <StatCard
              title="Total AIRTEL CG Balance"
              value={analyticsData.airtel_cg_bal}
              color="success"
              isCurrency={true}
            />
          </Grid>

          {/* Row 6 */}
          {/* Total AIRTEL GIFTING Balance */}
          <Grid item xs={12} sm={6} md={4}>
            <StatCard
              title="Total AIRTEL GIFTING Balance"
              value={analyticsData.airtel_g_bal}
              color="secondary"
              isCurrency={true}
            />
          </Grid>

          {/* Total AIRTEL SME Balance */}
          <Grid item xs={12} sm={6} md={4}>
            <StatCard
              title="Total AIRTEL SME Balance"
              value={analyticsData.airtel_sme_bal}
              color="primary"
              isCurrency={true}
            />
          </Grid>

          {/* Total GLO CG Balance */}
          <Grid item xs={12} sm={6} md={4}>
            <StatCard
              title="Total GLO CG Balance"
              value={analyticsData.glo_cg_bal}
              color="success"
              isCurrency={true}
            />
          </Grid>

          {/* Row 7 */}
          {/* Total GLO GIFTING Balance */}
          <Grid item xs={12} sm={6} md={4}>
            <StatCard
              title="Total GLO GIFTING Balance"
              value={analyticsData.glo_g_bal}
              color="secondary"
              isCurrency={true}
            />
          </Grid>

          {/* Total GLO SME Balance */}
          <Grid item xs={12} sm={6} md={4}>
            <StatCard
              title="Total GLO SME Balance"
              value={analyticsData.glo_sme_bal}
              color="primary"
              isCurrency={true}
            />
          </Grid>

          {/* Total 9MOBILE CG Balance */}
          <Grid item xs={12} sm={6} md={4}>
            <StatCard
              title="Total 9MOBILE CG Balance"
              value={analyticsData.mobile_cg_bal}
              color="success"
              isCurrency={true}
            />
          </Grid>

          {/* Row 8 */}
          {/* Total 9MOBILE GIFTING Balance */}
          <Grid item xs={12} sm={6} md={4}>
            <StatCard
              title="Total 9MOBILE GIFTING Balance"
              value={analyticsData.mobile_g_bal}
              color="secondary"
              isCurrency={true}
            />
          </Grid>

          {/* Total 9MOBILE SME Balance */}
          <Grid item xs={12} sm={6} md={4}>
            <StatCard
              title="Total 9MOBILE SME Balance"
              value={analyticsData.mobile_sme_bal}
              color="primary"
              isCurrency={true}
            />
          </Grid>

          {/* Total Processing Transaction */}
          <Grid item xs={12} sm={6} md={4}>
            <StatCard
              title="Total Processing Transaction"
              value={analyticsData.total_process}
              color="warning"
              isNumber={true}
            />
          </Grid>

          {/* Row 9 - Bottom row with special layout */}
          {/* Total Data Processing Transaction */}
          <Grid item xs={12} sm={6} md={4}>
            <StatCard
              title="Total Data Processing Transaction"
              value={analyticsData.total_data_proccess}
              color="info"
              isNumber={true}
              showActionButtons={true}
              onAllSuccess={async () => {
                try {
                  const result = await analyticsService.autoSuccessAll();
                  if (result === 'success') {
                    enqueueSnackbar('All transactions marked as successful', { variant: 'success' });
                    // Refresh analytics data
                    window.location.reload();
                  } else if (result === 'all done') {
                    enqueueSnackbar('No pending transactions to process', { variant: 'info' });
                  } else {
                    enqueueSnackbar(result, { variant: 'success' });
                  }
                } catch (error: any) {
                  enqueueSnackbar(error.message || 'Failed to process transactions', { variant: 'error' });
                }
              }}
              onRefundAll={async () => {
                try {
                  const result = await analyticsService.autoRefundAll();
                  if (result === 'success') {
                    enqueueSnackbar('All transactions refunded successfully', { variant: 'success' });
                    // Refresh analytics data
                    window.location.reload();
                  } else if (result === 'all done') {
                    enqueueSnackbar('No pending transactions to refund', { variant: 'info' });
                  } else {
                    enqueueSnackbar(result, { variant: 'success' });
                  }
                } catch (error: any) {
                  enqueueSnackbar(error.message || 'Failed to refund transactions', { variant: 'error' });
                }
              }}
            />
          </Grid>

          {/* Users Chart - Positioned in middle column of bottom row */}
          <Grid item xs={12} sm={6} md={4}>
            <UsersChart analyticsData={analyticsData} />
          </Grid>
        </Grid>
      </Container>
    </>
  );
}
