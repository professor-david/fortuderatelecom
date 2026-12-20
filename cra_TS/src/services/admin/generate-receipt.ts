import { apiClient } from '../api-config';
import type { FlagValue } from '../../constants/statusFlags';

// ----------------------------------------------------------------------

export type ReceiptType =
  | 'data'
  | 'airtime'
  | 'cable'
  | 'bill'
  | 'bulksms'
  | 'exam'
  | 'data_card'
  | 'recharge_card'
  | 'airtime_cash'
  | 'stock_trans'
  | 'bank_transfer'
  | 'deposit';

export interface ReceiptTransaction {
  id: number;
  username: string;
  amount: number | string;
  network?: string;
  network_type?: string;
  plan_name?: string;
  plan_phone?: string;
  plan_date?: string;
  date?: string;
  adex_date?: string;
  plan_status?: FlagValue;
  status?: FlagValue;
  transid: string;
  oldbal?: number | string;
  newbal?: number | string;
  wallet?: string;
  system?: string;
  api_response?: string;
  account_name?: string;
  account_number?: string;
  bank_name?: string;
  reference?: string;
  receipt_url?: string;
  cable_plan?: string;
  cable_name?: string;
  iuc?: string;
  customer_name?: string;
  disco_name?: string;
  meter_number?: string;
  meter_type?: string;
  token?: string;
  message?: string;
  recipients?: string;
  numbers?: string;
  sender_name?: string;
  exam_type?: string;
  exam_name?: string;
  exam_number?: string;
  purchase_code?: string;
  card_type?: string;
  card_name?: string;
  quantity?: number | string;
  phone_number?: string;
  stock_type?: string;
  load_pin?: string;
  pin?: string;
  serial?: string;
  check_balance?: string;
  discount?: number | string;
  type?: string;
  wallet_type?: string;
  table_name?: ReceiptType;
}

export type ReceiptDetailRow = {
  label: string;
  value: string;
  mono?: boolean;
};

export const RECEIPT_TYPES: { value: ReceiptType; label: string }[] = [
  { value: 'data', label: 'Data' },
  { value: 'airtime', label: 'Airtime' },
  { value: 'cable', label: 'Cable TV' },
  { value: 'bill', label: 'Electricity' },
  { value: 'bulksms', label: 'Bulk SMS' },
  { value: 'exam', label: 'Result Checker' },
  { value: 'data_card', label: 'Data Card' },
  { value: 'recharge_card', label: 'Recharge Card' },
  { value: 'airtime_cash', label: 'Airtime to Cash' },
  { value: 'stock_trans', label: 'Stock' },
  { value: 'bank_transfer', label: 'Manual Funding' },
  { value: 'deposit', label: 'Funding' },
];

type TypeLookupConfig = {
  /** Dedicated list endpoint (token already appended by caller). */
  path?: string;
  /** Shared AllTrans endpoint via database_name. */
  databaseName?: string;
  /** Response key that holds the paginated list. */
  listKey: string;
};

const TYPE_LOOKUP: Record<ReceiptType, TypeLookupConfig> = {
  data: { path: '/admin/all/data/trans/by/adex', listKey: 'data_trans' },
  airtime: { path: '/admin/all/airtime/trans/by/adex', listKey: 'airtime_trans' },
  stock_trans: { path: '/admin/all/stock/trans/by/adex', listKey: 'data_trans' },
  deposit: { path: '/admin/all/deposit/trans/by/adex', listKey: 'deposit_trans' },
  cable: { databaseName: 'cable_trans', listKey: 'cable_trans' },
  bill: { databaseName: 'bill_trans', listKey: 'bill_trans' },
  bulksms: { databaseName: 'bulksms_trans', listKey: 'bulksms_trans' },
  exam: { databaseName: 'result_trans', listKey: 'result_trans' },
  data_card: { databaseName: 'data_card_trans', listKey: 'data_card_trans' },
  recharge_card: { databaseName: 'recharge_card', listKey: 'recharge_card' },
  airtime_cash: { databaseName: 'cash_trans', listKey: 'cash_trans' },
  bank_transfer: { databaseName: 'bank_trans', listKey: 'bank_trans' },
};

function pickExactMatch(rows: any[], transid: string): any | null {
  const needle = transid.trim().toLowerCase();
  if (!needle) return null;

  const exact = rows.find((row) => String(row?.transid || '').toLowerCase() === needle);
  if (exact) return exact;

  // Funding / deposit sometimes store ref in alternate columns
  return (
    rows.find((row) =>
      [row?.reference]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase() === needle)
    ) || null
  );
}

function normalizeTransaction(row: any, type: ReceiptType): ReceiptTransaction {
  return {
    ...row,
    table_name: type,
    amount: row.amount ?? row.discount ?? 0,
    plan_date: row.plan_date || row.date || row.adex_date,
    plan_status: row.plan_status ?? row.status,
  };
}

export const receiptService = {
  async findTransaction(transid: string, type: ReceiptType): Promise<ReceiptTransaction> {
    const userToken = localStorage.getItem('accessToken');
    if (!userToken) throw new Error('Authentication required');

    const config = TYPE_LOOKUP[type];
    if (!config) throw new Error('Unsupported transaction type');

    const ref = transid.trim();
    if (!ref) throw new Error('Please enter a transaction reference');

    const params: Record<string, string | number> = {
      search: ref,
      status: 'ALL',
      adex: 25,
      page: 1,
    };

    let response;
    if (config.path) {
      response = await apiClient.get(`${config.path}/${userToken}/secure`, { params });
    } else {
      response = await apiClient.get(`/admin/adex/all/trans/${userToken}/secure`, {
        params: {
          ...params,
          database_name: config.databaseName,
        },
      });
    }

    const list = response.data?.[config.listKey]?.data;
    const rows = Array.isArray(list) ? list : [];
    const match = pickExactMatch(rows, ref);

    if (!match) {
      throw new Error('Transaction not found for the selected type');
    }

    return normalizeTransaction(match, type);
  },

  formatAmount(value: number | string | null | undefined): string {
    const num = typeof value === 'number' ? value : parseFloat(String(value ?? '0'));
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 2,
    }).format(Number.isFinite(num) ? num : 0);
  },

  formatDate(value?: string | null): string {
    if (!value) return '—';
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return value;
    return parsed.toLocaleString('en-NG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  },

  getTypeLabel(tableName?: string): string {
    const found = RECEIPT_TYPES.find((t) => t.value === tableName);
    if (found) return found.label;
    return tableName ? tableName.replace(/_/g, ' ') : 'Transaction';
  },

  buildDetailRows(tx: ReceiptTransaction): ReceiptDetailRow[] {
    const rows: ReceiptDetailRow[] = [{ label: 'Username', value: tx.username || '—' }];

    const push = (label: string, value?: string | number | null, mono?: boolean) => {
      if (value === undefined || value === null || value === '') return;
      rows.push({ label, value: String(value), mono });
    };

    switch (tx.table_name) {
      case 'data':
      case 'airtime':
        push('Network', tx.network);
        push('Network Type', tx.network_type);
        push('Plan', tx.plan_name);
        push('Phone', tx.plan_phone || tx.phone_number, true);
        push('Wallet', tx.wallet);
        break;
      case 'cable':
        push('Provider', tx.cable_name);
        push('Plan', tx.cable_plan);
        push('IUC', tx.iuc, true);
        push('Customer', tx.customer_name);
        break;
      case 'bill':
        push('Disco', tx.disco_name);
        push('Meter Type', tx.meter_type);
        push('Meter Number', tx.meter_number, true);
        push('Customer', tx.customer_name);
        push('Token', tx.token, true);
        break;
      case 'bulksms':
        push('Sender', tx.sender_name);
        push('Message', tx.message);
        push('Recipients', tx.recipients || tx.numbers);
        break;
      case 'exam':
        push('Exam', tx.exam_name || tx.exam_type);
        push('Quantity', tx.quantity);
        push('Purchase Code', tx.purchase_code || tx.exam_number, true);
        break;
      case 'data_card':
      case 'recharge_card':
        push('Network', tx.network);
        push('Card', tx.card_name || tx.card_type || tx.plan_name);
        push('Quantity', tx.quantity);
        push('PIN', tx.pin || tx.load_pin, true);
        push('Serial', tx.serial, true);
        break;
      case 'airtime_cash':
        push('Network', tx.network);
        push('Phone', tx.phone_number || tx.plan_phone, true);
        break;
      case 'stock_trans':
        push('Network', tx.network);
        push('Plan', tx.plan_name);
        push('Phone', tx.plan_phone, true);
        push('Stock Type', tx.stock_type);
        push('Quantity', tx.quantity);
        push('Wallet', tx.wallet);
        break;
      case 'bank_transfer':
        push('Account Name', tx.account_name);
        push('Account Number', tx.account_number, true);
        push('Bank', tx.bank_name);
        push('Reference', tx.reference, true);
        break;
      case 'deposit':
        push('Funding Type', tx.type);
        push('Wallet', tx.wallet_type || tx.wallet);
        push('Reference', tx.reference, true);
        break;
      default:
        push('Network', tx.network);
        push('Plan', tx.plan_name || tx.cable_plan || tx.card_name);
        push('Phone', tx.plan_phone || tx.phone_number, true);
        push('Provider', tx.cable_name || tx.disco_name);
        push('IUC / Meter', tx.iuc || tx.meter_number, true);
        push('Token', tx.token, true);
        push('Message', tx.message);
        break;
    }

    push('System', tx.system);
    if (tx.oldbal !== undefined && tx.oldbal !== null && String(tx.oldbal) !== '') {
      push('Old Balance', this.formatAmount(tx.oldbal));
    }
    if (tx.newbal !== undefined && tx.newbal !== null && String(tx.newbal) !== '') {
      push('New Balance', this.formatAmount(tx.newbal));
    }

    const txDate = tx.plan_date || tx.date || tx.adex_date;
    if (txDate) {
      push('Date', this.formatDate(txDate));
    }

    return rows;
  },
};

export default receiptService;
