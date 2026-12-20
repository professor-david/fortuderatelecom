import { ReactNode, RefObject } from 'react';
// @mui
import {
  Box,
  Card,
  Container,
  Divider,
  Stack,
  Typography,
  Avatar,
  alpha,
  useTheme,
} from '@mui/material';
// components
import CardToolbar from './CardToolbar';
import CardDisplay, { buildHowToLoad } from './CardDisplay';

// ----------------------------------------------------------------------

type Detail = { label: string; value: ReactNode };

type CardItem = { pin: string; serial: string };

type TransactionLike = {
  transid: string;
  network: string;
  plan_name?: string;
  plan_type?: string;
  amount: number | string;
  oldbal: number | string;
  newbal: number | string;
  plan_date: string;
  card_name?: string;
  quantity?: number;
  system?: string;
  load_pin?: string;
  check_balance?: string;
  plan_status?: any;
};

type Props = {
  heading: string;
  appName: string;
  printRef: RefObject<HTMLDivElement>;
  pdfDocument?: React.ReactElement;
  fileName?: string;
  statusChip: ReactNode;
  transaction: TransactionLike;
  cardMap: CardItem[];
  transactionType: 'rechargecard' | 'datacard';
  details: Detail[];
  formatCurrency: (amount: number | string) => string;
  formatDate: (dateString: string) => string;
  getNetworkLogo: (network: string) => string;
  supportPhone?: string;
  emptyCardsMessage?: string;
};

function DetailRow({ label, value }: Detail) {
  if (value === undefined || value === null || value === '') return null;
  return (
    <Stack
      direction="row"
      justifyContent="space-between"
      spacing={2}
      sx={{ py: 1.1, borderBottom: '1px solid', borderColor: 'divider' }}
    >
      <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
        {label}
      </Typography>
      <Typography variant="body2" sx={{ fontWeight: 700, textAlign: 'right', maxWidth: '62%' }}>
        {value}
      </Typography>
    </Stack>
  );
}

export default function CardSuccessLayout({
  heading,
  appName,
  printRef,
  pdfDocument,
  fileName,
  statusChip,
  transaction,
  cardMap,
  transactionType,
  details,
  formatCurrency,
  formatDate,
  getNetworkLogo,
  supportPhone,
  emptyCardsMessage = 'No card details available yet. PINs and serials may still be processing.',
}: Props) {
  const theme = useTheme();
  const firstHowToLoad = buildHowToLoad(transaction.load_pin, cardMap[0]?.pin);

  return (
    <Container
      maxWidth="lg"
      sx={{ px: { xs: 1.5, sm: 2, md: 3 }, pb: { xs: 3, md: 5 }, py: { xs: 2, md: 4 } }}
    >
      <Box
        sx={{
          maxWidth: { xs: '100%', md: 560 },
          mx: { xs: 0, md: 'auto' },
        }}
      >
        <CardToolbar
          heading={heading}
          appName={appName}
          fileName={fileName}
          pdfDocument={pdfDocument}
          previewContent={
            <Card
              elevation={0}
              sx={{
                position: 'relative',
                overflow: 'hidden',
                borderRadius: 2,
                bgcolor: 'background.paper',
              }}
            >
              <ReceiptBody
                appName={appName}
                theme={theme}
                statusChip={statusChip}
                transaction={transaction}
                transactionType={transactionType}
                details={details}
                formatCurrency={formatCurrency}
                cardMap={cardMap}
                printRef={printRef}
                getNetworkLogo={getNetworkLogo}
                firstHowToLoad={firstHowToLoad}
                supportPhone={supportPhone}
                emptyCardsMessage={emptyCardsMessage}
                compact
              />
            </Card>
          }
        />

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
          <ReceiptBody
            appName={appName}
            theme={theme}
            statusChip={statusChip}
            transaction={transaction}
            transactionType={transactionType}
            details={details}
            formatCurrency={formatCurrency}
            cardMap={cardMap}
            printRef={printRef}
            getNetworkLogo={getNetworkLogo}
            firstHowToLoad={firstHowToLoad}
            supportPhone={supportPhone}
            emptyCardsMessage={emptyCardsMessage}
          />
        </Card>
      </Box>

      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { margin: 0; padding: 16px; background: #fff !important; }
          .invoice-content { box-shadow: none !important; border: none !important; }
        }
      `}</style>
    </Container>
  );
}

function ReceiptBody({
  appName,
  theme,
  statusChip,
  transaction,
  transactionType,
  details,
  formatCurrency,
  cardMap,
  printRef,
  getNetworkLogo,
  firstHowToLoad,
  supportPhone,
  emptyCardsMessage,
  compact = false,
}: {
  appName: string;
  theme: any;
  statusChip: ReactNode;
  transaction: TransactionLike;
  transactionType: 'rechargecard' | 'datacard';
  details: Detail[];
  formatCurrency: (amount: number | string) => string;
  cardMap: CardItem[];
  printRef?: RefObject<HTMLDivElement>;
  getNetworkLogo: (network: string) => string;
  firstHowToLoad: string | null;
  supportPhone?: string;
  emptyCardsMessage: string;
  compact?: boolean;
}) {
  return (
    <>
      {/* Diagonal line watermark */}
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
      {/* Brand text watermark */}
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
            {appName.toUpperCase()}
          </Typography>
        ))}
      </Box>

      {/* Header — primary + gold secondary */}
      <Box
        sx={{
          position: 'relative',
          zIndex: 1,
          px: { xs: 2.25, sm: 3, md: 4.5 },
          pt: { xs: 2.5, sm: 3, md: 3.5 },
          pb: { xs: 2, md: 2.5 },
          background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.08)} 0%, ${alpha(
            theme.palette.secondary.main,
            0.12
          )} 100%)`,
        }}
      >
        <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={2}>
          <Stack direction="row" alignItems="center" spacing={{ xs: 1.5, md: 2 }}>
            <Avatar
              src="/logo/receipt-logo.png"
              alt={appName}
              sx={{
                width: { xs: 52, md: 64 },
                height: { xs: 52, md: 64 },
                bgcolor: 'background.paper',
                border: `2px solid ${alpha(theme.palette.secondary.main, 0.45)}`,
              }}
            />
            <Box>
              <Typography
                variant="subtitle1"
                sx={{ fontWeight: 800, lineHeight: 1.2, fontSize: { md: '1.2rem' } }}
              >
                {appName}
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ fontSize: { md: '0.8125rem' } }}>
                {transactionType === 'datacard' ? 'Data Card Receipt' : 'Recharge Card Receipt'}
              </Typography>
            </Box>
          </Stack>
          {statusChip}
        </Stack>
      </Box>

      {/* Amount */}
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
          Amount Paid
        </Typography>
        <Typography
          sx={{
            fontWeight: 800,
            fontSize: { xs: '1.85rem', sm: '2.1rem', md: '2.45rem' },
            color: 'secondary.main',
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

      <Box
        sx={{
          position: 'relative',
          zIndex: 1,
          px: { xs: 2.25, sm: 3, md: 4.5 },
          py: { xs: 1.5, md: 2.25 },
        }}
      >
        {details.map((row) => (
          <DetailRow key={row.label} label={row.label} value={row.value} />
        ))}
      </Box>

      <Divider sx={{ position: 'relative', zIndex: 1 }} />

      <Box
        sx={{
          position: 'relative',
          zIndex: 1,
          px: { xs: 2.25, sm: 3, md: 4.5 },
          py: { xs: 2.25, md: 3 },
          bgcolor: alpha(theme.palette.grey[500], 0.03),
        }}
      >
        <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 1.5 }}>
          {cardMap.length > 1 ? `Your Cards (${cardMap.length})` : 'Your Card'}
        </Typography>

        <Box
          ref={compact ? undefined : printRef}
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            maxWidth: 300,
          }}
        >
          {cardMap.length > 0 ? (
            cardMap.map((card, index) => (
              <CardDisplay
                key={`${card.pin}-${card.serial}-${index}`}
                card={card}
                transaction={transaction as any}
                transactionType={transactionType}
                appName={appName}
                getNetworkLogo={getNetworkLogo}
              />
            ))
          ) : (
            <Box
              sx={{
                p: 3,
                width: '100%',
                textAlign: 'center',
                borderRadius: 2,
                border: `1px dashed ${alpha(theme.palette.grey[500], 0.28)}`,
                bgcolor: 'background.paper',
              }}
            >
              <Typography variant="body2" color="text.secondary">
                {emptyCardsMessage}
              </Typography>
            </Box>
          )}
        </Box>
      </Box>

      {firstHowToLoad && (
        <>
          <Divider sx={{ position: 'relative', zIndex: 1 }} />
          <Box
            sx={{
              position: 'relative',
              zIndex: 1,
              px: { xs: 2.25, sm: 3, md: 4.5 },
              py: { xs: 2, md: 2.5 },
            }}
          >
            <Box
              sx={{
                p: 1.75,
                borderRadius: 2,
                bgcolor: alpha(theme.palette.secondary.main, 0.1),
                border: `1px solid ${alpha(theme.palette.secondary.main, 0.28)}`,
              }}
            >
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                How to Load
              </Typography>
              <Typography variant="body2" sx={{ mt: 0.5, fontWeight: 700, wordBreak: 'break-all' }}>
                {firstHowToLoad.replace(/^How to load:\s*/i, '')}
              </Typography>
            </Box>
          </Box>
        </>
      )}

      <Divider sx={{ position: 'relative', zIndex: 1 }} />

      <Box
        sx={{
          position: 'relative',
          zIndex: 1,
          px: { xs: 2.25, sm: 3, md: 4.5 },
          py: { xs: 2.25, md: 3 },
          textAlign: 'center',
        }}
      >
        <Typography variant="body2" color="text.secondary">
          Thank you for using {appName} services.
        </Typography>
        {supportPhone && (
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.75 }}>
            Support WhatsApp: {supportPhone}
          </Typography>
        )}
      </Box>
    </>
  );
}

export type { Detail as CardSuccessDetail };
