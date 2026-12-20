// ----------------------------------------------------------------------

function path(root: string, sublink: string) {
  return `${root}${sublink}`;
}

const ROOTS_AUTH = '/auth';
const ROOTS_DASHBOARD = '/dashboard';
const ROOTS_ADMIN = '/secure/protected/mavis_lab/admin';

// ----------------------------------------------------------------------

export const PATH_AUTH = {
  root: ROOTS_AUTH,
  login: path(ROOTS_AUTH, '/login'),
  register: path(ROOTS_AUTH, '/register'),
  loginUnprotected: path(ROOTS_AUTH, '/login-unprotected'),
  registerUnprotected: path(ROOTS_AUTH, '/register-unprotected'),
  verify: path(ROOTS_AUTH, '/verify'),
  resetPassword: path(ROOTS_AUTH, '/reset-password'),
  newPassword: path(ROOTS_AUTH, '/new-password'),
};

export const PATH_PAGE = {
  comingSoon: '/coming-soon',
  maintenance: '/maintenance',
  pricing: '/pricing',
  payment: '/payment',
  about: '/about-us',
  contact: '/contact-us',
  faqs: '/faqs',
  privacyPolicy: '/privacy-policy',
  termsConditions: '/terms-conditions',
  page403: '/403',
  page404: '/404',
  page500: '/500',
  components: '/components',
};

export const PATH_DASHBOARD = {
  root: ROOTS_DASHBOARD,
  // kanban: path(ROOTS_DASHBOARD, '/kanban'),
  // calendar: path(ROOTS_DASHBOARD, '/calendar'),
  permissionDenied: path(ROOTS_DASHBOARD, '/permission-denied'),
  blank: path(ROOTS_DASHBOARD, '/blank'),
  notifications: path(ROOTS_DASHBOARD, '/notifications'),
  general: {
    app: path(ROOTS_DASHBOARD, '/app'),
    device: path(ROOTS_DASHBOARD, '/device'),
    stock: path(ROOTS_DASHBOARD, '/stock'),
    transactionSummary: path(ROOTS_DASHBOARD, '/transaction-summary'),
    transactionHistory: path(ROOTS_DASHBOARD, '/transaction-history'),
    depositHistory: path(ROOTS_DASHBOARD, '/deposit-history'),
    manualFundingHistory: path(ROOTS_DASHBOARD, '/manual-funding-history'),
    resultCheckerHistory: path(ROOTS_DASHBOARD, '/result-checker-history'),
    pricing: path(ROOTS_DASHBOARD, '/pricing'),
    calculator: path(ROOTS_DASHBOARD, '/calculator'),
  },
  mail: {
    root: path(ROOTS_DASHBOARD, '/mail'),
    all: path(ROOTS_DASHBOARD, '/mail/all'),
  },
  


  user: {
    root: path(ROOTS_DASHBOARD, '/user'),
    new: path(ROOTS_DASHBOARD, '/user/new'),
    list: path(ROOTS_DASHBOARD, '/user/list'),
    cards: path(ROOTS_DASHBOARD, '/user/cards'),
    profile: path(ROOTS_DASHBOARD, '/user/profile'),
    account: path(ROOTS_DASHBOARD, '/user/account'),
    fundWallet: path(ROOTS_DASHBOARD, '/user/fund-wallet'),
    kyc: path(ROOTS_DASHBOARD, '/user/kyc'),
    pricing: path(ROOTS_DASHBOARD, '/user/pricing'),
    otherSettings: path(ROOTS_DASHBOARD, '/other-settings'),
    accountUpgrade: path(ROOTS_DASHBOARD, '/account-upgrade'),
    edit: (name: string) => path(ROOTS_DASHBOARD, `/user/${name}/edit`),
    demoEdit: path(ROOTS_DASHBOARD, `/user/reece-chung/edit`),
  },



  
  // VTU Services
  vtu: {
    data: path(ROOTS_DASHBOARD, '/data'),
    transferBonus: path(ROOTS_DASHBOARD, '/bonus-to-wallet'),
    airtime: path(ROOTS_DASHBOARD, '/airtime'),
    dataCard: path(ROOTS_DASHBOARD, '/data-card'),
    rechargeCard: path(ROOTS_DASHBOARD, '/recharge-card'),
    airtimeToCash: path(ROOTS_DASHBOARD, '/airtime-to-cash'),
    resultChecker: path(ROOTS_DASHBOARD, '/result-checker'),
    cable: path(ROOTS_DASHBOARD, '/cable'),
    bulk: path(ROOTS_DASHBOARD, '/bulk-sms'),
    electricity: path(ROOTS_DASHBOARD, '/electricity'),
  },

  // VTU History
  data: {
    history: path(ROOTS_DASHBOARD, '/data-history'),
  },
  airtime: {
    history: path(ROOTS_DASHBOARD, '/airtime-history'),
  },
  cable: {
    history: path(ROOTS_DASHBOARD, '/cable-history'),
  },
  electricity: {
    history: path(ROOTS_DASHBOARD, '/electricity-history'),
  },
  dataCard: {
    history: path(ROOTS_DASHBOARD, '/data-card-history'),
  },
  invoiceCard: {
    successDataCard: (transid: string) => path(ROOTS_DASHBOARD, `/invoice/${transid}/success-data-card`),
  },
  rechargeCard: {
    history: path(ROOTS_DASHBOARD, '/recharge-card-history'),
    receipt: path(ROOTS_DASHBOARD, '/recharge-card-receipt'),
    successRechargeCard: (transid: string) => path(ROOTS_DASHBOARD, `/invoice/${transid}/success-recharge-card`),
  },
  bulkSms: {
    history: path(ROOTS_DASHBOARD, '/bulk-sms-history'),
  },
  airtimeToCash: {
    history: path(ROOTS_DASHBOARD, '/airtime-to-cash-history'),
  },
  stock: {
    history: path(ROOTS_DASHBOARD, '/stock-history'),
  },

  // SMM Services

  // Unified Invoice
  invoice: {
    root: path(ROOTS_DASHBOARD, '/invoice'),
    list: path(ROOTS_DASHBOARD, '/invoice'),
    edit: (id: string) => path(ROOTS_DASHBOARD, `/invoice/${id}/edit`),
  },
};
//admin paths
export const PATH_ADMIN = {
  root: ROOTS_ADMIN,
  users: path(ROOTS_ADMIN, '/users'),
  editUser: (username: string) => path(ROOTS_ADMIN, `/users/edit/${username}`),
  upgradeUser: path(ROOTS_ADMIN, '/upgrade-user'),
  bannedNumbers: path(ROOTS_ADMIN, '/banned-numbers'),
  automatedBankAccounts: path(ROOTS_ADMIN, '/automated-bank-accounts'),
  userBankAccounts: path(ROOTS_ADMIN, '/user-bank-accounts'),
  stockSummary: path(ROOTS_ADMIN, '/stock-summary'),
  wallet: {
    root: path(ROOTS_ADMIN, '/wallet'),
    creditDebit: path(ROOTS_ADMIN, '/wallet/credit-debit'),
  },
  fundingHistory: path(ROOTS_ADMIN, '/funding-history'),
  settings: path(ROOTS_ADMIN, '/settings'),
  analytics: path(ROOTS_ADMIN, '/analytics'),
  transactionCalculator: path(ROOTS_ADMIN, '/transaction-calculator'),
  finance: path(ROOTS_ADMIN, '/finance'),
  security: path(ROOTS_ADMIN, '/security'),
  tools: path(ROOTS_ADMIN, '/tools'),
  paymentKey: path(ROOTS_ADMIN, '/payment-key'),
                airtimeDiscount: path(ROOTS_ADMIN, '/airtime-discount'),
              cableCharges: path(ROOTS_ADMIN, '/cable-charges'),
              billCharges: path(ROOTS_ADMIN, '/bill-charges'),
              cashDiscount: path(ROOTS_ADMIN, '/cash-discount'),
              resultCharges: path(ROOTS_ADMIN, '/result-charges'),
              otherCharges: path(ROOTS_ADMIN, '/other-charges'),
  commissionManagement: path(ROOTS_ADMIN, '/commission-management'),
  referralWithdrawal: path(ROOTS_ADMIN, '/referral-withdrawal'),
  referralCommissionTransactions: path(ROOTS_ADMIN, '/referral-commission-transactions'),
              airtimeLock: path(ROOTS_ADMIN, '/airtime-lock'),
                dataLock: path(ROOTS_ADMIN, '/data-lock'),
              cableLock: path(ROOTS_ADMIN, '/cable-lock'), // Added for Cable Lock
              resultLock: path(ROOTS_ADMIN, '/result-lock'), // Added for Result Lock
  dataCardLock: path(ROOTS_ADMIN, '/data-card-lock'), // Added for Data Card Lock
  rechargeCardLock: path(ROOTS_ADMIN, '/recharge-card-lock'), // Added for Recharge Card Lock
  otherLock: path(ROOTS_ADMIN, '/other-lock'), // Added for Other Lock
  dataPlans: path(ROOTS_ADMIN, '/data-plans'), // Added for Data Plans
  createDataPlan: path(ROOTS_ADMIN, '/create-data-plan'), // Added for Create Data Plan
  editDataPlan: (id: string) => path(ROOTS_ADMIN, `/edit-data-plan/${id}`),
  dataCardPlans: path(ROOTS_ADMIN, '/data-card-plans'), // Added for Data Card Plans
  createDataCardPlan: path(ROOTS_ADMIN, '/create-data-card-plan'), // Added for Create Data Card Plan
  editDataCardPlan: (id: string) => path(ROOTS_ADMIN, `/edit-data-card-plan/${id}`),
  rechargeCardPlans: path(ROOTS_ADMIN, '/recharge-card-plans'), // Added for Recharge Card Plans
  createRechargeCardPlan: path(ROOTS_ADMIN, '/create-recharge-card-plan'), // Added for Create Recharge Card Plan
  editRechargeCardPlan: (id: string) => path(ROOTS_ADMIN, `/edit-recharge-card-plan/${id}`),
  storeRechargeCard: path(ROOTS_ADMIN, '/store-recharge-card'), // Store Recharge Card Inventory Management
  createStoreRechargeCard: path(ROOTS_ADMIN, '/create-store-recharge-card'), // Create Store Recharge Card
  editStoreRechargeCard: (id: string) => path(ROOTS_ADMIN, `/edit-store-recharge-card/${id}`), // Edit Store Recharge Card
  storeDataCard: path(ROOTS_ADMIN, '/store-data-card'), // Store Data Card Inventory Management
  createStoreDataCard: path(ROOTS_ADMIN, '/create-store-data-card'), // Create Store Data Card
  editStoreDataCard: (id: string) => path(ROOTS_ADMIN, `/edit-store-data-card/${id}`), // Edit Store Data Card
  cablePlans: path(ROOTS_ADMIN, '/cable-plans'),
  createCablePlan: path(ROOTS_ADMIN, '/create-cable-plan'),
  editCablePlan: (id: string) => path(ROOTS_ADMIN, `/edit-cable-plan/${id}`), // Added for Edit Data Plan
  billPlans: path(ROOTS_ADMIN, '/bill-plans'),
  createBillPlan: path(ROOTS_ADMIN, '/create-bill-plan'),
  editBillPlan: (id: string) => path(ROOTS_ADMIN, `/edit-bill-plan/${id}`),
  // Admin - ADEX API Management
  adexApiManagement: path(ROOTS_ADMIN, '/adex-api-management'),
  
  // Admin - MSORG API Management
  msorgApiManagement: path(ROOTS_ADMIN, '/msorg-api-management'),
  
  // Admin - Free API Management
  freeApiManagement: path(ROOTS_ADMIN, '/free-api-management'),
  
  // Admin - Virus API Management
  virusApiManagement: path(ROOTS_ADMIN, '/virus-api-management'),
  
  // Admin - Other API Management
  otherApiManagement: path(ROOTS_ADMIN, '/other-api-management'),
  
  // Admin - API Balance Management
  apiBalanceManagement: path(ROOTS_ADMIN, '/api-balance-management'),
  
  // Admin - API URLs Management
  apiUrlsManagement: path(ROOTS_ADMIN, '/api-urls-management'),
  
  // Admin - Airtime Selection Management
  airtimeSelManagement: path(ROOTS_ADMIN, '/airtime-sel-management'),
  
  // Admin - Data Selection Management
  dataSelManagement: path(ROOTS_ADMIN, '/data-sel-management'),
  dataPlanApiRouting: path(ROOTS_ADMIN, '/data-plan-api-routing'),
  dataFailover: path(ROOTS_ADMIN, '/data-failover'),

  // Admin - Data Card Selection Management
  dataCardSelManagement: path(ROOTS_ADMIN, '/data-card-sel-management'),
  rechargeCardSelManagement: path(ROOTS_ADMIN, '/recharge-card-sel-management'),
  
  // Admin - Cable Selection Management
  cableSelManagement: path(ROOTS_ADMIN, '/cable-sel-management'),
  
  // Admin - Bill Selection Management
  billSelManagement: path(ROOTS_ADMIN, '/bill-sel-management'),
  
  // Admin - Bulk SMS Selection Management
  bulksmsSelManagement: path(ROOTS_ADMIN, '/bulksms-sel-management'),
  
  // Admin - Result Selection Management
  resultSelManagement: path(ROOTS_ADMIN, '/result-sel-management'),
  
  
  
  
  
  // Admin - Transactions
  transactions: path(ROOTS_ADMIN, '/transactions'),
  dataTransactions: path(ROOTS_ADMIN, '/data-transactions'),
  airtimeTransactions: path(ROOTS_ADMIN, '/airtime-transactions'),
  cableTransactions: path(ROOTS_ADMIN, '/cable-transactions'),
  billTransactions: path(ROOTS_ADMIN, '/bill-transactions'),
  resultTransactions: path(ROOTS_ADMIN, '/result-transactions'),
  bulkSmsTransactions: path(ROOTS_ADMIN, '/bulk-sms-transactions'),
  manualFundingHistory: path(ROOTS_ADMIN, '/manual-funding-history'),
  adminFunding: path(ROOTS_ADMIN, '/admin-funding'),
  whatsappMessages: path(ROOTS_ADMIN, '/whatsapp-messages'),

  // Admin - User Requests
  userRequests: path(ROOTS_ADMIN, '/user-requests'),
  airtimeCashTransactions: path(ROOTS_ADMIN, '/airtime-cash-transactions'),
  dataCardTransactions: path(ROOTS_ADMIN, '/data-card-transactions'),
  rechargeCardTransactions: path(ROOTS_ADMIN, '/recharge-card-transactions'),
  stockTransactions: path(ROOTS_ADMIN, '/stock-transactions'),
  generateReceipt: path(ROOTS_ADMIN, '/generate-receipt'),
  
  // Admin - Notification Sender
  gmailNotification: path(ROOTS_ADMIN, '/gmail-notification'),
  systemNotification: path(ROOTS_ADMIN, '/system-notification'),
  bulksmsNotification: path(ROOTS_ADMIN, '/bulksms-notification'),
  pushNotification: path(ROOTS_ADMIN, '/push-notification'),
  
  // Admin - Welcome Message & System
  welcomeMessage: path(ROOTS_ADMIN, '/welcome-message'),
  systemInfo: path(ROOTS_ADMIN, '/system-info'),
  featureImage: path(ROOTS_ADMIN, '/feature-image'),
};








// vtu history (legacy - kept for compatibility)
export const PATH_VTU = {
  root: ROOTS_DASHBOARD,
  data: {
    history: path(ROOTS_DASHBOARD, '/data-history'),
    invoice: path(ROOTS_DASHBOARD, '/data-invoice'),
  },
  airtime: {
    history: path(ROOTS_DASHBOARD, '/airtime-history'),
    invoice: path(ROOTS_DASHBOARD, '/airtime-invoice'),
  },
  cable: {
    history: path(ROOTS_DASHBOARD, '/cable-history'),
    invoice: path(ROOTS_DASHBOARD, '/cable-invoice'),
  },
  electricity: {
    history: path(ROOTS_DASHBOARD, '/electricity-history'),
    invoice: path(ROOTS_DASHBOARD, '/electricity-invoice'),
  },
  bulkSms: {
    history: path(ROOTS_DASHBOARD, '/bulk-sms-history'),
    invoice: path(ROOTS_DASHBOARD, '/bulk-sms-invoice'),
  },

  // Unified invoice for both data and airtime
  invoice: path(ROOTS_DASHBOARD, '/invoice'),
};

export const PATH_DOCS = {
  root: '/documentation',
  changelog: '/documentation/changelog',
};

// External links (template related - can be customized for your project) 
export const PATH_MINIMAL_ON_STORE = '';
export const PATH_FREE_VERSION = '';
export const PATH_FIGMA_PREVIEW = '';
export const PATH_ZONE_ON_STORE = '';

