import { Helmet } from 'react-helmet-async';
import { useMemo, useState, useEffect } from 'react';
// @mui
import {
  Typography,
  Box,
  Card,
  Container,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Alert,
  IconButton,
  Tooltip,
  Stack,
  Divider,
  TextField,
  InputAdornment,
  FormControlLabel,
  Switch,
  Chip,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
// hooks
import { useSettings } from '../../hooks/useSettings';
import useResponsive from '../../hooks/useResponsive';
// auth
import { useAuthContext } from '../../auth/useAuthContext';
// settings
import { useSettingsContext } from '../../components/settings';
// components
import { useSnackbar } from '../../components/snackbar';
import LoadingScreen from '../../components/loading-screen';
import CustomBreadcrumbs from '../../components/custom-breadcrumbs';
import Iconify from '../../components/iconify';
// routes
import { PATH_DASHBOARD } from '../../routes/paths';
// services
import examFetchApi, { ExamPlan } from '../../services/user/examFetch';

// ----------------------------------------------------------------------

const formatAmount = (amount: string | number | null | undefined) => {
  if (amount == null || amount === '') return '—';
  if (typeof amount === 'string' && amount.includes('₦')) return amount;
  const n = parseFloat(String(amount).replace(/,/g, '').replace(/[^\d.-]/g, ''));
  if (!Number.isFinite(n)) return String(amount);
  return `₦${n.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

// ----------------------------------------------------------------------

export default function ResultCheckerDocumentationPage() {
  const theme = useTheme();
  const { general } = useSettings();
  const { user } = useAuthContext();
  const { themeStretch } = useSettingsContext();
  const { enqueueSnackbar } = useSnackbar();
  const isMobile = useResponsive('down', 'md');
  const isSmallMobile = useResponsive('down', 'sm');
  const isExtraSmall = useResponsive('down', 480);

  const appName = general?.app_name || 'API';
  const baseUrl = process.env.REACT_APP_HOST_API_KEY || '';
  const endpointUrl = `${baseUrl}/api/exam`;
  const sampleUsername = user?.username || 'your_username';
  const sampleToken = user?.apikey || 'your_api_token_here';
  const headerBg = alpha(theme.palette.primary.main, 0.12);
  const rowAltBg = alpha(theme.palette.primary.main, 0.08);
  const rowCardBg = alpha(theme.palette.primary.main, 0.1);

  const [loading, setLoading] = useState(true);
  const [examPlans, setExamPlans] = useState<ExamPlan[]>([]);
  const [error, setError] = useState<string | null>(null);

  const [examSearch, setExamSearch] = useState('');
  const [examDense, setExamDense] = useState(false);
  const [examPage, setExamPage] = useState(0);
  const [examRowsPerPage, setExamRowsPerPage] = useState(10);

  const paramsJson = `{
  "exam": 1,
  "quantity": 1
}`;

  const phpSample = `$payload = array(
    'exam' => 1,
    'quantity' => 1
);
$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, '${endpointUrl}');
curl_setopt($ch, CURLOPT_POST, 1);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
$headers = [
    "Authorization: Token ${sampleToken}",
    'Content-Type: application/json'
];
curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
$response = curl_exec($ch);
curl_close($ch);`;

  const responseSample = `{
  "username": "${sampleUsername}",
  "amount": 100,
  "transid": "RESULTCHECKER_12345678900",
  "quantity": 1,
  "message": "WAEC Exam Pin Generated",
  "oldbal": "${user?.bal || '91807'}",
  "newbal": "${user?.bal ? (parseFloat(String(user.bal)) - 100).toFixed(2) : '91707.00'}",
  "date": "2026-10-08 20:00:00",
  "status": "success",
  "request-id": "RESULTCHECKER_12345678900",
  "pin": "pin1<=>serial1"
}`;

  const filteredExams = useMemo(() => {
    const q = examSearch.trim().toLowerCase();
    if (!q) return examPlans;
    return examPlans.filter((e) => {
      const hay = [e.exam_name, e.plan_id, e.amount]
        .map((v) => String(v ?? '').toLowerCase())
        .join(' ');
      return hay.includes(q);
    });
  }, [examPlans, examSearch]);

  const pagedExams = filteredExams.slice(
    examPage * examRowsPerPage,
    examPage * examRowsPerPage + examRowsPerPage
  );

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      enqueueSnackbar('Copied to clipboard', { variant: 'success' });
    } catch (err) {
      enqueueSnackbar('Failed to copy', { variant: 'error' });
    }
  };

  const fetchData = async () => {
    if (!user?.apikey) {
      setError('API key not available. Please login again.');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const examPlansData = await examFetchApi.getExamPlans();
      setExamPlans(examPlansData.plan || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
      enqueueSnackbar('Failed to load data', { variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  useEffect(() => setExamPage(0), [examSearch]);

  const CodeBlock = ({ code, label }: { code: string; label?: string }) => (
    <Box
      sx={{
        position: 'relative',
        bgcolor: '#1e2430',
        borderRadius: 2,
        overflow: 'hidden',
      }}
    >
      {label && (
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          sx={{ px: 2, py: 1, borderBottom: '1px solid', borderColor: 'rgba(255,255,255,0.08)' }}
        >
          <Typography variant="caption" sx={{ color: 'grey.400' }}>
            {label}
          </Typography>
          <Tooltip title="Copy">
            <IconButton size="small" onClick={() => handleCopyCode(code)} sx={{ color: 'grey.300' }}>
              <Iconify icon="eva:copy-outline" width={16} />
            </IconButton>
          </Tooltip>
        </Stack>
      )}
      {!label && (
        <Tooltip title="Copy">
          <IconButton
            size="small"
            onClick={() => handleCopyCode(code)}
            sx={{ position: 'absolute', top: 8, right: 8, color: 'grey.300', zIndex: 1 }}
          >
            <Iconify icon="eva:copy-outline" width={16} />
          </IconButton>
        </Tooltip>
      )}
      <Box
        sx={{
          p: isSmallMobile ? 1.5 : 2.5,
          color: '#e8eaed',
          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
          fontSize: isSmallMobile ? '0.8rem' : '0.9rem',
          overflowX: 'auto',
        }}
      >
        <pre style={{ margin: 0, whiteSpace: 'pre' }}>{code}</pre>
      </Box>
    </Box>
  );

  const TableToolbar = ({
    badge,
    search,
    onSearch,
  }: {
    badge: string;
    search: string;
    onSearch: (v: string) => void;
  }) => (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      spacing={1.5}
      alignItems={{ xs: 'stretch', sm: 'center' }}
      justifyContent="space-between"
      sx={{
        px: { xs: 1.5, sm: 2 },
        py: 1.5,
        bgcolor: headerBg,
        borderBottom: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Chip
        icon={<Iconify icon="eva:checkmark-circle-2-fill" width={16} />}
        label={badge}
        size="small"
        sx={{
          alignSelf: { xs: 'flex-start', sm: 'center' },
          bgcolor: 'primary.main',
          color: 'primary.contrastText',
          fontWeight: 600,
          '& .MuiChip-icon': { color: 'inherit' },
        }}
      />
      <TextField
        size="small"
        value={search}
        onChange={(e) => onSearch(e.target.value)}
        placeholder="Search..."
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <Iconify icon="eva:search-fill" width={18} sx={{ color: 'text.disabled' }} />
            </InputAdornment>
          ),
        }}
        sx={{
          width: { xs: 1, sm: 240 },
          bgcolor: 'background.paper',
          borderRadius: 1,
          '& .MuiOutlinedInput-root': {
            borderRadius: 1.5,
          },
        }}
      />
    </Stack>
  );

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <>
      <Helmet>
        <title>{`${appName} — Result Checker API`}</title>
      </Helmet>

      <Container
        disableGutters={isMobile}
        maxWidth={themeStretch ? false : isMobile ? false : 'lg'}
        sx={{
          px: isExtraSmall ? 1.5 : isSmallMobile ? 2 : 3,
          py: isExtraSmall ? 1.5 : 3,
          width: '100%',
        }}
      >
        <CustomBreadcrumbs
          heading="Result Checker API"
          links={[
            { name: 'Dashboard', href: PATH_DASHBOARD.root },
            { name: 'Documentation', href: '/documentation' },
            { name: 'Exam Vending' },
          ]}
          sx={{ mb: 2 }}
        />

        <Typography sx={{ color: 'text.secondary', mb: 2.5, lineHeight: 1.7, maxWidth: 720 }}>
          This section describes how to integrate Result Checker (exam PIN) services with the{' '}
          <strong>{appName}</strong> RESTful API.
        </Typography>

        <Alert severity="info" sx={{ mb: 3, borderRadius: 1.5 }}>
          All requests must be authenticated using your API key. Quantity must be between 1 and 5.
        </Alert>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        {/* Available Parameters */}
        <Box sx={{ mb: 4 }}>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
            <Iconify icon="eva:globe-outline" width={20} sx={{ color: 'text.secondary' }} />
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              Available Parameters
            </Typography>
          </Stack>
          <Typography sx={{ color: 'text.secondary', mb: 2, lineHeight: 1.7 }}>
            When purchasing an exam result checker PIN, include the following fields:
          </Typography>
          <CodeBlock code={paramsJson} />
        </Box>

        {/* Exam Providers */}
        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
          <Iconify icon="solar:diploma-verified-bold-duotone" width={22} sx={{ color: 'text.secondary' }} />
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            Exam Providers
          </Typography>
        </Stack>

        <Card
          sx={{
            mb: 4,
            borderRadius: 2,
            boxShadow: theme.customShadows?.card || theme.shadows[2],
            overflow: 'hidden',
          }}
        >
          <TableToolbar badge="Exam Plans" search={examSearch} onSearch={setExamSearch} />

          <Box sx={{ px: { xs: 1.5, sm: 2 }, pt: 2, pb: 1 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
              Provider List
            </Typography>
          </Box>

          {isMobile ? (
            <Stack spacing={1.25} sx={{ px: 1.5, pb: 1 }}>
              {pagedExams.length === 0 ? (
                <Typography variant="body2" color="text.secondary" sx={{ py: 3, textAlign: 'center' }}>
                  No exams found
                </Typography>
              ) : (
                pagedExams.map((exam, idx) => (
                  <Box
                    key={`${exam.exam_name}-${exam.plan_id}-${idx}`}
                    sx={{
                      p: 1.75,
                      borderRadius: 1.5,
                      bgcolor: idx % 2 === 0 ? 'background.paper' : rowCardBg,
                      border: '1px solid',
                      borderColor: idx % 2 === 0 ? 'divider' : alpha(theme.palette.primary.main, 0.28),
                    }}
                  >
                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                      <Box>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                          {exam.exam_name}
                        </Typography>
                        <Typography
                          variant="caption"
                          sx={{ fontFamily: 'ui-monospace, monospace', color: 'text.secondary' }}
                        >
                          ID: {exam.plan_id || '—'}
                        </Typography>
                      </Box>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                        {formatAmount(exam.amount)}
                      </Typography>
                    </Stack>
                  </Box>
                ))
              )}
            </Stack>
          ) : (
            <TableContainer>
              <Table size={examDense ? 'small' : 'medium'}>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>Exam</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Exam ID</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Price</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {pagedExams.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3}>
                        <Typography variant="body2" color="text.secondary">
                          No exams found
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    pagedExams.map((exam, idx) => (
                      <TableRow
                        key={`${exam.exam_name}-${exam.plan_id}-${idx}`}
                        sx={{
                          bgcolor: idx % 2 === 1 ? rowAltBg : 'transparent',
                        }}
                      >
                        <TableCell>
                          <Typography variant="body2">{exam.exam_name}</Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">{exam.plan_id || '—'}</Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">{formatAmount(exam.amount)}</Typography>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          )}

          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            alignItems={{ xs: 'flex-start', sm: 'center' }}
            justifyContent="space-between"
            sx={{ px: 2, py: 1, borderTop: '1px solid', borderColor: 'divider' }}
          >
            <FormControlLabel
              control={
                <Switch
                  checked={examDense}
                  onChange={(e) => setExamDense(e.target.checked)}
                  size="small"
                />
              }
              label="Dense padding"
              sx={{ m: 0 }}
            />
            <TablePagination
              component="div"
              count={filteredExams.length}
              page={examPage}
              onPageChange={(_e, page) => setExamPage(page)}
              rowsPerPage={examRowsPerPage}
              onRowsPerPageChange={(e) => {
                setExamRowsPerPage(parseInt(e.target.value, 10));
                setExamPage(0);
              }}
              rowsPerPageOptions={[5, 10, 25]}
              sx={{ border: 0 }}
            />
          </Stack>
        </Card>

        {/* Purchase */}
        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
          <Iconify icon="mdi:cart" width={22} sx={{ color: 'text.primary' }} />
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            Purchase Result Checker
          </Typography>
        </Stack>
        <Typography sx={{ color: 'text.secondary', mb: 2, lineHeight: 1.7 }}>
          To purchase an exam result checker PIN, make a POST request to:
        </Typography>

        <Box
          sx={{
            p: 1.75,
            mb: 2.5,
            borderRadius: 1.5,
            bgcolor: '#1e2430',
            color: '#e8eaed',
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
            fontSize: isSmallMobile ? '0.8rem' : '0.9rem',
            overflowX: 'auto',
          }}
        >
          {endpointUrl}
        </Box>

        <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1.25 }}>
          Code Sample
        </Typography>
        <Box sx={{ mb: 2.5 }}>
          <CodeBlock code={phpSample} label="PHP · cURL" />
        </Box>

        <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1.25 }}>
          Expected Response
        </Typography>
        <Box sx={{ mb: 2 }}>
          <CodeBlock code={responseSample} label="JSON" />
        </Box>

        <Divider sx={{ my: 3 }} />

        <Typography sx={{ color: 'text.secondary', lineHeight: 1.7 }}>
          For assistance with API integration, please contact support
          {general?.app_email ? (
            <>
              {' '}
              at{' '}
              <Box
                component="a"
                href={`mailto:${general.app_email}`}
                sx={{ color: 'primary.main', fontWeight: 600, textDecoration: 'none' }}
              >
                {general.app_email}
              </Box>
            </>
          ) : (
            '.'
          )}
        </Typography>
      </Container>
    </>
  );
}
