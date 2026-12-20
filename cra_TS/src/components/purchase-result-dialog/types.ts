import { ReactNode } from 'react';

export type PurchaseResultType = 'success' | 'error' | 'processing';

export type PurchaseResultDetail = {
  pin?: string;
  serial?: string;
  load_pin?: string;
  check_balance?: string;
  network?: string;
  amount?: string | number;
  quantity?: number;
  quantityLabel?: string; // e.g. "Card" / "Pin"
  transid?: string;
  card_name?: string;
};

export type PurchaseResultDialogProps = {
  open: boolean;
  onClose: () => void;
  type: PurchaseResultType;
  message?: string;
  /** Short line under the title */
  subtitle?: string;
  title?: string;
  details?: PurchaseResultDetail | null;
  /** Format amount for display */
  formatAmount?: (value: string | number) => string;
  /** Show Reset Pin when message indicates invalid transaction pin */
  onResetPin?: () => void;
  /** Optional primary success action (e.g. View Receipt) */
  secondaryAction?: {
    label: string;
    onClick: () => void;
  };
  children?: ReactNode;
};
