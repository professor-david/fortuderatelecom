

export type FlagValue = string | number | boolean | null | undefined;

/** Normalize any backend flag/status to a trimmed string (or ''). */
export function toFlagString(value: FlagValue): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'boolean') return value ? '1' : '0';
  return String(value).trim();
}

/** True when value is on/enabled: 1, "1", true. */
export function isOn(value: FlagValue): boolean {
  const v = toFlagString(value);
  return v === '1' || v.toLowerCase() === 'true';
}

/** True when value is off/disabled: 0, "0", false, empty. */
export function isOff(value: FlagValue): boolean {
  const v = toFlagString(value);
  return v === '' || v === '0' || v.toLowerCase() === 'false';
}

/** @deprecated Prefer `isOn` — kept for existing call sites. */
export const isServiceFlagOn = isOn;

// —— Transaction / plan status (plan_status) ——

export const TX_STATUS = {
  PROCESSING: '0',
  SUCCESS: '1',
  FAIL: '2',
} as const;

export type TxStatusCode = (typeof TX_STATUS)[keyof typeof TX_STATUS];
export type TxStatusFilter = TxStatusCode | -1 | '-1' | 'ALL' | 'all';

/** Normalize plan_status / purchase outcome to 0 | 1 | 2. */
export function toTxStatusString(value: FlagValue, defaultValue = '0'): string {
  const v = toFlagString(value);
  if (v === '0' || v === '1' || v === '2') return v;
  const lower = v.toLowerCase();
  if (['success', 'successful', 'approved', 'completed'].includes(lower)) return '1';
  if (['fail', 'failed', 'declined', 'error'].includes(lower)) return '2';
  if (['process', 'processing', 'pending'].includes(lower)) return '0';
  return defaultValue;
}

export function isTxSuccess(status: FlagValue): boolean {
  return toTxStatusString(status) === TX_STATUS.SUCCESS;
}

export function isTxProcessing(status: FlagValue): boolean {
  return toTxStatusString(status) === TX_STATUS.PROCESSING;
}

export function isTxFail(status: FlagValue): boolean {
  return toTxStatusString(status) === TX_STATUS.FAIL;
}

export function matchesStatus(status: FlagValue, expected: FlagValue): boolean {
  return toFlagString(status) === toFlagString(expected);
}

export function getTxStatusLabel(status: FlagValue): string {
  if (isTxSuccess(status)) return 'Successful';
  if (isTxFail(status)) return 'Failed';
  return 'Processing';
}

export type TxStatusColor = 'success' | 'warning' | 'error' | 'default';

export function getTxStatusColor(status: FlagValue): TxStatusColor {
  if (isTxSuccess(status)) return 'success';
  if (isTxFail(status)) return 'error';
  if (isTxProcessing(status)) return 'warning';
  return 'default';
}

export const USER_HISTORY_STATUS_TABS = [
  { value: 'all', label: 'All' },
  { value: '1', label: 'Successful' },
  { value: '0', label: 'Processing' },
  { value: '2', label: 'Failed' },
] as const;

/**
 * Convert mixed frontend/backend transaction filters to API param.
 * `-1`, `"-1"`, empty values, and `ALL` map to `ALL`.
 */
export function toTxStatusParam(status?: FlagValue): string {
  const value = toFlagString(status);

  if (value === '' || value === '-1' || value.toUpperCase() === 'ALL') {
    return 'ALL';
  }

  return value;
}

/** Count items whose status field matches expected (handles string/number). */
export function countByStatus<T>(
  items: T[],
  getStatus: (item: T) => FlagValue,
  expected: FlagValue
): number {
  return items.filter((item) => matchesStatus(getStatus(item), expected)).length;
}
