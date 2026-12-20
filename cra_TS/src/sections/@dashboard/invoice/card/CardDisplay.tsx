// @mui
import { Box, Typography, Stack } from '@mui/material';
// types
import { RechargeCardTransaction } from '../../../../services/user/rechargeCardHistory';
import { DataCardTransaction } from '../../../../services/user/dataCardHistory';

// ----------------------------------------------------------------------

type CardData = {
  pin: string;
  serial: string;
};

type Props = {
  card: CardData;
  transaction: RechargeCardTransaction | DataCardTransaction;
  transactionType: 'rechargecard' | 'datacard';
  appName: string;
  getNetworkLogo: (network: string) => string;
};

/** Format PIN like 6360-4151-8698-3749 */
export function formatPinGroups(pin: string): string {
  const digits = String(pin || '').replace(/\s+/g, '');
  if (!digits) return '';
  if (digits.includes('-')) return digits;
  return digits.replace(/(.{4})/g, '$1-').replace(/-$/, '');
}

/** Date like 26-09-2024 02:48 PM */
export function formatCardDate(dateString: string): string {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  let hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${dd}-${mm}-${yyyy} ${String(hours).padStart(2, '0')}:${minutes} ${ampm}`;
}

export function formatCardAmount(amount: number | string): string {
  const num =
    typeof amount === 'string' ? parseFloat(amount.replace(/[^\d.]/g, '')) : Number(amount);
  if (!Number.isFinite(num)) return String(amount);
  return `₦${num.toLocaleString('en-NG', { maximumFractionDigits: 0 })}`;
}

/** e.g. *323*1223456# — substitutes PIN into load template */
export function buildHowToLoad(loadPin?: string | null, pin?: string | null): string | null {
  if (!loadPin) return null;
  const rawPin = String(pin || '').replace(/[-\s]/g, '');
  let code = String(loadPin).trim();
  if (rawPin) {
    if (/\(PIN\)/i.test(code)) {
      code = code.replace(/\(PIN\)/gi, rawPin);
    } else if (/\bPIN\b/i.test(code)) {
      code = code.replace(/\bPIN\b/gi, rawPin);
    } else if (!code.includes(rawPin)) {
      // Template without placeholder — append pin before trailing #
      code = code.endsWith('#') ? `${code.slice(0, -1)}${rawPin}#` : `${code}*${rawPin}#`;
    }
  }
  return `How to load: ${code}`;
}

export default function CardDisplay({
  card,
  transaction,
  transactionType,
  appName,
  getNetworkLogo,
}: Props) {
  const loadPin =
    transactionType === 'rechargecard'
      ? (transaction as RechargeCardTransaction).load_pin
      : (transaction as DataCardTransaction).load_pin;

  const qty = Number(transaction.quantity) || 1;
  const totalAmount =
    typeof transaction.amount === 'string'
      ? parseFloat(String(transaction.amount).replace(/[^\d.]/g, ''))
      : Number(transaction.amount);
  const unitAmount = qty > 1 ? totalAmount / qty : totalAmount;
  const howToLoad = buildHowToLoad(loadPin, card.pin);

  return (
    <Box
      data-card-print
      sx={{
        width: '100%',
        maxWidth: 280,
        mb: 1,
        px: 1.25,
        py: 1,
        bgcolor: '#fff',
        color: '#111',
        border: '1.5px dashed #222',
        borderRadius: 0,
        lineHeight: 1.35,
        '@media print': {
          border: '1.5px dashed #000',
          mb: 1.25,
          pageBreakInside: 'avoid',
          bgcolor: '#fff',
        },
      }}
    >
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1}>
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography sx={{ fontSize: '0.78rem', fontWeight: 600, lineHeight: 1.2, color: '#111' }}>
            {transaction.card_name || appName}
          </Typography>
          <Typography sx={{ fontSize: '0.78rem', fontWeight: 700, mt: 0.15, color: '#111' }}>
            {formatCardAmount(unitAmount)}
          </Typography>
        </Box>

        <Box
          component="img"
          src={getNetworkLogo(transaction.network)}
          alt={transaction.network}
          sx={{ width: 42, height: 28, objectFit: 'contain', flexShrink: 0 }}
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = 'none';
          }}
        />
      </Stack>

      {card.pin && (
        <Typography
          sx={{
            mt: 0.6,
            fontSize: '0.95rem',
            fontWeight: 800,
            letterSpacing: 0.2,
            wordBreak: 'break-all',
            color: '#111',
            fontFamily: 'Arial, Helvetica, sans-serif',
          }}
        >
          PIN: {formatPinGroups(card.pin)}
        </Typography>
      )}

      {card.serial && (
        <Typography sx={{ mt: 0.2, fontSize: '0.72rem', color: '#222' }}>
          S/N: {card.serial}
        </Typography>
      )}

      <Typography sx={{ mt: 0.15, fontSize: '0.72rem', color: '#222' }}>
        Date: {formatCardDate(transaction.plan_date)}
      </Typography>

      {howToLoad && (
        <Typography sx={{ mt: 0.45, fontSize: '0.68rem', color: '#333', wordBreak: 'break-all' }}>
          {howToLoad}
        </Typography>
      )}
    </Box>
  );
}
