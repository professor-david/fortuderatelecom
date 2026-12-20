export type PushRouteTemplate = {
  /** Must match Flutter `parametersBuilderMap` key */
  initialPageName: string;
  /** Friendly label for admin UI */
  label: string;
  /** Optional quick-fill data keys */
  templateData?: Record<string, any>;
  /** Short hint for required fields */
  note?: string;
};

// IMPORTANT: keep in sync with Flutter: app/lib/backend/push_notifications/push_notifications_handler.dart
export const PUSH_ROUTE_TEMPLATES: PushRouteTemplate[] = [
  { initialPageName: 'home', label: 'Home' },
  { initialPageName: 'data', label: 'Data' },
  { initialPageName: 'airtime', label: 'Airtime' },
  { initialPageName: 'bills', label: 'Bills' },
  { initialPageName: 'electricity', label: 'Electricity' },
 // { initialPageName: 'betting', label: 'Betting' },
 // { initialPageName: 'cards', label: 'Cards' },
  { initialPageName: 'topup', label: 'Top Up' },
 // { initialPageName: 'paid', label: 'Paid' },
  { initialPageName: 'history', label: 'History' },
  { initialPageName: 'wallets', label: 'Wallets' },
  { initialPageName: 'settings', label: 'Settings' },
  { initialPageName: 'profile', label: 'Profile' },
  { initialPageName: 'changepin', label: 'Change PIN' },
  { initialPageName: 'lockscreen', label: 'Lock screen' },
  { initialPageName: 'education', label: 'Education' },
 // { initialPageName: 'news', label: 'News list' },

  {
    initialPageName: 'transactionDetail',
    label: 'Transaction Detail',
    templateData: { initialPageName: 'transactionDetail', transid: 'APP_FUNDING_XXXX' },
    note: 'Requires transid (or transaction_id / trx).',
  },
  // {
  //   initialPageName: 'transfer',
  //   label: 'Transfer',
  //   templateData: { initialPageName: 'transfer', ids: '123' },
  //   note: 'Optional: ids',
  // },
  // {
  //   initialPageName: 'fullnews',
  //   label: 'Full News (details)',
  //   templateData: { initialPageName: 'fullnews', title: 'Title', body: 'Body', cover: '', postid: '' },
  //   note: 'Optional: title/body/cover/postid',
  // },

  // Other internal routes (kept available)
  { initialPageName: 'register', label: 'Register' },
  { initialPageName: 'login', label: 'Login' },
  { initialPageName: 'forgotternpassword', label: 'Forgot password' },
 // { initialPageName: 'mypayid', label: 'My Pay ID' },
  {
    initialPageName: 'transactionhistory',
    label: 'Transaction History (detail)',
    templateData: { initialPageName: 'transactionhistory', amount: '', type: '', time: '', towho: '', date: '', trx: '' },
    note: 'Optional: amount/type/time/towho/date/trx (+ others).',
  },
 // { initialPageName: 'load', label: 'Load' },
 // { initialPageName: 'carder', label: 'Carder' },
 // { initialPageName: 'daska', label: 'Daska' },
];

