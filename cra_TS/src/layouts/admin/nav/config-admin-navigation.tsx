// routes
import { PATH_ADMIN, PATH_DASHBOARD } from '../../../routes/paths';
// components
import Iconify from '../../../components/iconify';
import SvgColor from '../../../components/svg-color';

// ----------------------------------------------------------------------

const icon = (name: string) => (
  <SvgColor src={`/assets/icons/navbar/${name}.svg`} sx={{ width: 1, height: 1 }} />
);

const ICONS = {
  blog: icon('ic_blog'),
  cart: icon('ic_cart'),
  chat: icon('ic_chat'),
  mail: icon('ic_mail'),
  user: icon('ic_user'),
  file: icon('ic_file'),
  lock: icon('ic_lock'),
  label: icon('ic_label'),
  blank: icon('ic_blank'),
  kanban: icon('ic_kanban'),
  folder: icon('ic_folder'),
  banking: icon('ic_banking'),
  booking: icon('ic_booking'),
  invoice: icon('ic_invoice'),
  calendar: icon('ic_calendar'),
  disabled: icon('ic_disabled'),
  external: icon('ic_external'),
  menuItem: icon('ic_menu_item'),
  ecommerce: icon('ic_ecommerce'),
  analytics: icon('ic_analytics'),
  dashboard: icon('ic_dashboard'),
};

const adminNavConfig = [
  // ADMIN DASHBOARD
  // ----------------------------------------------------------------------
  {
    subheader: 'Admin Dashboard',
    items: [
      {
        title: 'Admin Dashboard',
        path: "#",
        icon: <Iconify icon="material-symbols:dashboard" sx={{ width: 1, height: 1 }} />,
        children: [
          { title: 'Admin Overview', path: PATH_ADMIN.root, },
          { title: 'Back to App', path: PATH_DASHBOARD.root, }
        ],
      },
    ],
  },


  // USER MANAGEMENT
  // ----------------------------------------------------------------------
  {
    subheader: 'User Management',
    items: [
      {
        title: 'User Management',
        path: "#",
        icon: <Iconify icon="material-symbols:group" sx={{ width: 1, height: 1 }} />,
        children: [
          { title: 'Users', path: PATH_ADMIN.users },
          { title: 'Upgrade User', path: PATH_ADMIN.upgradeUser },
          { title: 'Credit/Debit User', path: PATH_ADMIN.wallet.creditDebit },
          { title: 'Banned Numbers', path: PATH_ADMIN.bannedNumbers },
          { title: 'Automated Bank Accounts', path: PATH_ADMIN.automatedBankAccounts },
          { title: 'User Bank Accounts', path: PATH_ADMIN.userBankAccounts },
          { title: 'Allow Stock', path: PATH_ADMIN.stockSummary },
          { title: 'User Requests', path: PATH_ADMIN.userRequests },
        ],
      },
    ],
  },

   // TRANSACTIONS
  // ----------------------------------------------------------------------
  {
    subheader: 'Transactions',
    items: [
      {
        title: 'Transaction History',
        path: "#",
        icon: <Iconify icon="material-symbols:credit-card" sx={{ width: 1, height: 1 }} />,
        children: [
          { title: 'All Transactions', path: PATH_ADMIN.transactions },
          { title: 'Data Transactions', path: PATH_ADMIN.dataTransactions },
          { title: 'Airtime Transactions', path: PATH_ADMIN.airtimeTransactions },
          {title: 'Funding History', path: PATH_ADMIN.fundingHistory},
          // { title: 'WhatsApp Messages', path: PATH_ADMIN.whatsappMessages },
          {title: 'Manual Funding Requests', path: PATH_ADMIN.manualFundingHistory},
          {title: 'Admin Funding', path: PATH_ADMIN.adminFunding},
          { title: 'Referral Withdrawals', path: PATH_ADMIN.referralWithdrawal },
          { title: 'Referral Commission Txns', path: PATH_ADMIN.referralCommissionTransactions },
          { title: 'Cable Transactions', path: PATH_ADMIN.cableTransactions },
          { title: 'Bill Transactions', path: PATH_ADMIN.billTransactions },
          { title: 'Result Transactions', path: PATH_ADMIN.resultTransactions },
          { title: 'Bulk SMS Transactions', path: PATH_ADMIN.bulkSmsTransactions },
          { title: 'Airtime to Cash Transactions', path: PATH_ADMIN.airtimeCashTransactions },
          { title: 'Data Card Transactions', path: PATH_ADMIN.dataCardTransactions },
          { title: 'Recharge Card Transactions', path: PATH_ADMIN.rechargeCardTransactions },
          { title: 'Stock Transactions', path: PATH_ADMIN.stockTransactions },
          { title: 'Analytics', path: PATH_ADMIN.analytics },
          { title: 'Transaction Calculator', path: PATH_ADMIN.transactionCalculator },
          { title: 'Generate Receipt', path: PATH_ADMIN.generateReceipt },
        ],
      },
    ],
  },

   // PLANS MANAGEMENT
  // ----------------------------------------------------------------------
  {
    subheader: 'Plans Management',
    items: [
      {
        title: 'Service Plans',
        path: "#",
        icon: <Iconify icon="material-symbols:data-usage" sx={{ width: 1, height: 1 }} />,
        children: [
          { title: 'Data Plans', path: PATH_ADMIN.dataPlans },

          // { title: 'Data Failover', path: PATH_ADMIN.dataFailover },

          { title: 'Data Card Plans', path: PATH_ADMIN.dataCardPlans },
          { title: 'Recharge Card Plans', path: PATH_ADMIN.rechargeCardPlans },
          { title: 'Cable Plans', path: PATH_ADMIN.cablePlans },
          { title: 'Bill Plans', path: PATH_ADMIN.billPlans },
        ],
      },
    ],
  },

  // DUMPS MANAGEMENT
  // ----------------------------------------------------------------------
  {
    subheader: 'Dumps Management',
    items: [
      {
        title: 'Store Card ',
        path: "#",
        icon: <Iconify icon="material-symbols:inventory" sx={{ width: 1, height: 1 }} />,
        children: [
          { title: 'Store Data Card', path: PATH_ADMIN.storeDataCard },
          { title: 'Store Recharge Card', path: PATH_ADMIN.storeRechargeCard },
        ],
      },
    ],
  },

  // SERVICE LOCK MANAGEMENT
  // ----------------------------------------------------------------------
  {
    subheader: 'Service Lock Management',
    items: [
      {
        title: 'Service Locks',
        path: "#",
        icon: <Iconify icon="material-symbols:lock" sx={{ width: 1, height: 1 }} />,
        children: [
          { title: 'Airtime Lock', path: PATH_ADMIN.airtimeLock },
          { title: 'Data Lock', path: PATH_ADMIN.dataLock },
          { title: 'Cable Lock', path: PATH_ADMIN.cableLock },
          { title: 'Result Checker Lock', path: PATH_ADMIN.resultLock },
          { title: 'Data Card Lock', path: PATH_ADMIN.dataCardLock },
          { title: 'Recharge Card Lock', path: PATH_ADMIN.rechargeCardLock },
          { title: 'Other Lock', path: PATH_ADMIN.otherLock },
        ],
      },
    ],
  },


  // SERVICE SELECTION MANAGEMENT
  // ----------------------------------------------------------------------
  {
    subheader: 'Service Selection Management',
    items: [
      {
        title: 'Service Selection',
        path: "#",
        icon: <Iconify icon="eva:radio-fill" />,
        children: [
          { title: 'Airtime Selection Management', path: PATH_ADMIN.airtimeSelManagement },
          { title: 'Data Selection Management', path: PATH_ADMIN.dataSelManagement },
          // { title: 'Data Plan API Routing', path: PATH_ADMIN.dataPlanApiRouting },
          { title: 'Data Card Selection Management', path: PATH_ADMIN.dataCardSelManagement },
          { title: 'Recharge Card Selection Management', path: PATH_ADMIN.rechargeCardSelManagement },
          { title: 'Cable Selection Management', path: PATH_ADMIN.cableSelManagement },
          { title: 'Bill Selection Management', path: PATH_ADMIN.billSelManagement },
          { title: 'Bulk SMS Selection Management', path: PATH_ADMIN.bulksmsSelManagement },
          { title: 'Result Selection Management', path: PATH_ADMIN.resultSelManagement },
        ],
      },
    ],
  },



    // API MANAGEMENT
  // ----------------------------------------------------------------------
  {
    subheader: 'API Management',
    items: [
      {
        title: 'API Configuration',
        path: "#",
        icon: <Iconify icon="eva:shield-fill" />,
        children: [
          { title: 'ADEX API Management', path: PATH_ADMIN.adexApiManagement },
          { title: 'MSORG API Management', path: PATH_ADMIN.msorgApiManagement },
          { title: 'Free API Management', path: PATH_ADMIN.freeApiManagement },
          { title: 'Virus API Management', path: PATH_ADMIN.virusApiManagement },
          { title: 'Other Api Management', path: PATH_ADMIN.otherApiManagement },
          { title: 'API Balance Management', path: PATH_ADMIN.apiBalanceManagement },
          { title: 'API URLs Management', path: PATH_ADMIN.apiUrlsManagement },
        ],
      },
    ],
  },


  // SYSTEM SETTINGS
  // ----------------------------------------------------------------------
  {
    subheader: 'System Settings',
    items: [
      {
        title: 'System Configuration',
        path: "#",
        icon: <Iconify icon="material-symbols:settings" sx={{ width: 1, height: 1 }} />,
        children: [
          { title: 'System Information', path: `${PATH_ADMIN.root}/system-info` },

          { title: 'Welcome Message', path: PATH_ADMIN.welcomeMessage },
          { title: 'Feature Image', path: `${PATH_ADMIN.root}/feature-image` },
          { title: 'Payment Key', path: PATH_ADMIN.paymentKey },
        ],
      },
    ],
  },



  // CHARGES & DISCOUNTS
  // ----------------------------------------------------------------------
  {
    subheader: 'Charges & Discounts',
    items: [
      {
        title: 'Charges & Discounts',
        path: "#",
        icon: <Iconify icon="material-symbols:percent" sx={{ width: 1, height: 1 }} />,
        children: [
          { title: 'Airtime Discount', path: PATH_ADMIN.airtimeDiscount },
          { title: 'Cable Charges', path: PATH_ADMIN.cableCharges },
          { title: 'Bill Charges', path: PATH_ADMIN.billCharges },
          { title: 'Airtime 2 Cash', path: PATH_ADMIN.cashDiscount },
          { title: 'Result Charges', path: PATH_ADMIN.resultCharges },
          { title: 'Other Charges', path: PATH_ADMIN.otherCharges },
          { title: 'Referral Commission', path: PATH_ADMIN.commissionManagement },
        ],
      },
    ],
  },
  // notification sending
  {
    subheader: 'Notification Sending',
    items: [
      {
        title: 'Notification Sender',
        path: "#",
        icon: <Iconify icon="eva:message-circle-fill" sx={{ width: 1, height: 1 }} />,
        children: [
          { title: 'Gmail Notification', path: PATH_ADMIN.gmailNotification },
          { title: 'System Notification', path: PATH_ADMIN.systemNotification },
          { title: 'Bulksms Notification', path: PATH_ADMIN.bulksmsNotification },
          { title: 'Push Notification (FCM)', path: PATH_ADMIN.pushNotification },
        ],
      },
    ],
  },









  // SMM TRANSACTIONS
  // ----------------------------------------------------------------------
  // {
  //   subheader: 'Social Media Marketing',
  //   items: [
  //     {
  //       title: 'SMM Transactions',
  //       path: "#",
  //       icon: <Iconify icon="eva:video-fill" />,
  //       children: [
  //       ],
  //     },
  //   ],
  // },
];

export default adminNavConfig;
