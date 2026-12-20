// react
import { Helmet } from 'react-helmet-async';
import { useState, useEffect, useRef, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
// @mui
import { Box, Typography, Button, Chip, Container } from '@mui/material';
// hooks
import { useSettings } from '../../../../hooks/useSettings';
// services
import { apiClient } from '../../../../services/api-config';
import rechargeCardHistoryApi, { RechargeCardTransaction } from '../../../../services/user/rechargeCardHistory';
import type { FlagValue } from '../../../../constants/statusFlags';
// components
import { PATH_DASHBOARD } from '../../../../routes/paths';
// sections
import { CardPDF, CardSuccessLayout } from '../../../../sections/@dashboard/invoice/card';

// ----------------------------------------------------------------------

const getNetworkLogo = (network: string): string => {
  const networkMap: { [key: string]: string } = {
    MTN: '/img/mtn.png',
    AIRTEL: '/img/airtel.png',
    GLO: '/img/glo.png',
    '9MOBILE': 'https://blezzindoenterprise.com/static/moje/img/advisor-img/9mobile.png',
  };
  return networkMap[network] || '/img/default.png';
};

const formatCurrency = (amount: number | string): string =>
  rechargeCardHistoryApi.formatCurrency(amount);
const formatDate = (dateString: string): string => rechargeCardHistoryApi.formatDate(dateString);

export default function SuccessRechargeCardPage() {
  const navigate = useNavigate();
  const { transid } = useParams<{ transid: string }>();
  const { general } = useSettings();
  const printRef = useRef<HTMLDivElement>(null);
  const [transaction, setTransaction] = useState<RechargeCardTransaction | null>(null);
  const [cardMap, setCardMap] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadTransaction = async () => {
      if (!transid) {
        setError('Transaction ID not provided');
        setLoading(false);
        return;
      }

      try {
        const response = await apiClient.get(`/recharge_card/trans/${transid}/secure/sucess`, {
          headers: { 'Content-Type': 'application/json' },
        });

        if (response.status === 200 && response.data.trans) {
          setTransaction(response.data.trans);
          setCardMap(
            Array.isArray(response.data.card_map) && response.data.card_map.length > 0
              ? response.data.card_map
              : []
          );
        } else {
          setError('Transaction not found');
        }
      } catch (err: any) {
        setError(err?.response?.data?.message || err?.message || 'Failed to load transaction');
      } finally {
        setLoading(false);
      }
    };

    loadTransaction();
  }, [transid]);

  const appName = general?.app_name || 'Fortuderatelecom';

  const pdfDocument = useMemo(() => {
    if (!transaction || cardMap.length === 0) return undefined;
    return (
      <CardPDF
        cards={cardMap}
        transaction={transaction}
        transactionType="rechargecard"
        appName={appName}
        getNetworkLogo={getNetworkLogo}
      />
    );
  }, [transaction, cardMap, appName]);

  if (loading) {
    return (
      <>
        <Helmet>
          <title>Loading...</title>
        </Helmet>
        <Container>
          <Box sx={{ py: 5, textAlign: 'center' }}>
            <Typography variant="h6">Loading receipt...</Typography>
          </Box>
        </Container>
      </>
    );
  }

  if (error || !transaction) {
    return (
      <>
        <Helmet>
          <title>Error</title>
        </Helmet>
        <Container>
          <Box sx={{ py: 5, textAlign: 'center' }}>
            <Typography variant="h6" color="error">
              {error || 'Transaction not found'}
            </Typography>
            <Button onClick={() => navigate(PATH_DASHBOARD.rechargeCard.history)} sx={{ mt: 2 }}>
              Back to History
            </Button>
          </Box>
        </Container>
      </>
    );
  }

  const statusText = rechargeCardHistoryApi.getStatusText(transaction.plan_status as FlagValue);
  const statusColor = rechargeCardHistoryApi.getStatusColor(transaction.plan_status as FlagValue);

  return (
    <>
      <Helmet>
        <title>{appName} - Recharge Card Receipt</title>
      </Helmet>

      <CardSuccessLayout
        heading="Recharge Card Receipt"
        appName={appName}
        printRef={printRef}
        fileName={`${appName.replace(/\s+/g, '-')}-recharge-card-${transaction.transid}.pdf`}
        pdfDocument={pdfDocument}
        statusChip={
          <Chip label={statusText} color={statusColor} size="medium" sx={{ fontWeight: 700 }} />
        }
        transaction={transaction}
        cardMap={cardMap}
        transactionType="rechargecard"
        details={[
          { label: 'Network', value: transaction.network },
          { label: 'Plan Name', value: transaction.plan_name },
          { label: 'Plan Type', value: transaction.plan_type },
          {
            label: 'Quantity',
            value: `${transaction.quantity} Card${Number(transaction.quantity) > 1 ? 's' : ''}`,
          },
          { label: 'Card Name', value: transaction.card_name },
          { label: 'Old Balance', value: formatCurrency(transaction.oldbal) },
          { label: 'New Balance', value: formatCurrency(transaction.newbal) },
          { label: 'System', value: transaction.system },
          { label: 'Purchase Date', value: formatDate(transaction.plan_date) },
        ]}
        formatCurrency={formatCurrency}
        formatDate={formatDate}
        getNetworkLogo={getNetworkLogo}
        supportPhone={general?.app_phone || general?.app_whatsapp}
      />
    </>
  );
}
