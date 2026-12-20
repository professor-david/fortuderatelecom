import { Suspense, lazy, ElementType } from 'react';
// components
import LoadingScreen from '../components/loading-screen';

// ----------------------------------------------------------------------

const Loadable = (Component: ElementType) => (props: any) =>
  (
    <Suspense fallback={<LoadingScreen />}>
      <Component {...props} />
    </Suspense>
  );

// ----------------------------------------------------------------------

// AUTH
export const LoginPage = Loadable(lazy(() => import('../pages/auth/login')));
export const RegisterPage = Loadable(lazy(() => import('../pages/auth/register')));
export const VerifyCodePage = Loadable(lazy(() => import('../pages/auth/verify')));
export const NewPasswordPage = Loadable(lazy(() => import('../pages/auth/new-password')));
export const ResetPasswordPage = Loadable(lazy(() => import('../pages/auth/reset-password')));

// DASHBOARD: GENERAL
export const GeneralAppPage = Loadable(lazy(() => import('../pages/dashboard/app')));

// DASHBOARD: VTU SERVICES  
export const DataPage = Loadable(lazy(() => import('../pages/dashboard/data')));
export const AirtimePage = Loadable(lazy(() => import('../pages/dashboard/airtime')));
export const CablePage = Loadable(lazy(() => import('../pages/dashboard/cable')));
export const ElectricityPage = Loadable(lazy(() => import('../pages/dashboard/electricity')));
export const DataCardPage = Loadable(lazy(() => import('../pages/dashboard/data-card')));
export const BulkSmsPage = Loadable(lazy(() => import('../pages/dashboard/bulk-sms')));
export const BonusToWalletPage = Loadable(lazy(() => import('../pages/dashboard/bonus-to-wallet')));
export const ExamPage = Loadable(lazy(() => import('../pages/dashboard/exam')));

// DASHBOARD: VTU HISTORY
export const DataHistoryPage = Loadable(lazy(() => import('../pages/dashboard/data-history')));
export const AirtimeHistoryPage = Loadable(lazy(() => import('../pages/dashboard/airtime-history')));
export const CableHistoryPage = Loadable(lazy(() => import('../pages/dashboard/cable-history')));
export const ElectricityHistoryPage = Loadable(lazy(() => import('../pages/dashboard/electricity-history')));
export const DataCardHistoryPage = Loadable(lazy(() => import('../pages/dashboard/data-card-history')));
export const BulkSmsHistoryPage = Loadable(lazy(() => import('../pages/dashboard/bulk-sms-history')));
export const ResultCheckerHistoryPage = Loadable(lazy(() => import('../pages/dashboard/result-checker-history')));

// DASHBOARD: SMM SERVICES

// DASHBOARD: TRANSACTIONS & FINANCE
export const TransactionSummaryPage = Loadable(lazy(() => import('../pages/dashboard/transaction-summary')));
export const TransactionHistoryPage = Loadable(lazy(() => import('../pages/dashboard/transaction-history')));
export const DepositHistoryPage = Loadable(lazy(() => import('../pages/dashboard/deposit-history')));
export const ManualFundingHistoryPage = Loadable(lazy(() => import('../pages/dashboard/manual-funding-history')));
export const InvoicePage = Loadable(lazy(() => import('../pages/dashboard/invoice')));
export const DashboardPricingPage = Loadable(lazy(() => import('../pages/dashboard/pricing')));

// DASHBOARD: USER MANAGEMENT
export const UserProfilePage = Loadable(lazy(() => import('../pages/dashboard/user/account')));
export const UserCardsPage = Loadable(lazy(() => import('../pages/dashboard/user/account')));
export const UserListPage = Loadable(lazy(() => import('../pages/dashboard/user/account')));
export const UserAccountPage = Loadable(lazy(() => import('../pages/dashboard/user/account')));
export const UserCreatePage = Loadable(lazy(() => import('../pages/dashboard/user/new')));
export const UserEditPage = Loadable(lazy(() => import('../pages/dashboard/user/account')));
export const FundWalletPage = Loadable(lazy(() => import('../pages/dashboard/user/fund-wallet')));

// DASHBOARD: SETTINGS & NOTIFICATIONS
export const NotificationsPage = Loadable(lazy(() => import('../pages/dashboard/notifications')));
export const OtherSettingsPage = Loadable(lazy(() => import('../pages/dashboard/other-settings')));

// DASHBOARD: ACCESS CONTROL
export const PermissionDeniedPage = Loadable(lazy(() => import('../pages/dashboard/permission-denied')));

// BLANK PAGE (for placeholders)
export const BlankPage = Loadable(lazy(() => import('../pages/dashboard/app')));

// MAIN
export const Page500 = Loadable(lazy(() => import('../pages/500')));
export const Page403 = Loadable(lazy(() => import('../pages/403')));
export const Page404 = Loadable(lazy(() => import('../pages/404')));
export const HomePage = Loadable(lazy(() => import('../pages/index')));
// export const FaqsPage = Loadable(lazy(() => import('../pages/faqs')));
// export const AboutPage = Loadable(lazy(() => import('../pages/about-us')));
// export const Contact = Loadable(lazy(() => import('../pages/contact-us')));
export const ComingSoonPage = Loadable(lazy(() => import('../pages/coming-soon')));
export const MaintenancePage = Loadable(lazy(() => import('../pages/maintenance')));
export const PrivacyPolicyPage = Loadable(lazy(() => import('../pages/privacy-policy')));
export const TermsConditionsPage = Loadable(lazy(() => import('../pages/terms-conditions')));

