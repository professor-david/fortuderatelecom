import { useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link as RouterLink } from 'react-router-dom';
import { pdf } from '@react-pdf/renderer';

import {
  Avatar,
  Box,
  Card,
  Chip,
  Container,
  Divider,
  FormControl,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import { LoadingButton } from '@mui/lab';

import { useSettingsContext } from '../../../../../components/settings';
import CustomBreadcrumbs from '../../../../../components/custom-breadcrumbs';
import { useSnackbar } from '../../../../../components/snackbar';
import Iconify from '../../../../../components/iconify';

import { PATH_ADMIN } from '../../../../../routes/paths';
import { useSettings } from '../../../../../hooks/useSettings';
import { getTxStatusColor, getTxStatusLabel } from '../../../../../constants/statusFlags';

import receiptService, {
  RECEIPT_TYPES,
  ReceiptDetailRow,
  ReceiptTransaction,
  ReceiptType,
} from '../../../../../services/admin/generate-receipt';
import ReceiptPDF, { ReceiptPdfRow } from '../../../../dashboard/receipt-pdf';

// ----------------------------------------------------------------------

const mutedChipSx = {
  fontWeight: 600,
  color: 'text.secondary',
  borderColor: 'divider',
  bgcolor: 'background.neutral',
};

function DetailItem({ label, value, mono }: ReceiptDetailRow) {
  return (
    <Box>
      <Typography variant="subtitle2" color="text.secondary" gutterBottom>
        {label}
      </Typography>
      <Typography
        variant="body1"
        sx={{
          fontWeight: 600,
          fontFamily: mono ? 'monospace' : 'inherit',
          wordBreak: 'break-word',
        }}
      >
        {value}
      </Typography>
    </Box>
  );
}

// ----------------------------------------------------------------------

export default function GenerateReceiptPage() {
  const { themeStretch } = useSettingsContext();
  const { general } = useSettings();
  const { enqueueSnackbar } = useSnackbar();

  const [transactionType, setTransactionType] = useState<ReceiptType>('data');
  const [transactionRef, setTransactionRef] = useState('');
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [printing, setPrinting] = useState(false);
  const [transaction, setTransaction] = useState<ReceiptTransaction | null>(null);
  const [error, setError] = useState('');

  const statusValue = transaction?.plan_status ?? transaction?.status;
  const txDate = transaction?.plan_date || transaction?.date || transaction?.adex_date;
  const detailRows = useMemo(
    () => (transaction ? receiptService.buildDetailRows(transaction) : []),
    [transaction]
  );
  const mid = Math.ceil(detailRows.length / 2);
  const leftRows = detailRows.slice(0, mid);
  const rightRows = detailRows.slice(mid);

  const receiptPdfDocument = useMemo(() => {
    if (!transaction) return null;

    const rows: ReceiptPdfRow[] = detailRows.map(({ label, value }) => ({ label, value }));
    const typeLabel = receiptService.getTypeLabel(transaction.table_name);

    return (
      <ReceiptPDF
        appName={general?.app_name || 'fortuderatelecom'}
        title={`${typeLabel} Receipt`}
        amount={receiptService.formatAmount(transaction.amount)}
        transid={transaction.transid}
        status={statusValue as any}
        statusLabel={getTxStatusLabel(statusValue)}
        rows={rows}
        supportPhone={general?.app_phone || general?.app_whatsapp}
      />
    );
  }, [transaction, detailRows, general, statusValue]);

  const handleCopy = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      enqueueSnackbar(`${label} copied`, {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' },
      });
    } catch {
      enqueueSnackbar(`Failed to copy ${label.toLowerCase()}`, {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' },
      });
    }
  };

  const loadTransaction = async () => {
    const ref = transactionRef.trim();
    if (!ref) {
      enqueueSnackbar('Please enter a transaction reference', {
        variant: 'warning',
        anchorOrigin: { vertical: 'top', horizontal: 'right' },
      });
      return;
    }

    try {
      setLoading(true);
      setError('');
      setTransaction(null);
      const data = await receiptService.findTransaction(ref, transactionType);
      setTransaction(data);
      enqueueSnackbar('Transaction found', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' },
      });
    } catch (err: any) {
      const message = err?.response?.data?.message || err.message || 'Transaction not found';
      setError(message);
      enqueueSnackbar(message, {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' },
      });
    } finally {
      setLoading(false);
    }
  };

  const buildPdfBlob = async (): Promise<Blob> => {
    if (!receiptPdfDocument) {
      throw new Error('No receipt to generate');
    }
    return pdf(receiptPdfDocument).toBlob();
  };

  const printReceipt = async () => {
    if (!transaction) return;
    try {
      setPrinting(true);
      const blob = await buildPdfBlob();
      const url = window.URL.createObjectURL(blob);

      const win = window.open(url, '_blank');
      if (!win) {
        window.URL.revokeObjectURL(url);
        enqueueSnackbar('Allow pop-ups to print the receipt', {
          variant: 'warning',
          anchorOrigin: { vertical: 'top', horizontal: 'right' },
        });
        return;
      }

      const triggerPrint = () => {
        try {
          win.focus();
          win.print();
        } catch {
          // PDF viewer may block scripted print; user can use Ctrl/Cmd+P
        }
      };

      setTimeout(triggerPrint, 800);
      setTimeout(() => window.URL.revokeObjectURL(url), 120000);
    } catch (err: any) {
      enqueueSnackbar(err?.message || 'Failed to print receipt', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' },
      });
    } finally {
      setPrinting(false);
    }
  };

  const downloadReceipt = async () => {
    if (!transaction) return;
    try {
      setDownloading(true);
      const blob = await buildPdfBlob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `receipt_${transaction.transid}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      enqueueSnackbar('Receipt downloaded', {
        variant: 'success',
        anchorOrigin: { vertical: 'top', horizontal: 'right' },
      });
    } catch (err: any) {
      enqueueSnackbar(err.message || 'Failed to download receipt', {
        variant: 'error',
        anchorOrigin: { vertical: 'top', horizontal: 'right' },
      });
    } finally {
      setDownloading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - Generate Receipt` : 'Generate Receipt'}
        </title>
        <style>{`
          @media print {
            body * { visibility: hidden !important; }
            .receipt-sheet, .receipt-sheet * { visibility: visible !important; }
            .no-print { display: none !important; visibility: hidden !important; }
            .receipt-sheet {
              position: absolute !important;
              left: 0 !important;
              top: 0 !important;
              width: 100% !important;
              max-width: 100% !important;
              margin: 0 !important;
              box-shadow: none !important;
              border: none !important;
              background: #fff !important;
            }
            .print-only { display: block !important; visibility: visible !important; }
          }
          .print-only { display: none; }
        `}</style>
      </Helmet>

      <Container maxWidth={themeStretch ? false : 'xl'} sx={{ px: { xs: 2, sm: 3 }, pb: 4 }}>
        <CustomBreadcrumbs
          heading="Generate Receipt"
          links={[
            { name: 'Dashboard', href: PATH_ADMIN.root },
            { name: 'Generate Receipt' },
          ]}
          className="no-print"
          sx={{
            mb: { xs: 3, sm: 5 },
            '& .MuiTypography-h4': {
              fontSize: { xs: '1.35rem', sm: '2rem' },
            },
          }}
        />

        <Card className="no-print" sx={{ mb: 2.5, p: { xs: 2, md: 2.5 } }}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1.5}
            alignItems={{ xs: 'stretch', sm: 'center' }}
          >
            <FormControl sx={{ minWidth: { xs: '100%', sm: 200 } }} size="medium">
              <InputLabel id="receipt-type-label">Type</InputLabel>
              <Select
                labelId="receipt-type-label"
                label="Type"
                value={transactionType}
                onChange={(e) => {
                  setTransactionType(e.target.value as ReceiptType);
                  setTransaction(null);
                  setError('');
                }}
              >
                {RECEIPT_TYPES.map((type) => (
                  <MenuItem key={type.value} value={type.value}>
                    {type.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              fullWidth
              size="medium"
              value={transactionRef}
              onChange={(e) => setTransactionRef(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') loadTransaction();
              }}
              placeholder="Enter transaction reference"
              InputProps={{
                startAdornment: (
                  <Box sx={{ mr: 1, display: 'flex', color: 'text.disabled' }}>
                    <Iconify icon="eva:search-fill" width={20} />
                  </Box>
                ),
              }}
            />
            <LoadingButton
              variant="contained"
              loading={loading}
              onClick={loadTransaction}
              startIcon={<Iconify icon="eva:search-fill" />}
              sx={{ minWidth: { sm: 160 }, whiteSpace: 'nowrap' }}
            >
              Search
            </LoadingButton>
          </Stack>
          {error ? (
            <Typography variant="body2" color="error.main" sx={{ mt: 1.5 }}>
              {error}
            </Typography>
          ) : null}
        </Card>

        {!transaction && !loading ? (
          <Card sx={{ p: { xs: 4, md: 6 }, textAlign: 'center' }} className="no-print">
            <Box
              sx={{
                width: 72,
                height: 72,
                mx: 'auto',
                mb: 2,
                borderRadius: '50%',
                bgcolor: 'background.neutral',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Iconify icon="eva:file-text-outline" width={36} sx={{ color: 'text.disabled' }} />
            </Box>
            <Typography variant="h6" gutterBottom>
              Look up a transaction
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Select the transaction type, enter the reference, then print or download PDF.
            </Typography>
          </Card>
        ) : null}

        {transaction ? (
          <>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={1.5}
              justifyContent="flex-end"
              className="no-print"
              sx={{ mb: 2.5 }}
            >
              <LoadingButton
                variant="outlined"
                loading={printing}
                startIcon={<Iconify icon="eva:printer-fill" />}
                onClick={printReceipt}
              >
                Print
              </LoadingButton>
              <LoadingButton
                variant="contained"
                loading={downloading}
                startIcon={<Iconify icon="eva:download-fill" />}
                onClick={downloadReceipt}
              >
                Download PDF
              </LoadingButton>
            </Stack>

            <Card
              className="receipt-sheet invoice-content"
              sx={{
                position: 'relative',
                overflow: 'hidden',
                p: { xs: 3, md: 4 },
                maxWidth: 900,
                mx: 'auto',
                pt: { xs: 2, md: 2.5 },
              }}
            >
              <Typography
                aria-hidden
                sx={{
                  position: 'absolute',
                  top: '48%',
                  left: '50%',
                  transform: 'translate(-50%, -50%) rotate(-30deg)',
                  fontSize: { xs: 36, md: 52 },
                  fontWeight: 400,
                  color: 'text.primary',
                  opacity: 0.06,
                  whiteSpace: 'nowrap',
                  pointerEvents: 'none',
                  zIndex: 0,
                  letterSpacing: 1,
                }}
              >
                Transaction Receipt
              </Typography>

              <Box sx={{ position: 'relative', zIndex: 1 }}>
                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  justifyContent="space-between"
                  alignItems={{ xs: 'flex-start', sm: 'center' }}
                  spacing={2}
                  sx={{ mb: 3, mt: 0 }}
                >
                  <Stack direction="row" spacing={2} alignItems="center">
                    <Avatar
                      src="/logo/android-chrome-192x192.png"
                      sx={{
                        width: 64,
                        height: 64,
                        bgcolor: 'primary.lighter',
                        border: '3px solid',
                        borderColor: 'primary.main',
                        '& img': { width: '70%', height: '70%' },
                      }}
                    >
                      {(general?.app_name || 'A').charAt(0)}
                    </Avatar>
                    <Box>
                      <Typography variant="h5" fontWeight={800} sx={{ lineHeight: 1.15, mt: -0.5 }}>
                        {general?.app_name || 'Transaction Receipt'}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Official transaction receipt
                      </Typography>
                      <Chip
                        label={receiptService.getTypeLabel(transaction.table_name)}
                        size="small"
                        variant="outlined"
                        sx={{ ...mutedChipSx, mt: 1 }}
                      />
                    </Box>
                  </Stack>

                  <Box sx={{ textAlign: { xs: 'left', sm: 'right' } }}>
                    <Chip
                      label={getTxStatusLabel(statusValue)}
                      color={getTxStatusColor(statusValue)}
                      size="small"
                      variant="soft"
                      sx={{ fontWeight: 700, mb: 1 }}
                    />
                    <Stack
                      direction="row"
                      spacing={0.5}
                      alignItems="center"
                      justifyContent={{ xs: 'flex-start', sm: 'flex-end' }}
                    >
                      <Typography
                        variant="h6"
                        sx={{ fontFamily: 'monospace', fontWeight: 800, letterSpacing: 0.4 }}
                      >
                        {transaction.transid}
                      </Typography>
                      <Tooltip title="Copy reference">
                        <IconButton
                          size="small"
                          className="no-print"
                          onClick={() => handleCopy(transaction.transid, 'Reference')}
                        >
                          <Iconify icon="eva:copy-fill" width={16} />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                    <Typography variant="caption" color="text.secondary" display="block">
                      {receiptService.formatDate(txDate)}
                    </Typography>
                  </Box>
                </Stack>

                <Divider sx={{ mb: 3 }} />

                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <Stack spacing={2.5}>
                      {leftRows.map((row) =>
                        row.label === 'Username' ? (
                          <Box key={row.label}>
                            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                              Username
                            </Typography>
                            <Typography
                              component={RouterLink}
                              to={PATH_ADMIN.editUser(transaction.username)}
                              variant="body1"
                              sx={{
                                fontWeight: 700,
                                color: 'primary.main',
                                textDecoration: 'none',
                                '&:hover': { textDecoration: 'underline' },
                              }}
                              className="no-print"
                            >
                              {transaction.username}
                            </Typography>
                            <Typography variant="body1" fontWeight={700} className="print-only">
                              {transaction.username}
                            </Typography>
                          </Box>
                        ) : (
                          <DetailItem key={`${row.label}-${row.value}`} {...row} />
                        )
                      )}
                    </Stack>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Stack spacing={2.5}>
                      {rightRows.map((row) => (
                        <DetailItem key={`${row.label}-${row.value}`} {...row} />
                      ))}
                    </Stack>
                  </Grid>
                </Grid>

                <Box
                  sx={{
                    mt: 4,
                    p: 2.5,
                    borderRadius: 2,
                    bgcolor: 'background.neutral',
                    borderLeft: '4px solid',
                    borderColor: 'primary.main',
                  }}
                >
                  <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    justifyContent="space-between"
                    alignItems={{ xs: 'flex-start', sm: 'center' }}
                    spacing={1}
                  >
                    <Typography variant="subtitle1" fontWeight={700}>
                      Amount
                    </Typography>
                    <Typography variant="h4" color="primary.main" fontWeight={800}>
                      {receiptService.formatAmount(transaction.amount)}
                    </Typography>
                  </Stack>
                </Box>

                {transaction.api_response ? (
                  <Box sx={{ mt: 3 }}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      API Response
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{
                        p: 1.5,
                        borderRadius: 1.5,
                        bgcolor: 'background.neutral',
                        fontFamily: 'monospace',
                        whiteSpace: 'pre-wrap',
                        wordBreak: 'break-word',
                      }}
                    >
                      {transaction.api_response}
                    </Typography>
                  </Box>
                ) : null}

                <Divider sx={{ my: 3 }} />

                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
                    Thank you for using {general?.app_name || 'our service'}
                  </Typography>
                  <Typography
                    variant="caption"
                    color="text.disabled"
                    display="block"
                    sx={{ mt: 0.5 }}
                  >
                    Generated {receiptService.formatDate(new Date().toISOString())}
                  </Typography>
                </Box>
              </Box>
            </Card>
          </>
        ) : null}
      </Container>
    </>
  );
}
