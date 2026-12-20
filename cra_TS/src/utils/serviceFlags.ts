/**
 * Re-export shared status helpers.
 * Prefer importing from `src/constants/statusFlags`.
 */
export {
  toFlagString,
  isOn,
  isOff,
  isServiceFlagOn,
  TX_STATUS,
  isTxSuccess,
  isTxProcessing,
  isTxFail,
  matchesStatus,
  countByStatus,
} from '../constants/statusFlags';

export type { FlagValue, TxStatusCode } from '../constants/statusFlags';
