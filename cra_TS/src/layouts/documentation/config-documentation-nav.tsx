// components
import Iconify from '../../components/iconify';
import SvgColor from '../../components/svg-color';
// assets
import adexCable from '../../assets/icons/adex_cable.svg';

// ----------------------------------------------------------------------

// Solid fill icons (match electricity SvgColor look — not duotone)
const navIcon = (icon: string) => (
  <Iconify
    icon={icon}
    sx={{
      width: 1,
      height: 1,
      color: 'inherit',
      display: 'inline-flex',
      '& path, & g': { fill: 'currentColor' },
    }}
  />
);

const svgNavIcon = (src: string) => (
  <SvgColor src={src} sx={{ width: 1, height: 1, color: 'inherit' }} />
);

const navConfig = [
  {
    subheader: 'API documentation',
    items: [
      {
        title: 'Home',
        path: '/documentation',
        exact: true,
        icon: navIcon('solar:key-bold'),
      },
      {
        title: 'Data Vending',
        path: '/documentation/data',
        icon: navIcon('solar:wi-fi-router-bold'),
      },
      {
        title: 'Airtime Vending',
        path: '/documentation/airtime',
        icon: navIcon('solar:smartphone-bold'),
      },
      {
        title: 'Cable Sub Vending',
        path: '/documentation/cable',
        icon: navIcon('solar:tv-bold'),
      },
      {
        title: 'Bill Vending',
        path: '/documentation/electricity',
        icon: svgNavIcon(adexCable),
      },
      {
        title: 'Exam Vending',
        path: '/documentation/result-checker',
        icon: navIcon('solar:diploma-verified-bold'),
      },
      {
        title: 'Bulksms Vending',
        path: '/documentation/bulk-sms',
        icon: navIcon('solar:chat-round-dots-bold'),
      },
      {
        title: 'Verify IUC',
        path: '/documentation/iuc-verification',
        icon: navIcon('solar:shield-check-bold'),
      },
      {
        title: 'Verify METER',
        path: '/documentation/meter-verification',
        icon: navIcon('solar:electric-refueling-bold'),
      },
      {
        title: 'Data Card',
        path: '/documentation/data-card',
        icon: navIcon('solar:card-bold'),
      },
      {
        title: 'Recharge Card',
        path: '/documentation/recharge-card',
        icon: navIcon('solar:card-transfer-bold'),
      },
      {
        title: 'Transaction Status',
        path: '/documentation/transaction-status',
        icon: navIcon('solar:magnifer-bold'),
      },
      {
        title: 'Webhook',
        path: '/documentation/webhook',
        icon: navIcon('solar:link-round-bold'),
      },
    ],
  },
];

export default navConfig;
