// routes
import { PATH_DASHBOARD } from '../../../routes/paths';
// components
import Label from '../../../components/label';
import Iconify from '../../../components/iconify';
import SvgColor from '../../../components/svg-color';

// SVG imports
import adexHome from '../../../assets/icons/adex_home.svg';
import adexData from '../../../assets/icons/adex_data.svg';
import adexPhone from '../../../assets/icons/adex_phone.svg';
import adexCable from '../../../assets/icons/adex_cable.svg';
import fundIcon from '../../../assets/icons/fund.svg';
import walletIcon from '../../../assets/icons/wallet.svg';
import transIcon from '../../../assets/icons/trans.svg';
import transactionIcon from '../../../assets/icons/transaction.svg';
import priceIcon from '../../../assets/icons/price.svg';
import settingIcon from '../../../assets/icons/setting.svg';
import icAnalytics from '../../../assets/icons/ic_analytics.svg';
import icDashboard from '../../../assets/icons/ic_dashboard.svg';
import Phone from '../../../assets/icons/phone.svg';
import calIcon from '../../../assets/icons/calculator.svg';

// ----------------------------------------------------------------------

const icon = (name: string) => (
  <SvgColor src={`/assets/icons/navbar/${name}.svg`} sx={{ width: 1, height: 1 }} />
);

const svgIcon = (src: string) => (
  <SvgColor src={src} sx={{ width: 1, height: 1 }} />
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
  analytics: svgIcon(icAnalytics),
  dashboard: svgIcon(icDashboard),
};

const navConfig = [
  // GENERAL
  // ----------------------------------------------------------------------
  {
    subheader: 'general',
    items: [
      {
        title: 'Dashboard',
        path: PATH_DASHBOARD.general.app,
        icon: svgIcon(adexHome)
      },
      {
        title: 'buy data',
        path: PATH_DASHBOARD.vtu.data,
        icon: svgIcon(adexData)
      },
      {
        title: 'buy airtime',
        path: PATH_DASHBOARD.vtu.airtime,
        icon: svgIcon(adexPhone)
      },
      {
        title: 'buy cable',
        path: PATH_DASHBOARD.vtu.cable,
        icon: svgIcon(adexCable)
      },

      // {
      //   title: 'buy electricity',
      //   path: PATH_DASHBOARD.vtu.electricity,
      //   icon: <Iconify icon="material-symbols:lightbulb" sx={{ width: 1, height: 1 }} />
      // },


      {
        title: 'fund wallet',
        path: PATH_DASHBOARD.user.fundWallet,
        icon: svgIcon(fundIcon)
      },
      {
        title: 'calculator',
        path: PATH_DASHBOARD.general.calculator,
        icon: svgIcon(calIcon)
      },

      {
        title: 'pricing',
        path: PATH_DASHBOARD.general.pricing,
        icon: svgIcon(priceIcon)
      },
    ],
  },


  // {
  //   items: [
  //     {
  //     },
  //     {
  //     }
  //   ],
  // },







  // MANAGEMENT
  // ----------------------------------------------------------------------
  {
    subheader: 'MANAGEMENT',




    items: [
      // TRANSACTION HISTORY
      {
        title: 'Transaction',
        path: "#",
        icon: svgIcon(transactionIcon),
        children: [
          { title: 'Transaction Summary', path: PATH_DASHBOARD.general.transactionSummary },
          { title: 'Deposit History', path: PATH_DASHBOARD.general.depositHistory },
          { title: 'Manual Funding History', path: PATH_DASHBOARD.general.manualFundingHistory },
          { title: 'Data History', path: PATH_DASHBOARD.data.history },
          { title: 'Airtime History', path: PATH_DASHBOARD.airtime.history},
          { title: 'Data Card History', path: PATH_DASHBOARD.dataCard.history },
          { title: 'Cable History', path: PATH_DASHBOARD.cable.history },
          { title: 'Electricity History', path: PATH_DASHBOARD.electricity.history },
          { title: 'Bulk SMS History', path: PATH_DASHBOARD.bulkSms.history },
          { title: 'Result Checker History', path: PATH_DASHBOARD.general.resultCheckerHistory },
          { title: 'Recharge Card History', path: PATH_DASHBOARD.rechargeCard.history },
          { title: 'Airtime to Cash History', path: PATH_DASHBOARD.airtimeToCash.history },
          { title: 'Stock History', path: PATH_DASHBOARD.stock.history },
        ],
      },
      {
        title: 'Setting',
        path: PATH_DASHBOARD.user.account,
        icon: svgIcon(settingIcon),
      },
     
      {
        title: 'APP',
        path: PATH_DASHBOARD.general.device,
        icon: svgIcon(Phone)
      },
      {
        title: 'Stock Wallet',
        path: PATH_DASHBOARD.general.stock,
        icon: svgIcon(walletIcon)
      },
    ],
  },
];




//   // DEMO MENU STATES
//   {
//     subheader: 'Other cases',
//     items: [
//       {
//         // default roles : All roles can see this entry.
//         // roles: ['user'] Only users can see this item.
//         // roles: ['admin'] Only admin can see this item.
//         // roles: ['admin', 'manager'] Only admin/manager can see this item.
//         // Reference from 'src/guards/RoleBasedGuard'.
//         title: 'item_by_roles',
//         path: PATH_DASHBOARD.permissionDenied,
//         icon: ICONS.lock,
//         roles: ['admin'],
//         caption: 'only_admin_can_see_this_item',
//       },
//       {
//         title: 'menu_level',
//         path: '#/dashboard/menu_level',
//         icon: ICONS.menuItem,
//       },
//       {
//         title: 'File manager',
//         path: PATH_DASHBOARD.fileManager,
//         icon: ICONS.folder,
//       },
//     ],
//   },
// ];

export default navConfig;
