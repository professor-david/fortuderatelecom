// react
import { Helmet } from 'react-helmet-async';
import { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
// @mui
import {
  Container,
  Box,
  Typography,
  Button,
  Stack,
  Paper,
  useTheme,
} from '@mui/material';
// react-icons
import { HiPrinter, HiDocumentArrowDown } from 'react-icons/hi2';
// hooks
import { useSettings } from '../../hooks/useSettings';
// services
import { apiClient } from '../../services/api-config';
// ----------------------------------------------------------------------

// Icon wrapper component
const IconWrapper = ({ icon: Icon, size }: { icon: any; size: number }) => {
  return <Icon size={size} />;
};

interface ReceiptCard {
  pin: string;
  serial: string;
  network: string;
  amount: string;
  transid: string;
  loadPin: string;
  cardName: string;
  date: string;
}

// Helper function to get network logo
const getNetworkLogo = (network: string): string => {
  const networkMap: { [key: string]: string } = {
    MTN: '/img/mtn.png',
    AIRTEL: '/img/airtel.png',
    GLO: '/img/glo.png',
    '9MOBILE': 'https://blezzindoenterprise.com/static/moje/img/advisor-img/9mobile.png',
  };
  return networkMap[network] || '/img/default.png';
};

// Helper function to format date
const formatDate = (dateString?: string): string => {
  if (!dateString) {
    const now = new Date();
    return now.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  }
  try {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  } catch {
    return formatDate();
  }
};

// Helper function to format currency
const formatCurrency = (amount: string | number): string => {
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  return `N${numAmount.toFixed(1)}`;
};

export default function RechargeCardReceiptPage() {
  const theme = useTheme();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { general } = useSettings();
  const printRef = useRef<HTMLDivElement>(null);
  const [receiptCards, setReceiptCards] = useState<ReceiptCard[]>([]);

  useEffect(() => {
    const loadReceiptData = async () => {
      // Parse query parameters
      const network = searchParams.get('network') || '';
      const amount = searchParams.get('amount') || '';
      const transid = searchParams.get('transid') || '';
      const loadPin = searchParams.get('load_pin') || searchParams.get('loadPin') || '*311*PIN#';
      const cardName = searchParams.get('card_name') || searchParams.get('cardName') || '';
      const date = searchParams.get('date') || '';

      if (!network || !amount || !transid) {
        // Missing required parameters, redirect back
        navigate('/dashboard/recharge-card');
        return;
      }

      // Try to fetch PINs and serials from backend (like invoice page does)
      let pins: string[] = [];
      let serials: string[] = [];

      try {
        const response = await apiClient.get(`/recharge_card/trans/${transid}/secure/sucess`, {
          headers: {
            'Content-Type': 'application/json',
          }
        });

        if (response.status === 200 && response.data.card_map && response.data.card_map.length > 0) {
          // Extract PINs and serials from card_map
          pins = response.data.card_map.map((card: any) => card.pin).filter((p: string) => p);
          serials = response.data.card_map.map((card: any) => card.serial).filter((s: string) => s);
        }
      } catch (error) {
        // If API call fails, try to use query parameters as fallback
        const pin = searchParams.get('pin') || '';
        const serial = searchParams.get('serial') || '';
        pins = pin ? pin.split(',').map((p) => p.trim()).filter((p) => p) : [];
        serials = serial ? serial.split(',').map((s) => s.trim()).filter((s) => s) : [];
      }

      // Create receipt cards
      let cards: ReceiptCard[];
      if (pins.length > 0) {
        cards = pins.map((p, index) => ({
          pin: p,
          serial: serials[index] || '',
          network,
          amount,
          transid,
          loadPin,
          cardName,
          date: date || formatDate(),
        }));
      } else {
        // For failed transactions or transactions without PIN
        cards = [{
          pin: '',
          serial: '',
          network,
          amount,
          transid,
          loadPin,
          cardName,
          date: date || formatDate(),
        }];
      }

      setReceiptCards(cards);
    };

    loadReceiptData();
  }, [searchParams, navigate]);

  const handlePrint = () => {
    if (printRef.current) {
      const printContent = printRef.current.innerHTML;
      const originalContent = document.body.innerHTML;
      document.body.innerHTML = printContent;
      window.print();
      document.body.innerHTML = originalContent;
      window.location.reload();
    }
  };

  const handleSave = () => {
    if (printRef.current) {
      const printContent = printRef.current.innerHTML;
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(`
          <!DOCTYPE html>
          <html>
            <head>
              <title>Recharge Card Receipt - ${general?.app_name || 'Fortuderatelecom'}</title>
              <style>
                body {
                  font-family: Arial, sans-serif;
                  margin: 20px;
                  background: white;
                }
                .receipt-container {
                  max-width: 400px;
                  margin: 0 auto;
                }
                .receipt {
                  border: 2px dashed #ccc;
                  padding: 20px;
                  margin-bottom: 30px;
                  background: white;
                  page-break-after: always;
                }
                .receipt-header {
                  text-align: center;
                  font-weight: bold;
                  font-size: 18px;
                  margin-bottom: 15px;
                }
                .receipt-content {
                  font-size: 14px;
                  line-height: 1.8;
                }
                .receipt-logo {
                  text-align: right;
                  margin-top: 10px;
                }
                .receipt-logo img {
                  max-width: 80px;
                  height: auto;
                }
                .receipt-amount {
                  font-weight: bold;
                  font-size: 16px;
                  margin-top: 10px;
                }
                @media print {
                  body {
                    margin: 0;
                  }
                  .receipt {
                    page-break-after: always;
                  }
                }
              </style>
            </head>
            <body>
              ${printContent}
            </body>
          </html>
        `);
        printWindow.document.close();
      }
    }
  };

  if (receiptCards.length === 0) {
    return (
      <>
        <Helmet>
          <title>Loading Receipt...</title>
        </Helmet>
        <Container>
          <Box sx={{ py: 5, textAlign: 'center' }}>
            <Typography variant="h6">Loading receipt...</Typography>
          </Box>
        </Container>
      </>
    );
  }

  const appName = general?.app_name || 'Fortuderatelecom';

  return (
    <>
      <Helmet>
        <title>{appName} - Recharge Card Receipt</title>
      </Helmet>

      <Container maxWidth="md" sx={{ py: 4 }}>
        {/* Action Buttons */}
        <Stack direction="row" spacing={2} sx={{ mb: 4, justifyContent: 'center' }}>
          <Button
            variant="contained"
            color="success"
            startIcon={<IconWrapper icon={HiDocumentArrowDown} size={20} />}
            onClick={handleSave}
            sx={{
              px: 4,
              py: 1.5,
              borderRadius: 2,
              fontWeight: 600,
              textTransform: 'none',
            }}
          >
            SAVE RECEIPT
          </Button>
          <Button
            variant="contained"
            color="primary"
            startIcon={<IconWrapper icon={HiPrinter} size={20} />}
            onClick={handlePrint}
            sx={{
              px: 4,
              py: 1.5,
              borderRadius: 2,
              fontWeight: 600,
              textTransform: 'none',
            }}
          >
            PRINT RECEIPT
          </Button>
        </Stack>

        {/* Receipt Cards */}
        <Box ref={printRef} sx={{ '@media print': { bgcolor: 'white' } }}>
          {receiptCards.map((card, index) => (
            <Paper
              key={index}
              elevation={0}
              sx={{
                border: '2px dashed',
                borderColor: 'grey.300',
                p: 1.5,
                mb: 4,
                maxWidth: 500,
                mx: 'auto',
                bgcolor: 'white',
                '@media print': {
                  border: '2px dashed #ccc',
                  mb: 5,
                  pageBreakAfter: index < receiptCards.length - 1 ? 'always' : 'auto',
                },
              }}
            >
              {/* Receipt Content */}
              <Box sx={{ fontSize: '0.85rem', lineHeight: 1.5 }}>
                {card.cardName && (
                  <Typography variant="body2" sx={{ mb: 0.5, fontWeight: 'bold', textAlign: 'center', fontSize: '0.9rem' }}>
                    {card.cardName}
                  </Typography>
                )}
                <Typography variant="body2" sx={{ mb: 0.3, fontSize: '0.8rem' }}>
                  REF: {card.transid}
                </Typography>
                {card.pin && (
                  <Typography variant="body2" sx={{ mb: 0.2, fontFamily: 'monospace', wordBreak: 'break-all', fontWeight: 'bold', color: 'text.primary', fontSize: '0.85rem' }}>
                    PIN: {card.pin}
                  </Typography>
                )}
                {card.serial && (
                  <Typography variant="body2" sx={{ mb: 0.2, fontFamily: 'monospace', fontSize: '0.8rem' }}>
                    S/N: {card.serial}
                  </Typography>
                )}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 0.2 }}>
                  <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>Date: {card.date}</Typography>
                  <Box sx={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                    <Box
                      component="img"
                      src={getNetworkLogo(card.network)}
                      alt={card.network}
                      sx={{
                        maxWidth: 50,
                        height: 'auto',
                        mb: 0.5,
                      }}
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                    <Typography
                      variant="body2"
                      sx={{
                        fontWeight: 'bold',
                        fontSize: '0.9rem',
                      }}
                    >
                      {formatCurrency(card.amount)}
                    </Typography>
                  </Box>
                </Box>
                {card.pin && card.loadPin && (
                  <Box sx={{ mt: 0.5, pt: 0.5, borderTop: '1px dashed', borderColor: 'grey.300' }}>
                    <Typography variant="body2" sx={{ fontSize: '0.75rem', color: 'text.secondary', textAlign: 'center' }}>
                      How to Load: Dial {card.loadPin.replace('PIN', card.pin)}
                    </Typography>
                  </Box>
                )}
              </Box>
            </Paper>
          ))}
        </Box>

        {/* Back Button */}
        <Box sx={{ textAlign: 'center', mt: 4 }}>
          <Button
            variant="outlined"
            onClick={() => navigate('/dashboard/recharge-card')}
            sx={{
              px: 4,
              py: 1.5,
              borderRadius: 2,
              textTransform: 'none',
            }}
          >
            Back to Recharge Card
          </Button>
        </Box>
      </Container>

      {/* Print Styles */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .print-content, .print-content * {
            visibility: visible;
          }
          .print-content {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          @page {
            margin: 0.5cm;
            size: A4;
          }
        }
      `}</style>
    </>
  );
}

