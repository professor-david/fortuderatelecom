import { useState, useEffect, useMemo, ReactNode } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { PDFDownloadLink } from '@react-pdf/renderer';
// @mui
import { alpha, useTheme } from '@mui/material/styles';
import {
  Box,
  Card,
  Container,
  Typography,
  Button,
  Stack,
  Avatar,
  Divider,
  Chip,
  Dialog,
  DialogActions,
  IconButton,
  Tooltip,
  CircularProgress,
} from '@mui/material';
// auth
import { useAuthContext } from '../../auth/useAuthContext';
// components
import { useSettingsContext } from '../../components/settings';
import LoadingScreen from '../../components/loading-screen';
import CustomBreadcrumbs from '../../components/custom-breadcrumbs';
import Iconify from '../../components/iconify';
// routes
import { PATH_DASHBOARD } from '../../routes/paths';
// services
import dataHistoryApi, { DataTransaction } from '../../services/user/dataHistory';
import airtimeHistoryApi, { AirtimeTransaction } from '../../services/user/airtimeHistory';
import { CableTransaction } from '../../services/user/cableHistory';
import { ElectricityTransaction } from '../../services/user/electricityHistory';
import { BulkSmsTransaction } from '../../services/user/bulkSmsHistory';
import { ResultCheckerTransaction } from '../../services/user/resultCheckerHistory';
import { DataCardTransaction } from '../../services/user/dataCardHistory';
import rechargeCardHistoryApi, { RechargeCardTransaction } from '../../services/user/rechargeCardHistory';
import depositHistoryApi, { DepositTransaction } from '../../services/user/depositHistory';
import { isTxFail, isTxProcessing, isTxSuccess, type FlagValue } from '../../constants/statusFlags';
// hooks
import { useSettings } from '../../hooks/useSettings';
import ReceiptPDF, { ReceiptPdfRow } from './receipt-pdf';

// ----------------------------------------------------------------------

function DetailRow({ label, value }: { label: string; value: ReactNode }) {
  if (value === undefined || value === null || value === '') return null;

  return (
    <Stack
      direction="row"
      alignItems="flex-start"
      justifyContent="space-between"
      spacing={2}
      sx={{
        py: { xs: 1.25, md: 1.5 },
        px: { md: 0.5 },
        borderBottom: '1px solid',
        borderColor: 'divider',
        '&:last-of-type': { borderBottom: 0 },
      }}
    >
      <Typography
        variant="body2"
        color="text.secondary"
        sx={{ flexShrink: 0, fontSize: { md: '0.9375rem' } }}
      >
        {label}
      </Typography>
      <Typography
        variant="body2"
        sx={{
          fontWeight: 600,
          textAlign: 'right',
          wordBreak: 'break-word',
          maxWidth: { xs: '65%', md: '70%' },
          fontSize: { md: '0.9375rem' },
        }}
      >
        {value}
      </Typography>
    </Stack>
  );
}

// ----------------------------------------------------------------------

type InvoiceTransactionType =
  | 'data'
  | 'airtime'
  | 'cable'
  | 'electricity'
  | 'bulksms'
  | 'resultchecker'
  | 'datacard'
  | 'rechargecard'
  | 'deposit';

// Union type for transactions
type Transaction =
  | DataTransaction
  | AirtimeTransaction
  | CableTransaction
  | ElectricityTransaction
  | BulkSmsTransaction
  | ResultCheckerTransaction
  | DataCardTransaction
  | RechargeCardTransaction
  | (DepositTransaction & { plan_status?: FlagValue; plan_date?: string });

// Type guard to check if transaction is deposit / wallet funding
const isDepositTransaction = (
  transaction: Transaction
): transaction is DepositTransaction & { plan_status?: FlagValue; plan_date?: string } => {
  return 'wallet_type' in transaction && 'credit_by' in transaction;
};

// Type guard to check if transaction is data transaction
const isDataTransaction = (transaction: Transaction): transaction is DataTransaction => {
  return 'plan_name' in transaction && !isDepositTransaction(transaction);
};

// Type guard to check if transaction is airtime transaction
const isAirtimeTransaction = (transaction: Transaction): transaction is AirtimeTransaction => {
  return 'discount' in transaction && 'network' in transaction;
};

// Type guard to check if transaction is cable transaction
const isCableTransaction = (transaction: Transaction): transaction is CableTransaction => {
  return 'cable_name' in transaction && 'iuc' in transaction;
};

// Type guard to check if transaction is electricity transaction
const isElectricityTransaction = (transaction: Transaction): transaction is ElectricityTransaction => {
  return 'disco_name' in transaction && 'meter_number' in transaction;
};

// Type guard to check if transaction is bulk SMS transaction
const isBulkSmsTransaction = (transaction: Transaction): transaction is BulkSmsTransaction => {
  return 'sender_name' in transaction && 'message' in transaction && 'numbers' in transaction;
};

// Type guard to check if transaction is result checker transaction
const isResultCheckerTransaction = (transaction: Transaction): transaction is ResultCheckerTransaction => {
  return 'exam_name' in transaction && 'quantity' in transaction && 'purchase_code' in transaction;
};

// Type guard to check if transaction is data card transaction
const isDataCardTransaction = (transaction: Transaction): transaction is DataCardTransaction => {
  return 'card_name' in transaction && 'load_pin' in transaction && 'check_balance' in transaction;
};

// Type guard to check if transaction is recharge card transaction
const isRechargeCardTransaction = (transaction: Transaction): transaction is RechargeCardTransaction => {
  return 'card_name' in transaction && 'load_pin' in transaction && !('check_balance' in transaction) && 'plan_type' in transaction;
};

export default function InvoicePage() {
  const { user } = useAuthContext();
  const { themeStretch } = useSettingsContext();
  const theme = useTheme();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { general } = useSettings();
  const id = searchParams.get('id');
  const type = searchParams.get('type');

  // State management
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [previewOpen, setPreviewOpen] = useState(false);
  const [transactionType, setTransactionType] = useState<InvoiceTransactionType>('data');

  const getStatusText = (status: FlagValue) => {
    if (transactionType === 'deposit') {
      return depositHistoryApi.getStatusText(status);
    }
    if (transactionType === 'data' || transactionType === 'datacard') {
      return dataHistoryApi.getStatusText(status);
    }
    if (transactionType === 'rechargecard') {
      return rechargeCardHistoryApi.getStatusText(status);
    }
    return airtimeHistoryApi.getStatusText(status);
  };

  const getStatusChip = (status: FlagValue) => {
    const statusText = getStatusText(status);

    const color = isTxSuccess(status)
      ? theme.palette.success.main
      : isTxProcessing(status)
      ? theme.palette.warning.main
      : isTxFail(status)
      ? theme.palette.error.main
      : theme.palette.grey[500];

    return (
      <Chip
        label={statusText}
        size="small"
        sx={{
          bgcolor: color,
          color: '#fff',
          fontWeight: 700,
          height: 26,
          px: 0.5,
        }}
      />
    );
  };

  const invoiceTitle =
    transactionType === 'data'
      ? 'Data Receipt'
      : transactionType === 'datacard'
      ? 'Data Card Receipt'
      : transactionType === 'rechargecard'
      ? 'Recharge Card Receipt'
      : transactionType === 'cable'
      ? 'Cable Receipt'
      : transactionType === 'electricity'
      ? 'Electricity Receipt'
      : transactionType === 'bulksms'
      ? 'Bulk SMS Receipt'
      : transactionType === 'resultchecker'
      ? 'Result Checker Receipt'
      : transactionType === 'deposit'
      ? 'Funding Receipt'
      : 'Airtime Receipt';

  // Format currency
  const formatCurrency = (amount: number | string): string => {
    if (transactionType === 'deposit') {
      return depositHistoryApi.formatCurrency(amount);
    }
    return (transactionType === 'data' || transactionType === 'datacard')
      ? dataHistoryApi.formatCurrency(amount)
      : transactionType === 'rechargecard'
      ? rechargeCardHistoryApi.formatCurrency(amount)
      : airtimeHistoryApi.formatCurrency(amount);
  };

  // Format date
  const formatDate = (dateString: string): string => {
    if (transactionType === 'deposit') {
      return depositHistoryApi.formatDate(dateString);
    }
    return (transactionType === 'data' || transactionType === 'datacard')
      ? dataHistoryApi.formatDate(dateString)
      : transactionType === 'rechargecard'
      ? rechargeCardHistoryApi.formatDate(dateString)
      : airtimeHistoryApi.formatDate(dateString);
  };

  // Format phone number
  const formatPhoneNumber = (phone: string): string => {
    if (transactionType === 'data') {
      return dataHistoryApi.formatPhoneNumber(phone);
    } else if (transactionType === 'cable') {
      const { cableHistoryApi } = require('../../services/user/cableHistory');
      return cableHistoryApi.formatPhoneNumber(phone);
    } else if (transactionType === 'electricity') {
      const { electricityHistoryApi } = require('../../services/user/electricityHistory');
      return electricityHistoryApi.formatPhoneNumber(phone);
    } else if (transactionType === 'bulksms') {
      const { bulkSmsHistoryApi } = require('../../services/user/bulkSmsHistory');
      return bulkSmsHistoryApi.formatPhoneNumber(phone);
    } else {
      return airtimeHistoryApi.formatPhoneNumber(phone);
    }
  };

  const pushRow = (rows: ReceiptPdfRow[], label: string, value?: string | number | null) => {
    if (value === undefined || value === null || value === '') return;
    rows.push({ label, value: String(value) });
  };

  const receiptRows = useMemo((): ReceiptPdfRow[] => {
    if (!transaction) return [];

    const rows: ReceiptPdfRow[] = [];

    if (transactionType === 'deposit' || isDepositTransaction(transaction)) {
      pushRow(rows, 'Funding Type', (transaction as any).type);
      pushRow(rows, 'Wallet', (transaction as any).wallet_type);
      if ((transaction as any).charges !== undefined && (transaction as any).charges !== null) {
        pushRow(rows, 'Charges', formatCurrency((transaction as any).charges));
      }
      pushRow(rows, 'Old Balance', formatCurrency(transaction.oldbal));
      pushRow(rows, 'New Balance', formatCurrency(transaction.newbal));
      pushRow(
        rows,
        'Date',
        formatDate((transaction as any).plan_date || (transaction as any).date)
      );
      return rows;
    }

    const networkLabel = isCableTransaction(transaction)
      ? 'Provider'
      : isElectricityTransaction(transaction)
      ? 'Disco'
      : isBulkSmsTransaction(transaction)
      ? 'Sender Name'
      : isResultCheckerTransaction(transaction)
      ? 'Exam Name'
      : 'Network';

    const networkValue = isCableTransaction(transaction)
      ? transaction.cable_name
      : isElectricityTransaction(transaction)
      ? transaction.disco_name
      : isBulkSmsTransaction(transaction)
      ? transaction.sender_name
      : isResultCheckerTransaction(transaction)
      ? transaction.exam_name
      : (transaction as any).network;

    pushRow(rows, networkLabel, networkValue);

    const typeLabel = isCableTransaction(transaction)
      ? 'Plan'
      : isElectricityTransaction(transaction)
      ? 'Meter Type'
      : isBulkSmsTransaction(transaction)
      ? 'Message'
      : isResultCheckerTransaction(transaction)
      ? 'Quantity'
      : isRechargeCardTransaction(transaction)
      ? 'Plan Type'
      : 'Network Type';

    const typeValue = isCableTransaction(transaction)
      ? transaction.cable_plan
      : isElectricityTransaction(transaction)
      ? transaction.meter_type
      : isBulkSmsTransaction(transaction)
      ? transaction.message
      : isResultCheckerTransaction(transaction)
      ? `${transaction.quantity} PIN(s)`
      : isRechargeCardTransaction(transaction)
      ? transaction.plan_type
      : (transaction as any).network_type;

    pushRow(rows, typeLabel, typeValue);

    if (isDataTransaction(transaction) || isRechargeCardTransaction(transaction)) {
      pushRow(rows, 'Plan Name', (transaction as any).plan_name);
    }

    if (isResultCheckerTransaction(transaction)) {
      pushRow(rows, 'Purchase Code', transaction.purchase_code || 'N/A');
    } else {
      const phoneLabel =
        transactionType === 'datacard'
          ? 'Data Card PIN'
          : transactionType === 'rechargecard'
          ? 'Recharge PIN'
          : isCableTransaction(transaction)
          ? 'IUC Number'
          : isElectricityTransaction(transaction)
          ? 'Meter Number'
          : isBulkSmsTransaction(transaction)
          ? 'Phone Numbers'
          : 'Phone Number';

      const phoneValue =
        transactionType === 'datacard'
          ? (transaction as any).pin
          : transactionType === 'rechargecard'
          ? (transaction as any).pin || (transaction as RechargeCardTransaction).load_pin
          : isCableTransaction(transaction)
          ? transaction.iuc
          : isElectricityTransaction(transaction)
          ? transaction.meter_number
          : isBulkSmsTransaction(transaction)
          ? transaction.numbers
          : formatPhoneNumber((transaction as any).plan_phone);

      pushRow(rows, phoneLabel, phoneValue);
    }

    if (transactionType === 'datacard') {
      pushRow(rows, 'Serial Number', (transaction as any).serial || 'N/A');
    }

    pushRow(rows, 'Old Balance', formatCurrency(transaction.oldbal));
    pushRow(rows, 'New Balance', formatCurrency(transaction.newbal));

    if (isAirtimeTransaction(transaction) && transaction.discount) {
      pushRow(rows, 'Amount Paid', formatCurrency(transaction.discount));
      const saved = airtimeHistoryApi.getSavingsFromTransaction(
        transaction.amount,
        transaction.discount
      );
      if (saved > 0) {
        pushRow(rows, 'You Saved', formatCurrency(saved));
      }
    }

    if (isDataCardTransaction(transaction)) {
      pushRow(rows, 'Card Name', (transaction as any).card_name);
      pushRow(
        rows,
        'Quantity',
        `${(transaction as any).quantity} Card${(transaction as any).quantity > 1 ? 's' : ''}`
      );
      pushRow(rows, 'Plan Type', (transaction as any).plan_type);
    }

    if (isRechargeCardTransaction(transaction)) {
      pushRow(rows, 'Card Name', transaction.card_name);
      pushRow(
        rows,
        'Quantity',
        `${transaction.quantity} Card${transaction.quantity > 1 ? 's' : ''}`
      );
    }

    if (isDataTransaction(transaction)) {
      pushRow(rows, 'Wallet', transaction.wallet);
    }

    if (!isResultCheckerTransaction(transaction)) {
      pushRow(rows, 'System', (transaction as any).system);
    }

    pushRow(rows, 'Purchase Date', formatDate((transaction as any).plan_date));
    return rows;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transaction, transactionType]);

  const receiptPdfDocument = useMemo(() => {
    if (!transaction) return null;

    const statusValue =
      (transaction as any).plan_status ?? (transaction as any).status;
    const amountValue = transaction.amount;

    return (
      <ReceiptPDF
        appName={general?.app_name || 'fortuderatelecom'}
        title={invoiceTitle}
        amount={formatCurrency(amountValue)}
        transid={transaction.transid}
        status={statusValue}
        statusLabel={getStatusText(statusValue)}
        rows={receiptRows}
        supportPhone={general?.app_phone || general?.app_whatsapp}
      />
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transaction, receiptRows, general?.app_name, general?.app_phone, general?.app_whatsapp, invoiceTitle]);

  // Load transaction details
  const loadTransaction = async () => {
    if (!id || !user) {
      setError('Transaction ID not provided or user not authenticated.');
      setLoading(false);
      return;
    }

    const accessToken = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
    if (!accessToken) {
      setError('Access token not available. Please login again.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Determine transaction type from URL parameter, or detect from id
      const idLower = (id as string).toLowerCase();
      const looksLikeDeposit =
        idLower.includes('|credit|') ||
        idLower.includes('|debit|') ||
        idLower.startsWith('bank_');
      const detectedType = ((type as string) || (looksLikeDeposit ? 'deposit' : 'data')) as InvoiceTransactionType;
      setTransactionType(detectedType);

      let transactionData: Transaction | null = null;

      // First, try to get transaction from localStorage (for compatibility)
      try {
        const storedTransaction = localStorage.getItem('invoiceTransaction');
        if (storedTransaction) {
          const parsed = JSON.parse(storedTransaction);
          if (parsed.transid === id) {
            transactionData = parsed;
            if (parsed.wallet_type && parsed.credit_by) {
              setTransactionType('deposit');
            } else if (parsed.sender_name && parsed.message && parsed.numbers) {
              setTransactionType('bulksms');
            } else if (parsed.disco_name && parsed.meter_number) {
              setTransactionType('electricity');
            } else if (parsed.cable_name && parsed.iuc) {
              setTransactionType('cable');
            } else if (parsed.network && parsed.discount !== undefined) {
              setTransactionType('airtime');
            } else if (parsed.exam_name && parsed.quantity && parsed.purchase_code) {
              setTransactionType('resultchecker');
            } else if (parsed.card_name && parsed.load_pin && parsed.check_balance) {
              setTransactionType('datacard');
            } else if (parsed.card_name && parsed.load_pin && !parsed.check_balance && parsed.plan_type) {
              setTransactionType('rechargecard');
            } else if (parsed.plan_name) {
              setTransactionType('data');
            }
          }
        }
      } catch (err) {
       //.log('No valid transaction in localStorage');
      }

      // If not found in localStorage, try API endpoints
      if (!transactionData) {
        // Import the API client
        const { apiClient } = await import('../../services/api-config');

        const normalizeDeposit = (trans: any): Transaction => ({
          ...trans,
          plan_status: trans.plan_status ?? trans.status,
          plan_date: trans.plan_date ?? trans.date,
        });

        if (detectedType === 'deposit' || looksLikeDeposit) {
          try {
            const response = await apiClient.get(`/deposit/trans/${encodeURIComponent(id as string)}/secure`, {
              headers: {
                'Content-Type': 'application/json',
              },
            });

            if (response.status === 200 && response.data.trans) {
              transactionData = normalizeDeposit(response.data.trans);
              setTransactionType('deposit');
            }
          } catch (err) {
           //.log('Failed to fetch as deposit transaction, trying manual funding...');
          }

          if (!transactionData) {
            try {
              const response = await apiClient.get(`/manual/trans/${encodeURIComponent(id as string)}/secure`, {
                headers: {
                  'Content-Type': 'application/json',
                },
              });

              if (response.status === 200 && response.data.trans) {
                const trans = response.data.trans;
                transactionData = normalizeDeposit({
                  ...trans,
                  type: trans.type || 'Manual Bank Transfer',
                  wallet_type: trans.wallet_type || 'User Wallet',
                  credit_by: trans.credit_by || 'Pending Approval',
                  charges: trans.charges ?? 0,
                  status: trans.status ?? trans.plan_status,
                });
                setTransactionType('deposit');
              }
            } catch (err) {
             //.log('Failed to fetch as manual funding transaction...');
            }
          }
        }

        if (detectedType === 'rechargecard') {
          // Try to get recharge card transaction using backend API
          try {
            const response = await apiClient.get(`/recharge_card/trans/${id}/secure/sucess`, {
              headers: {
                'Content-Type': 'application/json',
              }
            });

            if (response.status === 200 && response.data.trans) {
              transactionData = response.data.trans;
              // Add PINs from card_map to the transaction data if available
              if (transactionData && response.data.card_map && response.data.card_map.length > 0) {
                const pins = response.data.card_map.map((card: any) => card.pin);
                (transactionData as any).pin = pins.join(', ');
              }
              setTransactionType('rechargecard');
              // Redirect to success card page
              if (id) {
                navigate(`/dashboard/invoice/${id}/success-recharge-card`);
                return;
              }
             //.log('✅ [Invoice] Recharge card transaction loaded:', transactionData);
            }
          } catch (err) {
           //.log('Failed to fetch as recharge card transaction, trying other types...');
          }
        }

        if (!transactionData && detectedType === 'datacard') {
        // Try to get data card transaction using backend API (with PINs and serials)
        try {
          const response = await apiClient.get(`/data_card/trans/${id}/secure/sucess`, {
            headers: {
              'Content-Type': 'application/json',
            }
          });

          if (response.status === 200 && response.data.trans) {
            transactionData = response.data.trans;
            // Add PINs and serials from card_map to the transaction data
            if (transactionData && response.data.card_map && response.data.card_map.length > 0) {
              const pins = response.data.card_map.map((card: any) => card.pin);
              const serials = response.data.card_map.map((card: any) => card.serial);
              (transactionData as any).pin = pins.join(', ');
              (transactionData as any).serial = serials.join(', ');
            }
            setTransactionType('datacard');
            // Redirect to success card page
            if (id) {
              navigate(`/dashboard/invoice/${id}/success-data-card`);
              return;
            }
           //.log('✅ [Invoice] Data card transaction loaded with PINs:', transactionData);
          }
        } catch (err) {
         //.log('Failed to fetch as data card transaction, trying airtime...');
        }
      }

      if (!transactionData && detectedType === 'airtime') {
        // Try to get airtime transaction using backend API
        try {
          const response = await apiClient.get(`/airtime/trans/${id}/secure`, {
            headers: {
              'Content-Type': 'application/json',
            }
          });

          if (response.status === 200 && response.data.trans) {
            transactionData = response.data.trans;
           //.log('✅ [Invoice] Airtime transaction loaded:', transactionData);
          }
        } catch (err) {
         //.log('Failed to fetch as airtime transaction, trying cable...');
        }
      }

      if (!transactionData && (detectedType === 'cable' || detectedType === 'data')) {
        // Try to get cable transaction using backend API
        try {
          const response = await apiClient.get(`/cable/trans/${id}/secure`, {
            headers: {
              'Content-Type': 'application/json',
            }
          });

          if (response.status === 200 && response.data.trans) {
            transactionData = response.data.trans;
            setTransactionType('cable');
           //.log('✅ [Invoice] Cable transaction loaded:', transactionData);
          }
        } catch (err) {
         //.log('Failed to fetch as cable transaction, trying data...');
        }
      }

      if (!transactionData) {
        // Try to get bulk SMS transaction using backend API
        try {
          const response = await apiClient.get(`/bulksms/trans/${id}/secure`, {
            headers: {
              'Content-Type': 'application/json',
            }
          });

          if (response.status === 200 && response.data.trans) {
            transactionData = response.data.trans;
            setTransactionType('bulksms');
           //.log('✅ [Invoice] Bulk SMS transaction loaded:', transactionData);
          }
        } catch (err) {
         //.log('Failed to fetch as bulk SMS transaction, trying electricity...');
        }
      }

      if (!transactionData) {
        // Try to get electricity/bill transaction using backend API
        try {
          const response = await apiClient.get(`/bill/trans/${id}/secure`, {
            headers: {
              'Content-Type': 'application/json',
            }
          });

          if (response.status === 200 && response.data.trans) {
            transactionData = response.data.trans;
            setTransactionType('electricity');
           //.log('✅ [Invoice] Electricity transaction loaded:', transactionData);
          }
        } catch (err) {
         //.log('Failed to fetch as electricity transaction, trying data...');
        }
      }

      if (!transactionData) {
        // Try to get result checker transaction using backend API
        try {
          const response = await apiClient.get(`/resultchecker/trans/${id}/secure`, {
            headers: {
              'Content-Type': 'application/json',
            }
          });

          if (response.status === 200 && response.data.trans) {
            transactionData = response.data.trans;
            setTransactionType('resultchecker');
           //.log('✅ [Invoice] Result checker transaction loaded:', transactionData);
          }
        } catch (err) {
         //.log('Failed to fetch as result checker transaction, trying data...');
        }
      }

      if (!transactionData) {
        // Try to get recharge card transaction using backend API (fallback)
        try {
          const response = await apiClient.get(`/recharge_card/trans/${id}/secure/sucess`, {
            headers: {
              'Content-Type': 'application/json',
            }
          });

          if (response.status === 200 && response.data.trans) {
            transactionData = response.data.trans;
            // Add PINs from card_map to the transaction data if available
            if (transactionData && response.data.card_map && response.data.card_map.length > 0) {
              const pins = response.data.card_map.map((card: any) => card.pin);
              (transactionData as any).pin = pins.join(', ');
            }
            setTransactionType('rechargecard');
           //.log('✅ [Invoice] Recharge card transaction loaded (fallback):', transactionData);
          }
        } catch (err) {
         //.log('Failed to fetch as recharge card transaction, trying data card...');
        }
      }

      if (!transactionData) {
        // Try to get data card transaction using backend API (with PINs and serials)
        try {
          const response = await apiClient.get(`/data_card/trans/${id}/secure/sucess`, {
            headers: {
              'Content-Type': 'application/json',
            }
          });

          if (response.status === 200 && response.data.trans) {
            transactionData = response.data.trans;
            // Add PINs and serials from card_map to the transaction data
            if (transactionData && response.data.card_map && response.data.card_map.length > 0) {
              const pins = response.data.card_map.map((card: any) => card.pin);
              const serials = response.data.card_map.map((card: any) => card.serial);
              (transactionData as any).pin = pins.join(', ');
              (transactionData as any).serial = serials.join(', ');
            }
            setTransactionType('datacard');
            // Redirect to success card page
            if (id) {
              navigate(`/dashboard/invoice/${id}/success-data-card`);
              return;
            }
           //.log('✅ [Invoice] Data card transaction loaded with PINs:', transactionData);
          }
        } catch (err) {
         //.log('Failed to fetch as data card transaction, trying data...');
        }
      }

      if (!transactionData) {
        // Try to get data transaction using backend API
        try {
          const response = await apiClient.get(`/data/trans/${id}/secure`, {
            headers: {
              'Content-Type': 'application/json',
            }
          });

          if (response.status === 200 && response.data.trans) {
            transactionData = response.data.trans;
            setTransactionType('data');
           //.log('✅ [Invoice] Data transaction loaded:', transactionData);
          }
        } catch (err) {
         //.log('Failed to fetch as data transaction');
        }
        }

        // Last resort: try deposit / manual funding (Credit ids often arrive with wrong type=data)
        if (!transactionData) {
          const normalizeDeposit = (trans: any): Transaction => ({
            ...trans,
            plan_status: trans.plan_status ?? trans.status,
            plan_date: trans.plan_date ?? trans.date,
          });

          try {
            const response = await apiClient.get(`/deposit/trans/${encodeURIComponent(id as string)}/secure`, {
              headers: { 'Content-Type': 'application/json' },
            });
            if (response.status === 200 && response.data.trans) {
              transactionData = normalizeDeposit(response.data.trans);
              setTransactionType('deposit');
            }
          } catch (err) {
            // ignore
          }

          if (!transactionData) {
            try {
              const response = await apiClient.get(`/manual/trans/${encodeURIComponent(id as string)}/secure`, {
                headers: { 'Content-Type': 'application/json' },
              });
              if (response.status === 200 && response.data.trans) {
                const trans = response.data.trans;
                transactionData = normalizeDeposit({
                  ...trans,
                  type: trans.type || 'Manual Bank Transfer',
                  wallet_type: trans.wallet_type || 'User Wallet',
                  credit_by: trans.credit_by || 'Pending Approval',
                  charges: trans.charges ?? 0,
                  status: trans.status ?? trans.plan_status,
                });
                setTransactionType('deposit');
              }
            } catch (err) {
              // ignore
            }
          }
        }
      }

      if (!transactionData) {
        throw new Error('Transaction not found');
      }

      setTransaction(transactionData);
     //.log('✅ [Invoice] Transaction loaded successfully');
    } catch (err: any) {
     //.error('❌ [Invoice] Failed to load transaction:', err);
      setError(err.message || 'Failed to load transaction details. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Load transaction on component mount
  useEffect(() => {
    loadTransaction();
  }, [id, type, user]);

  // Show loading screen
  if (loading) {
    return <LoadingScreen />;
  }

  if (error || !transaction) {
    return (
      <Container maxWidth={themeStretch ? false : 'lg'}>
        <Box sx={{ py: 4, textAlign: 'center' }}>
          <Typography variant="h4" color="error" gutterBottom>
            {error || 'Transaction not found'}
          </Typography>
          <Button
            variant="contained"
            onClick={() => navigate(-1)}
            sx={{ mt: 2 }}
          >
            Go Back
          </Button>
        </Box>
      </Container>
    );
  }

  const txStatus: FlagValue =
    ((transaction as any).plan_status ?? (transaction as any).status) as FlagValue;

  return (
    <>
      <Helmet>
        <title>
          {general?.app_name ? `${general.app_name} - ${invoiceTitle}` : invoiceTitle}
        </title>
        <style>{`
          @media print {
            .no-print { display: none !important; }
            body { margin: 0; padding: 16px; background: #fff !important; }
            .invoice-content { box-shadow: none !important; border: none !important; }
          }
        `}</style>
      </Helmet>

      <Container
        maxWidth={themeStretch ? false : 'lg'}
        sx={{ px: { xs: 1.5, sm: 2, md: 3 }, pb: { xs: 3, md: 5 } }}
      >
        <Box
          sx={{
            py: { xs: 2, md: 4 },
            maxWidth: { xs: '100%', md: 560 },
            mx: { xs: 0, md: 'auto' },
          }}
        >
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            alignItems={{ xs: 'stretch', md: 'center' }}
            justifyContent="space-between"
            spacing={{ xs: 2, md: 2 }}
            className="no-print"
            sx={{ mb: { xs: 2.5, md: 3 } }}
          >
            <CustomBreadcrumbs
              heading={invoiceTitle}
              links={[
                { name: 'Dashboard', href: PATH_DASHBOARD.root },
                { name: 'Receipt' },
              ]}
              sx={{ mb: 0 }}
            />

            <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap' }}>
              <Button
                variant="outlined"
                size="medium"
                startIcon={<Iconify icon="eva:arrow-back-fill" width={18} />}
                onClick={() => navigate(-1)}
                sx={{
                  textTransform: 'none',
                  fontWeight: 600,
                  borderRadius: 1.5,
                  px: { md: 2.25 },
                }}
              >
                Back
              </Button>
              <Button
                variant="contained"
                size="medium"
                startIcon={<Iconify icon="eva:eye-fill" width={18} />}
                onClick={() => setPreviewOpen(true)}
                sx={{
                  textTransform: 'none',
                  fontWeight: 600,
                  borderRadius: 1.5,
                  px: { md: 2.25 },
                }}
              >
                Preview
              </Button>
              {receiptPdfDocument && (
                <PDFDownloadLink
                  document={receiptPdfDocument}
                  fileName={`${general?.app_name || 'receipt'}-${transaction.transid}.pdf`}
                  style={{ textDecoration: 'none' }}
                >
                  {({ loading: pdfLoading }) => (
                    <Button
                      variant="contained"
                      color="secondary"
                      size="medium"
                      disabled={pdfLoading}
                      startIcon={
                        pdfLoading ? (
                          <CircularProgress size={16} color="inherit" />
                        ) : (
                          <Iconify icon="eva:download-fill" width={18} />
                        )
                      }
                      sx={{
                        textTransform: 'none',
                        fontWeight: 700,
                        borderRadius: 1.5,
                        px: { md: 2.25 },
                      }}
                    >
                      {pdfLoading ? 'Preparing…' : 'Download'}
                    </Button>
                  )}
                </PDFDownloadLink>
              )}
            </Stack>
          </Stack>

          <Card
            elevation={0}
            className="invoice-content"
            sx={{
              position: 'relative',
              borderRadius: { xs: 3, md: 3.5 },
              border: `1px solid ${alpha(theme.palette.grey[500], 0.14)}`,
              boxShadow: {
                xs: '0 4px 20px rgba(145, 158, 171, 0.16)',
                md: '0 8px 32px rgba(145, 158, 171, 0.18)',
              },
              overflow: 'hidden',
              bgcolor: 'background.paper',
            }}
          >
            {/* Site watermark */}
            <Box
              aria-hidden
              sx={{
                pointerEvents: 'none',
                position: 'absolute',
                inset: 0,
                zIndex: 0,
                overflow: 'hidden',
                opacity: 0.055,
                backgroundImage: `repeating-linear-gradient(
                  -32deg,
                  transparent,
                  transparent 72px,
                  ${alpha(theme.palette.primary.main, 0.9)} 72px,
                  ${alpha(theme.palette.primary.main, 0.9)} 73px
                )`,
              }}
            />
            <Box
              aria-hidden
              sx={{
                pointerEvents: 'none',
                position: 'absolute',
                inset: 0,
                zIndex: 0,
                display: 'flex',
                flexWrap: 'wrap',
                alignContent: 'space-around',
                justifyContent: 'space-around',
                opacity: 0.07,
                transform: 'rotate(-28deg) scale(1.2)',
              }}
            >
              {Array.from({ length: 12 }).map((_, i) => (
                <Typography
                  key={i}
                  sx={{
                    fontWeight: 800,
                    fontSize: { xs: '1.35rem', sm: '1.7rem' },
                    letterSpacing: 2,
                    color: 'primary.main',
                    userSelect: 'none',
                    px: 2,
                    py: 3,
                  }}
                >
                  {(general?.app_name || 'fortuderatelecom').toUpperCase()}
                </Typography>
              ))}
            </Box>

            {/* Header */}
            <Box
              sx={{
                position: 'relative',
                zIndex: 1,
                px: { xs: 2.25, sm: 3, md: 4.5 },
                pt: { xs: 2.5, sm: 3, md: 3.5 },
                pb: { xs: 2, md: 2.5 },
                background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.08)} 0%, ${alpha(
                  theme.palette.secondary.main,
                  0.08
                )} 100%)`,
              }}
            >
              <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={2}>
                <Stack direction="row" alignItems="center" spacing={{ xs: 1.5, md: 2 }}>
                  <Avatar
                    src="/logo/receipt-logo.png"
                    alt={general?.app_name || 'App'}
                    sx={{
                      width: { xs: 52, md: 64 },
                      height: { xs: 52, md: 64 },
                      bgcolor: 'background.paper',
                      border: `2px solid ${alpha(theme.palette.primary.main, 0.2)}`,
                    }}
                  />
                  <Box>
                    <Typography
                      variant="subtitle1"
                      sx={{ fontWeight: 800, lineHeight: 1.2, fontSize: { md: '1.2rem' } }}
                    >
                      {general?.app_name || 'Receipt'}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ fontSize: { md: '0.8125rem' } }}>
                      Transaction Receipt
                    </Typography>
                  </Box>
                </Stack>
                {getStatusChip(txStatus)}
              </Stack>
            </Box>

            {/* Amount highlight */}
            <Box
              sx={{
                position: 'relative',
                zIndex: 1,
                px: { xs: 2.25, sm: 3, md: 4.5 },
                pt: { xs: 2.5, md: 3.25 },
                pb: { xs: 1.5, md: 2.25 },
                textAlign: 'center',
              }}
            >
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, letterSpacing: 0.6 }}>
                Amount
              </Typography>
              <Typography
                sx={{
                  fontWeight: 800,
                  fontSize: { xs: '1.85rem', sm: '2.1rem', md: '2.45rem' },
                  color: 'primary.main',
                  letterSpacing: -0.5,
                  lineHeight: 1.2,
                  mt: 0.25,
                }}
              >
                {formatCurrency(transaction.amount)}
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  mt: { xs: 1, md: 1.25 },
                  fontFamily: 'monospace',
                  fontWeight: 700,
                  color: 'text.secondary',
                  letterSpacing: 0.4,
                  fontSize: { md: '0.9375rem' },
                }}
              >
                {transaction.transid}
              </Typography>
            </Box>

            <Divider sx={{ position: 'relative', zIndex: 1 }} />

            {/* Details */}
            <Box
              sx={{
                position: 'relative',
                zIndex: 1,
                px: { xs: 2.25, sm: 3, md: 4.5 },
                py: { xs: 1.5, md: 2.25 },
              }}
            >
              {transactionType === 'deposit' || isDepositTransaction(transaction) ? (
                <>
                  <DetailRow label="Funding Type" value={(transaction as any).type} />
                  <DetailRow label="Wallet" value={(transaction as any).wallet_type} />
                  {(transaction as any).charges !== undefined && (transaction as any).charges !== null ? (
                    <DetailRow label="Charges" value={formatCurrency((transaction as any).charges)} />
                  ) : null}
                  <DetailRow label="Old Balance" value={formatCurrency(transaction.oldbal)} />
                  <DetailRow label="New Balance" value={formatCurrency(transaction.newbal)} />
                  <DetailRow
                    label="Date"
                    value={formatDate((transaction as any).plan_date || (transaction as any).date)}
                  />
                </>
              ) : (
                <>
              <DetailRow
                label={
                  isCableTransaction(transaction)
                    ? 'Provider'
                    : isElectricityTransaction(transaction)
                    ? 'Disco'
                    : isBulkSmsTransaction(transaction)
                    ? 'Sender Name'
                    : isResultCheckerTransaction(transaction)
                    ? 'Exam Name'
                    : 'Network'
                }
                value={
                  isCableTransaction(transaction)
                    ? transaction.cable_name
                    : isElectricityTransaction(transaction)
                    ? transaction.disco_name
                    : isBulkSmsTransaction(transaction)
                    ? transaction.sender_name
                    : isResultCheckerTransaction(transaction)
                    ? transaction.exam_name
                    : (transaction as any).network
                }
              />

              <DetailRow
                label={
                  isCableTransaction(transaction)
                    ? 'Plan'
                    : isElectricityTransaction(transaction)
                    ? 'Meter Type'
                    : isBulkSmsTransaction(transaction)
                    ? 'Message'
                    : isResultCheckerTransaction(transaction)
                    ? 'Quantity'
                    : isRechargeCardTransaction(transaction)
                    ? 'Plan Type'
                    : 'Network Type'
                }
                value={
                  isCableTransaction(transaction)
                    ? transaction.cable_plan
                    : isElectricityTransaction(transaction)
                    ? transaction.meter_type
                    : isBulkSmsTransaction(transaction)
                    ? transaction.message
                    : isResultCheckerTransaction(transaction)
                    ? `${transaction.quantity} PIN(s)`
                    : isRechargeCardTransaction(transaction)
                    ? transaction.plan_type
                    : (transaction as any).network_type
                }
              />

              {(isDataTransaction(transaction) || isRechargeCardTransaction(transaction)) && (
                <DetailRow label="Plan Name" value={(transaction as any).plan_name} />
              )}

              {isResultCheckerTransaction(transaction) && (
                <DetailRow label="Purchase Code" value={transaction.purchase_code || 'N/A'} />
              )}

              {!isResultCheckerTransaction(transaction) && (
                <DetailRow
                  label={
                    transactionType === 'datacard'
                      ? 'Data Card PIN'
                      : transactionType === 'rechargecard'
                      ? 'Recharge PIN'
                      : isCableTransaction(transaction)
                      ? 'IUC Number'
                      : isElectricityTransaction(transaction)
                      ? 'Meter Number'
                      : isBulkSmsTransaction(transaction)
                      ? 'Phone Numbers'
                      : 'Phone Number'
                  }
                  value={
                    transactionType === 'datacard' ? (
                      <Box
                        component="span"
                        sx={{
                          fontFamily: 'monospace',
                          color: 'primary.main',
                          letterSpacing: 1,
                        }}
                      >
                        {(transaction as any).pin}
                      </Box>
                    ) : transactionType === 'rechargecard' ? (
                      <Box
                        component="span"
                        sx={{
                          fontFamily: 'monospace',
                          color: 'primary.main',
                          letterSpacing: 1,
                        }}
                      >
                        {(transaction as any).pin || (transaction as RechargeCardTransaction).load_pin}
                      </Box>
                    ) : isCableTransaction(transaction) ? (
                      transaction.iuc
                    ) : isElectricityTransaction(transaction) ? (
                      transaction.meter_number
                    ) : isBulkSmsTransaction(transaction) ? (
                      transaction.numbers
                    ) : (
                      formatPhoneNumber((transaction as any).plan_phone)
                    )
                  }
                />
              )}

              {transactionType === 'datacard' && (
                <DetailRow label="Serial Number" value={(transaction as any).serial || 'N/A'} />
              )}

              <DetailRow label="Old Balance" value={formatCurrency(transaction.oldbal)} />
              <DetailRow label="New Balance" value={formatCurrency(transaction.newbal)} />

              {isAirtimeTransaction(transaction) && transaction.discount ? (
                <>
                  <DetailRow
                    label="Amount Paid"
                    value={formatCurrency(transaction.discount)}
                  />
                  {airtimeHistoryApi.getSavingsFromTransaction(
                    transaction.amount,
                    transaction.discount
                  ) > 0 ? (
                    <DetailRow
                      label="You Saved"
                      value={
                        <Box component="span" sx={{ color: 'success.main' }}>
                          {formatCurrency(
                            airtimeHistoryApi.getSavingsFromTransaction(
                              transaction.amount,
                              transaction.discount
                            )
                          )}
                        </Box>
                      }
                    />
                  ) : null}
                </>
              ) : null}

              {isDataCardTransaction(transaction) && (
                <>
                  <DetailRow label="Card Name" value={(transaction as any).card_name} />
                  <DetailRow
                    label="Quantity"
                    value={`${(transaction as any).quantity} Card${
                      (transaction as any).quantity > 1 ? 's' : ''
                    }`}
                  />
                  <DetailRow label="Plan Type" value={(transaction as any).plan_type} />
                </>
              )}

              {isRechargeCardTransaction(transaction) && (
                <>
                  <DetailRow label="Card Name" value={transaction.card_name} />
                  <DetailRow
                    label="Quantity"
                    value={`${transaction.quantity} Card${transaction.quantity > 1 ? 's' : ''}`}
                  />
                </>
              )}

              {isDataTransaction(transaction) && (
                <DetailRow label="Wallet" value={transaction.wallet} />
              )}

              {!isResultCheckerTransaction(transaction) && (
                <DetailRow label="System" value={(transaction as any).system} />
              )}

              <DetailRow label="Purchase Date" value={formatDate((transaction as any).plan_date)} />
                </>
              )}
            </Box>

            {/* Helpful instructions */}
            {(transactionType === 'datacard' || transactionType === 'rechargecard') && (
              <>
                <Divider sx={{ position: 'relative', zIndex: 1 }} />
                <Box sx={{ position: 'relative', zIndex: 1, px: { xs: 2.25, sm: 3, md: 4.5 }, py: { xs: 2, md: 2.5 } }}>
                  {transactionType === 'datacard' && (
                    <Stack spacing={1.5}>
                      <Box
                        sx={{
                          p: 1.75,
                          borderRadius: 2,
                          bgcolor: alpha(theme.palette.info.main, 0.08),
                          border: `1px solid ${alpha(theme.palette.info.main, 0.2)}`,
                        }}
                      >
                        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                          How to Load
                        </Typography>
                        <Typography variant="body2" sx={{ mt: 0.5 }}>
                          {(transaction as any).load_pin}
                        </Typography>
                      </Box>
                      <Box
                        sx={{
                          p: 1.75,
                          borderRadius: 2,
                          bgcolor: alpha(theme.palette.info.main, 0.08),
                          border: `1px solid ${alpha(theme.palette.info.main, 0.2)}`,
                        }}
                      >
                        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                          Check Balance
                        </Typography>
                        <Typography variant="body2" sx={{ mt: 0.5 }}>
                          {(transaction as any).check_balance}
                        </Typography>
                      </Box>
                    </Stack>
                  )}

                  {transactionType === 'rechargecard' && (
                    <Box
                      sx={{
                        p: 1.75,
                        borderRadius: 2,
                        bgcolor: alpha(theme.palette.info.main, 0.08),
                        border: `1px solid ${alpha(theme.palette.info.main, 0.2)}`,
                      }}
                    >
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                        How to Load
                      </Typography>
                      <Typography variant="body2" sx={{ mt: 0.5 }}>
                        {(transaction as RechargeCardTransaction).load_pin}
                      </Typography>
                    </Box>
                  )}
                </Box>
              </>
            )}

            <Divider sx={{ position: 'relative', zIndex: 1 }} />

            <Box sx={{ position: 'relative', zIndex: 1, px: { xs: 2.25, sm: 3, md: 4.5 }, py: { xs: 2.25, md: 3 }, textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                Thank you for using {general?.app_name || 'our'} services.
              </Typography>
              {general?.app_phone && (
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.75 }}>
                  Support WhatsApp: {general.app_phone}
                </Typography>
              )}
            </Box>
          </Card>
        </Box>
      </Container>

      <Dialog fullScreen open={previewOpen} onClose={() => setPreviewOpen(false)}>
        <Box
          sx={{
            height: '100vh',
            display: 'flex',
            flexDirection: 'column',
            bgcolor: '#525659',
          }}
        >
          <DialogActions
            sx={{
              flexShrink: 0,
              zIndex: 9,
              px: 2,
              py: 1.25,
              justifyContent: 'space-between',
              boxShadow: (t) => t.customShadows.z8,
              bgcolor: 'background.paper',
            }}
          >
            <Typography variant="subtitle1" sx={{ fontWeight: 700, pl: 1 }}>
              Receipt Preview
            </Typography>
            <Stack direction="row" spacing={1} alignItems="center">
              {receiptPdfDocument && (
                <PDFDownloadLink
                  document={receiptPdfDocument}
                  fileName={`${general?.app_name || 'receipt'}-${transaction.transid}.pdf`}
                  style={{ textDecoration: 'none' }}
                >
                  {({ loading: pdfLoading }) => (
                    <Button
                      variant="contained"
                      color="secondary"
                      size="small"
                      disabled={pdfLoading}
                      startIcon={
                        pdfLoading ? (
                          <CircularProgress size={16} color="inherit" />
                        ) : (
                          <Iconify icon="eva:download-fill" width={18} />
                        )
                      }
                      sx={{ textTransform: 'none', fontWeight: 700 }}
                    >
                      Download PDF
                    </Button>
                  )}
                </PDFDownloadLink>
              )}
              <Tooltip title="Close">
                <IconButton color="inherit" onClick={() => setPreviewOpen(false)}>
                  <Iconify icon="eva:close-fill" />
                </IconButton>
              </Tooltip>
            </Stack>
          </DialogActions>

          <Box
            sx={{
              flex: 1,
              minHeight: 0,
              overflow: 'auto',
              py: { xs: 2, md: 4 },
              px: 2,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'flex-start',
            }}
          >
            <Box
              sx={{
                width: '100%',
                maxWidth: 480,
                position: 'relative',
                bgcolor: 'background.paper',
                borderRadius: 2,
                boxShadow: '0 8px 32px rgba(0,0,0,0.28)',
                overflow: 'hidden',
                mb: 4,
              }}
            >
              {/* Watermark */}
              <Box
                aria-hidden
                sx={{
                  pointerEvents: 'none',
                  position: 'absolute',
                  inset: 0,
                  zIndex: 0,
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignContent: 'space-around',
                  justifyContent: 'space-around',
                  opacity: 0.06,
                  transform: 'rotate(-28deg) scale(1.15)',
                }}
              >
                {Array.from({ length: 10 }).map((_, i) => (
                  <Typography
                    key={i}
                    sx={{
                      fontWeight: 800,
                      fontSize: '1.35rem',
                      letterSpacing: 2,
                      color: 'primary.main',
                      userSelect: 'none',
                      px: 1.5,
                      py: 2.5,
                    }}
                  >
                    {(general?.app_name || 'fortuderatelecom').toUpperCase()}
                  </Typography>
                ))}
              </Box>

              {/* Cracked stamp */}
              <Box
                aria-hidden
                sx={{
                  pointerEvents: 'none',
                  position: 'absolute',
                  right: 28,
                  top: 118,
                  zIndex: 2,
                  width: 112,
                  height: 112,
                  transform: 'rotate(-14deg)',
                  opacity: 0.9,
                }}
              >
                <Box
                  component="svg"
                  viewBox="0 0 160 160"
                  sx={{ width: '100%', height: '100%', display: 'block' }}
                >
                  <circle
                    cx="80"
                    cy="80"
                    r="68"
                    fill="none"
                    stroke={
                      isTxSuccess(txStatus)
                        ? theme.palette.success.main
                        : isTxProcessing(txStatus)
                        ? theme.palette.warning.main
                        : isTxFail(txStatus)
                        ? theme.palette.error.main
                        : theme.palette.grey[500]
                    }
                    strokeWidth="5.2"
                    strokeDasharray="58 10 42 14 50 12 36 16"
                  />
                  <circle
                    cx="80"
                    cy="80"
                    r="48"
                    fill="none"
                    stroke={
                      isTxSuccess(txStatus)
                        ? theme.palette.success.main
                        : isTxProcessing(txStatus)
                        ? theme.palette.warning.main
                        : isTxFail(txStatus)
                        ? theme.palette.error.main
                        : theme.palette.grey[500]
                    }
                    strokeWidth="2.8"
                    strokeDasharray="40 8 30 11 36 9 24 10"
                  />
                </Box>
                <Box
                  sx={{
                    position: 'absolute',
                    inset: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: isTxSuccess(txStatus)
                      ? 'success.main'
                      : isTxProcessing(txStatus)
                      ? 'warning.dark'
                      : isTxFail(txStatus)
                      ? 'error.main'
                      : 'text.secondary',
                    px: 1.5,
                    textAlign: 'center',
                  }}
                >
                  <Typography sx={{ fontSize: 8, fontWeight: 800, letterSpacing: 1.6 }}>
                    OFFICIAL
                  </Typography>
                  <Typography sx={{ fontSize: 11, fontWeight: 800, letterSpacing: 1, mt: 0.25 }}>
                    {(general?.app_name || 'fortuderatelecom').toUpperCase().slice(0, 10)}
                  </Typography>
                  <Box
                    sx={{
                      width: 40,
                      height: 1.5,
                      bgcolor: 'currentColor',
                      my: 0.5,
                      opacity: 0.75,
                    }}
                  />
                  <Typography sx={{ fontSize: 8, fontWeight: 800, letterSpacing: 1 }}>
                    {getStatusText(txStatus).toUpperCase().slice(0, 12)}
                  </Typography>
                  <Typography sx={{ fontSize: 7, fontWeight: 700, letterSpacing: 1, mt: 0.35, opacity: 0.88 }}>
                    VERIFIED
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ position: 'relative', zIndex: 1, p: 2.75 }}>
                <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2.5 }}>
                  <Stack direction="row" alignItems="center" spacing={1.25}>
                    <Avatar
                      src="/logo/receipt-logo.png"
                      alt={general?.app_name || 'App'}
                      sx={{ width: 56, height: 56 }}
                    />
                    <Box>
                      <Typography sx={{ fontWeight: 800, fontSize: '1rem', lineHeight: 1.2 }}>
                        {general?.app_name || 'Receipt'}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {invoiceTitle}
                      </Typography>
                    </Box>
                  </Stack>
                  {getStatusChip(txStatus)}
                </Stack>

                <Box sx={{ textAlign: 'center', mb: 2.5 }}>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                    Amount
                  </Typography>
                  <Typography sx={{ fontWeight: 800, fontSize: '1.75rem', color: 'primary.main', mt: 0.25 }}>
                    {formatCurrency(transaction.amount)}
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{ mt: 0.75, fontFamily: 'monospace', fontWeight: 700, color: 'text.secondary' }}
                  >
                    {transaction.transid}
                  </Typography>
                </Box>

                <Typography sx={{ fontWeight: 800, fontSize: '0.85rem', mb: 1, color: 'primary.main' }}>
                  Transaction Details
                </Typography>
                {receiptRows.map((row) => (
                  <Stack
                    key={`${row.label}-${row.value}`}
                    direction="row"
                    justifyContent="space-between"
                    spacing={2}
                    sx={{ py: 1, borderBottom: '1px solid', borderColor: 'divider' }}
                  >
                    <Typography variant="body2" color="text.secondary">
                      {row.label}
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700, textAlign: 'right', maxWidth: '60%' }}>
                      {row.value}
                    </Typography>
                  </Stack>
                ))}

                <Box sx={{ textAlign: 'center', mt: 3 }}>
                  <Typography variant="body2" color="text.secondary">
                    Thank you for using {general?.app_name || 'our'} services.
                  </Typography>
                  {(general?.app_phone || general?.app_whatsapp) && (
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.75 }}>
                      Support WhatsApp: {general?.app_phone || general?.app_whatsapp}
                    </Typography>
                  )}
                </Box>
              </Box>
            </Box>
          </Box>
        </Box>
      </Dialog>
    </>
  );

}
