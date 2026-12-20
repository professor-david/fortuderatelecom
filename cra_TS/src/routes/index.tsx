import { Navigate, useRoutes } from 'react-router-dom';
import { lazy, Suspense } from 'react';
// auth
import AuthGuard from '../auth/AuthGuard';
import GuestGuard from '../auth/GuestGuard';
import AdminGuard from '../auth/AdminGuard';
// layouts
import MainLayout from '../layouts/main';
import SimpleLayout from '../layouts/simple';
import CompactLayout from '../layouts/compact';
import DashboardLayout from '../layouts/dashboard';
import DocumentationLayout from '../layouts/documentation';
import AdminLayout from '../layouts/admin/AdminLayout';
// components
import LoadingScreen from '../components/loading-screen';
// config
import { PATH_AFTER_LOGIN } from '../config-global';

// Lazy load auth pages
const LoginPage = lazy(() => import('../pages/auth/login'));
const RegisterPage = lazy(() => import('../pages/auth/register'));
const VerifyCodePage = lazy(() => import('../pages/auth/verify'));
const NewPasswordPage = lazy(() => import('../pages/auth/new-password'));
const ResetPasswordPage = lazy(() => import('../pages/auth/reset-password'));

// Dashboard pages
const GeneralAppPage = lazy(() => import('../pages/dashboard/app'));
const DevicePage = lazy(() => import('../pages/dashboard/device'));
const StockPage = lazy(() => import('../pages/dashboard/stock'));
const UserCreatePage = lazy(() => import('../pages/dashboard/user/new'));
const UserAccountPage = lazy(() => import('../pages/dashboard/user/account'));
const FundWalletPage = lazy(() => import('../pages/dashboard/user/fund-wallet'));
const KycPage = lazy(() => import('../pages/dashboard/user/kyc'));

// VTU Service Pages
const DataPage = lazy(() => import('../pages/dashboard/data'));
const AirtimePage = lazy(() => import('../pages/dashboard/airtime'));
const CablePage = lazy(() => import('../pages/dashboard/cable'));
const ElectricityPage = lazy(() => import('../pages/dashboard/electricity'));
const DataCardPage = lazy(() => import('../pages/dashboard/data-card'));
const BulkSmsPage = lazy(() => import('../pages/dashboard/bulk-sms'));
const BonusToWalletPage = lazy(() => import('../pages/dashboard/bonus-to-wallet'));
const ResultCheckerPage = lazy(() => import('../pages/dashboard/exam'));
const RechargeCardPage = lazy(() => import('../pages/dashboard/recharge-card'));
const AirtimeToCashPage = lazy(() => import('../pages/dashboard/airtime-to-cash'));
const AccountUpgradePage = lazy(() => import('../pages/dashboard/account-upgrade'));

// VTU History Pages
const DataHistoryPage = lazy(() => import('../pages/dashboard/data-history'));
const AirtimeHistoryPage = lazy(() => import('../pages/dashboard/airtime-history'));
const CableHistoryPage = lazy(() => import('../pages/dashboard/cable-history'));
const ElectricityHistoryPage = lazy(() => import('../pages/dashboard/electricity-history'));
const DataCardHistoryPage = lazy(() => import('../pages/dashboard/data-card-history'));
const BulkSmsHistoryPage = lazy(() => import('../pages/dashboard/bulk-sms-history'));
const ResultCheckerHistoryPage = lazy(() => import('../pages/dashboard/result-checker-history'));
const AirtimeToCashHistoryPage = lazy(() => import('../pages/dashboard/airtime-to-cash-history'));
const StockHistoryPage = lazy(() => import('../pages/dashboard/stock-history'));
const RechargeCardHistoryPage = lazy(() => import('../pages/dashboard/recharge-card-history'));


// Other Dashboard Pages
const TransactionSummaryPage = lazy(() => import('../pages/dashboard/transaction-summary'));
const TransactionHistoryPage = lazy(() => import('../pages/dashboard/transaction-history'));
const DepositHistoryPage = lazy(() => import('../pages/dashboard/deposit-history'));
const ManualFundingHistoryPage = lazy(() => import('../pages/dashboard/manual-funding-history'));
const CalculatorPage = lazy(() => import('../pages/dashboard/calculator'));
const PricingPage = lazy(() => import('../pages/dashboard/pricing'));
const InvoicePage = lazy(() => import('../pages/dashboard/invoice'));
const SuccessDataCardPage = lazy(() => import('../pages/dashboard/invoice/[transid]/success-data-card'));
const SuccessRechargeCardPage = lazy(() => import('../pages/dashboard/invoice/[transid]/success-recharge-card'));
const RechargeCardReceiptPage = lazy(() => import('../pages/dashboard/recharge-card-receipt'));
const NotificationsPage = lazy(() => import('../pages/dashboard/notifications'));
const OtherSettingsPage = lazy(() => import('../pages/dashboard/other-settings'));

// Admin Pages - Management
const AdminIndexPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/index'));
const AdminUsersPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/users'));
const AdminCreateUserPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/users/create'));
const AdminEditUserPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/users/edit/[username]'));
const AdminUserSecurityPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/users/security/[username]'));
const AdminUpgradeUserPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/upgrade-user'));
const AdminBannedNumbersPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/banned-numbers'));
const AdminFundingPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/admin-funding'));
const AdminCreditDebitPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/wallet/credit-debit'));
const AdminAutomatedBankAccountsPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/automated-bank-accounts'));
const AdminUserBankAccountsPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/user-bank-accounts'));
const AdminStockSummaryPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/stock-summary'));
const AdminFundingHistoryPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/funding-history'));
const AdminManualFundingHistoryPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/manual-funding-history'));
const AdminWhatsAppMessagesPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/whatsapp-messages'));
const AdminAnalyticsPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/analytics'));
const AdminTransactionCalculatorPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/transaction-calculator'));
const AdminPaymentKeyPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/payment-key'));
const AdminUserRequestsPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/user-requests'));
const AdminGenerateReceiptPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/generate-receipt'));

// Admin Pages - Plans Management
const AdminDataPlansPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/data-plans'));
const AdminCreateDataPlanPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/create-data-plan'));
const AdminEditDataPlanPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/edit-data-plan/[id]'));
const AdminDataCardPlansPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/data-card-plans'));
const AdminCreateDataCardPlanPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/create-data-card-plan'));
const AdminRechargeCardPlansPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/recharge-card-plans'));
const AdminCreateRechargeCardPlanPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/create-recharge-card-plan'));
const AdminEditRechargeCardPlanPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/edit-recharge-card-plan/[id]'));
const AdminStoreRechargeCardPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/store-recharge-card'));
const AdminCreateStoreRechargeCardPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/create-store-recharge-card'));
const AdminEditStoreRechargeCardPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/edit-store-recharge-card/[id]'));
const AdminStoreDataCardPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/store-data-card'));
const AdminCreateStoreDataCardPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/create-store-data-card'));
const AdminEditStoreDataCardPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/edit-store-data-card/[id]'));
const AdminEditDataCardPlanPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/edit-data-card-plan/[id]'));
const AdminCablePlansPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/cable-plans'));
const AdminCreateCablePlanPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/create-cable-plan'));
const AdminEditCablePlanPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/edit-cable-plan/[id]'));
const AdminBillPlansPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/bill-plans'));
const AdminCreateBillPlanPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/create-bill-plan'));
const AdminEditBillPlanPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/edit-bill-plan/[id]'));

// Admin Pages - Transactions
const AdminTransactionsPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/transactions'));
const AdminDataTransactionsPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/data-transactions'));
const AdminAirtimeTransactionsPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/airtime-transactions'));
const AdminCableTransactionsPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/cable-transactions'));
const AdminBillTransactionsPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/bill-transactions'));
const AdminResultTransactionsPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/result-transactions'));
const AdminBulkSmsTransactionsPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/bulk-sms-transactions'));
const AdminAirtimeCashTransactionsPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/airtime-cash-transactions'));
const AdminDataCardTransactionsPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/data-card-transactions'));
const AdminRechargeCardTransactionsPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/recharge-card-transactions'));
const AdminStockTransactionsPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/stock-transactions'));

// Admin Pages - API Management
const AdminAdexApiManagementPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/adex-api-management'));
const AdminMsorgApiManagementPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/msorg-api-management'));
const AdminFreeApiManagementPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/free-api-management'));
const AdminApiBalanceManagementPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/api-balance-management'));
const AdminApiUrlsManagementPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/api-urls-management'));
const AdminVirusApiManagementPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/virus-api-management'));
const AdminOtherApiManagementPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/other-api-management'));

// Admin Pages - Selection Management
const AdminAirtimeSelManagementPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/airtime-sel-management'));
const AdminDataSelManagementPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/data-sel-management'));


const AdminDataPlanApiRoutingPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/data-plan-api-routing-management'));
const AdminDataFailoverPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/data-failover-management'));

const AdminDataCardSelManagementPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/data-card-sel-management'));
const AdminRechargeCardSelManagementPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/recharge-card-sel-management'));
const AdminCableSelManagementPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/cable-sel-management'));
const AdminBillSelManagementPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/bill-sel-management'));
const AdminBulksmsSelManagementPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/bulksms-sel-management'));
const AdminResultSelManagementPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/result-sel-management'));

// Admin Pages - Charges & Discounts
const AdminAirtimeDiscountPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/airtime-discount'));
const AdminCableChargesPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/cable-charges'));
const AdminBillChargesPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/bill-charges'));
const AdminCashDiscountPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/cash-discount'));
const AdminResultChargesPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/result-charges'));
const AdminOtherChargesPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/other-charges'));
const AdminCommissionManagementPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/commission-management'));
const AdminReferralWithdrawalPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/referral-withdrawal'));
const AdminReferralCommissionTransactionsPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/referral-commission-transactions'));

// Admin Pages - Service Locks
const AdminAirtimeLockPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/airtime-lock'));
const AdminDataLockPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/data-lock'));
const AdminCableLockPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/cable-lock'));
const AdminResultLockPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/result-lock'));
const AdminDataCardLockPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/data-card-lock'));
const AdminRechargeCardLockPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/recharge-card-lock'));
const AdminOtherLockPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/other-lock'));

// Admin Pages - Notifications
const AdminGmailNotificationPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/gmail-notification'));
const AdminSystemNotificationPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/system-notification'));
const AdminBulksmsNotificationPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/bulksms-notification'));
const AdminPushNotificationPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/push-notification'));

// Admin Pages - Welcome Message & System
const AdminWelcomeMessagePage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/welcome-message'));
const AdminSystemInfoPage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/system-info'));
const AdminFeatureImagePage = lazy(() => import('../pages/secure/protected/mavis_lab/admin/feature-image'));

// Main pages
const HomePage = lazy(() => import('../pages/index'));

const PrivacyPolicyPage = lazy(() => import('../pages/privacy-policy'));
const TermsConditionsPage = lazy(() => import('../pages/terms-conditions'));

// Error pages
const Page404 = lazy(() => import('../pages/404'));
const Page403 = lazy(() => import('../pages/403'));
const Page500 = lazy(() => import('../pages/500'));
const ComingSoonPage = lazy(() => import('../pages/coming-soon'));
const MaintenancePage = lazy(() => import('../pages/maintenance'));
const PermissionDeniedPage = lazy(() => import('../pages/dashboard/permission-denied'));

// Reset Password pages
const ResetPasswordVerifyPage = lazy(() => import('../pages/resetpassword/verify/mavislabdev/[otp]/reset'));

// Documentation pages
const DocumentationIndexPage = lazy(() => import('../pages/documentation/index'));
const DocumentationDataPage = lazy(() => import('../pages/documentation/data'));
const DocumentationAirtimePage = lazy(() => import('../pages/documentation/airtime'));
const DocumentationCablePage = lazy(() => import('../pages/documentation/cable'));
const DocumentationElectricityPage = lazy(() => import('../pages/documentation/electricity'));
const DocumentationDataCardPage = lazy(() => import('../pages/documentation/data-card'));
const DocumentationRechargeCardPage = lazy(() => import('../pages/documentation/recharge-card'));
const DocumentationBulkSmsPage = lazy(() => import('../pages/documentation/bulk-sms'));
const DocumentationResultCheckerPage = lazy(() => import('../pages/documentation/result-checker'));
const DocumentationIucVerificationPage = lazy(() => import('../pages/documentation/iuc-verification'));
const DocumentationMeterVerificationPage = lazy(() => import('../pages/documentation/meter-verification'));
const DocumentationWebhookPage = lazy(() => import('../pages/documentation/webhook'));
const DocumentationTransactionStatusPage = lazy(() => import('../pages/documentation/transaction-status'));

// ----------------------------------------------------------------------

export default function Router() {
  return useRoutes([
    // Auth Routes
    {
      path: 'auth',
      children: [
        {
          path: 'login',
          element: (
            <GuestGuard>
              <Suspense fallback={<LoadingScreen />}>
                <LoginPage />
              </Suspense>
            </GuestGuard>
          ),
        },
        {
          path: 'register',
          element: (
            <GuestGuard>
              <Suspense fallback={<LoadingScreen />}>
                <RegisterPage />
              </Suspense>
            </GuestGuard>
          ),
        },
        {
          path: 'register/:code',
          element: (
            <GuestGuard>
              <Suspense fallback={<LoadingScreen />}>
                <RegisterPage />
              </Suspense>
            </GuestGuard>
          ),
        },
        { 
          path: 'login-unprotected', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <LoginPage />
            </Suspense>
          ) 
        },
        { 
          path: 'register-unprotected', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <RegisterPage />
            </Suspense>
          ) 
        },
        {
          element: <CompactLayout />,
          children: [
            { 
              path: 'reset-password', 
              element: (
                <Suspense fallback={<LoadingScreen />}>
                  <ResetPasswordPage />
                </Suspense>
              ) 
            },
            { 
              path: 'new-password', 
              element: (
                <Suspense fallback={<LoadingScreen />}>
                  <NewPasswordPage />
                </Suspense>
              ) 
            },
            { 
              path: 'verify', 
              element: (
                <Suspense fallback={<LoadingScreen />}>
                  <VerifyCodePage />
                </Suspense>
              ) 
            },
          ],
        },
      ],
    },

    // Reset Password Routes
    {
      path: 'resetpassword',
      element: <CompactLayout />,
      children: [
        {
          path: 'verify/mavislabdev/:otp/reset',
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <ResetPasswordVerifyPage />
            </Suspense>
          ),
        },
      ],
    },

    // Dashboard Routes
    {
      path: 'dashboard',
      element: <DashboardLayout />,
      children: [
        { element: <Navigate to={PATH_AFTER_LOGIN} replace />, index: true },
        
        // General App
        { 
          path: 'app', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <GeneralAppPage />
            </Suspense>
          ) 
        },

        // Device/System Apps
        { 
          path: 'device', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <DevicePage />
            </Suspense>
          ) 
        },

        // Stock Balance
        { 
          path: 'stock', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <StockPage />
            </Suspense>
          ) 
        },

        // User Management
        {
          path: 'user',
          children: [
            { element: <Navigate to="/dashboard/user/account" replace />, index: true },
            { 
              path: 'new', 
              element: (
                <Suspense fallback={<LoadingScreen />}>
                  <UserCreatePage />
                </Suspense>
              ) 
            },
            { 
              path: 'account', 
              element: (
                <Suspense fallback={<LoadingScreen />}>
                  <UserAccountPage />
                </Suspense>
              ) 
            },
            { 
              path: 'fund-wallet', 
              element: (
                <Suspense fallback={<LoadingScreen />}>
                  <FundWalletPage />
                </Suspense>
              ) 
            },
            { 
              path: 'kyc', 
              element: (
                <Suspense fallback={<LoadingScreen />}>
                  <KycPage />
                </Suspense>
              ) 
            },
          ],
        },

        // VTU Services Routes
        { 
          path: 'data', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <DataPage />
            </Suspense>
          ) 
        },
        { 
          path: 'airtime', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AirtimePage />
            </Suspense>
          ) 
        },
        { 
          path: 'cable', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <CablePage />
            </Suspense>
          ) 
        },
        { 
          path: 'electricity', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <ElectricityPage />
            </Suspense>
          ) 
        },
        { 
          path: 'data-card', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <DataCardPage />
            </Suspense>
          ) 
        },
        { 
          path: 'bulk-sms', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <BulkSmsPage />
            </Suspense>
          ) 
        },
        { 
          path: 'bonus-to-wallet', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <BonusToWalletPage />
            </Suspense>
          ) 
        },
        { 
          path: 'result-checker', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <ResultCheckerPage />
            </Suspense>
          ) 
        },
        { 
          path: 'recharge-card', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <RechargeCardPage />
            </Suspense>
          )
        },
        { 
          path: 'airtime-to-cash', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AirtimeToCashPage />
            </Suspense>
          )
        },

        // VTU History Routes
        { 
          path: 'data-history', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <DataHistoryPage />
            </Suspense>
          ) 
        },
        { 
          path: 'airtime-history', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AirtimeHistoryPage />
            </Suspense>
          ) 
        },
        { 
          path: 'cable-history', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <CableHistoryPage />
            </Suspense>
          ) 
        },
        { 
          path: 'electricity-history', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <ElectricityHistoryPage />
            </Suspense>
          ) 
        },
        { 
          path: 'data-card-history', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <DataCardHistoryPage />
            </Suspense>
          ) 
        },
        { 
          path: 'bulk-sms-history', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <BulkSmsHistoryPage />
            </Suspense>
          ) 
        },
        { 
          path: 'result-checker-history', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <ResultCheckerHistoryPage />
            </Suspense>
          ) 
        },
        { 
          path: 'airtime-to-cash-history', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AirtimeToCashHistoryPage />
            </Suspense>
          ) 
        },
        { 
          path: 'stock-history', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <StockHistoryPage />
            </Suspense>
          ) 
        },
        { 
          path: 'recharge-card-history', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <RechargeCardHistoryPage />
            </Suspense>
          ) 
        },

                                
        // Transaction & Other Routes
        { 
          path: 'transaction-summary', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <TransactionSummaryPage />
            </Suspense>
          ) 
        },
        { 
          path: 'transaction-history', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <TransactionHistoryPage />
            </Suspense>
          ) 
        },
        { 
          path: 'deposit-history', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <DepositHistoryPage />
            </Suspense>
          ) 
        },
        { 
          path: 'manual-funding-history', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <ManualFundingHistoryPage />
            </Suspense>
          ) 
        },
        { 
          path: 'calculator', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <CalculatorPage />
            </Suspense>
          ) 
        },
        { 
          path: 'pricing', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <PricingPage />
            </Suspense>
          ) 
        },
        { 
          path: 'invoice', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <InvoicePage />
            </Suspense>
          ) 
        },
        { 
          path: 'invoice/:transid/success-data-card', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <SuccessDataCardPage />
            </Suspense>
          ) 
        },
        { 
          path: 'invoice/:transid/success-recharge-card', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <SuccessRechargeCardPage />
            </Suspense>
          ) 
        },
        { 
          path: 'recharge-card-receipt', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <RechargeCardReceiptPage />
            </Suspense>
          ) 
        },
                { 
          path: 'notifications', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <NotificationsPage />
            </Suspense>
          ) 
        },
        { 
          path: 'other-settings', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <OtherSettingsPage />
            </Suspense>
          ) 
        },
        {
          path: 'account-upgrade',
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AccountUpgradePage />
            </Suspense>
          ),
        },

        // Utility Routes
        { 
          path: 'permission-denied', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <PermissionDeniedPage />
            </Suspense>
          ) 
        },
        { 
          path: 'blank', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <PermissionDeniedPage />
            </Suspense>
          ) 
        },
      ],
    },

    // Documentation Routes
    {
      path: 'documentation',
      element: <DocumentationLayout />,
      children: [
        {
          index: true,
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <DocumentationIndexPage />
            </Suspense>
          ),
        },
        {
          path: 'data',
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <DocumentationDataPage />
            </Suspense>
          ),
        },
        {
          path: 'airtime',
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <DocumentationAirtimePage />
            </Suspense>
          ),
        },
        {
          path: 'cable',
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <DocumentationCablePage />
            </Suspense>
          ),
        },
        {
          path: 'electricity',
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <DocumentationElectricityPage />
            </Suspense>
          ),
        },
        {
          path: 'data-card',
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <DocumentationDataCardPage />
            </Suspense>
          ),
        },
        {
          path: 'recharge-card',
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <DocumentationRechargeCardPage />
            </Suspense>
          ),
        },
        {
          path: 'bulk-sms',
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <DocumentationBulkSmsPage />
            </Suspense>
          ),
        },
        {
          path: 'result-checker',
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <DocumentationResultCheckerPage />
            </Suspense>
          ),
        },
        {
          path: 'iuc-verification',
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <DocumentationIucVerificationPage />
            </Suspense>
          ),
        },
        {
          path: 'meter-verification',
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <DocumentationMeterVerificationPage />
            </Suspense>
          ),
        },
        {
          path: 'webhook',
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <DocumentationWebhookPage />
            </Suspense>
          ),
        },
        {
          path: 'transaction-status',
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <DocumentationTransactionStatusPage />
            </Suspense>
          ),
        },
      ],
    },

    // Admin Routes - Secure Protected
    {
      path: 'secure/protected/mavis_lab/admin',
      element: (
        <AdminGuard>
          <AdminLayout />
        </AdminGuard>
      ),
      children: [
        { element: <Navigate to="/secure/protected/mavis_lab/admin/index" replace />, index: true },
        
        {
          path: 'index',
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminIndexPage />
            </Suspense>
          )
        },
        // User Management
        { 
          path: 'users', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminUsersPage />
            </Suspense>
          ) 
        },
        { 
          path: 'users/create', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminCreateUserPage />
            </Suspense>
          ) 
        },
        { 
          path: 'users/edit/:username', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminEditUserPage />
            </Suspense>
          ) 
        },
        { 
          path: 'users/security/:username', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminUserSecurityPage />
            </Suspense>
          ) 
        },
        { 
          path: 'upgrade-user', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminUpgradeUserPage />
            </Suspense>
          ) 
        },
        { 
          path: 'banned-numbers', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminBannedNumbersPage />
            </Suspense>
          ) 
        },

        // Wallet Management
        {
          path: 'wallet',
          children: [
            { 
              path: 'credit-debit', 
              element: (
                <Suspense fallback={<LoadingScreen />}>
                  <AdminCreditDebitPage />
                </Suspense>
              ) 
            },
          ],
        },

        // Funding
        { 
          path: 'admin-funding', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminFundingPage />
            </Suspense>
          ) 
        },

        // Data Plans Management
        { 
          path: 'data-plans', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminDataPlansPage />
            </Suspense>
          ) 
        },
        { 
          path: 'create-data-plan', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminCreateDataPlanPage />
            </Suspense>
          ) 
        },

        // Data Card Plans Management
        { 
          path: 'data-card-plans', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminDataCardPlansPage />
            </Suspense>
          ) 
        },
        { 
          path: 'create-data-card-plan', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminCreateDataCardPlanPage />
            </Suspense>
          ) 
        },

        // Cable Plans Management
        { 
          path: 'cable-plans', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminCablePlansPage />
            </Suspense>
          ) 
        },
        { 
          path: 'create-cable-plan', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminCreateCablePlanPage />
            </Suspense>
          ) 
        },

        // Bill Plans Management
        { 
          path: 'bill-plans', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminBillPlansPage />
            </Suspense>
          ) 
        },
        { 
          path: 'create-bill-plan', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminCreateBillPlanPage />
            </Suspense>
          ) 
        },

                
                
        // Transactions Management
        { 
          path: 'data-transactions', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminDataTransactionsPage />
            </Suspense>
          ) 
        },
        { 
          path: 'airtime-transactions', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminAirtimeTransactionsPage />
            </Suspense>
          ) 
        },
        { 
          path: 'cable-transactions', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminCableTransactionsPage />
            </Suspense>
          ) 
        },
        { 
          path: 'bill-transactions', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminBillTransactionsPage />
            </Suspense>
          ) 
        },
        { 
          path: 'bulk-sms-transactions', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminBulkSmsTransactionsPage />
            </Suspense>
          ) 
        },
        { 
          path: 'airtime-cash-transactions', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminAirtimeCashTransactionsPage />
            </Suspense>
          ) 
        },
        { 
          path: 'data-card-transactions', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminDataCardTransactionsPage />
            </Suspense>
          ) 
        },

        // Additional Management Routes
        { 
          path: 'automated-bank-accounts', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminAutomatedBankAccountsPage />
            </Suspense>
          ) 
        },
        { 
          path: 'user-bank-accounts', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminUserBankAccountsPage />
            </Suspense>
          ) 
        },
        { 
          path: 'stock-summary', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminStockSummaryPage />
            </Suspense>
          ) 
        },
        { 
          path: 'funding-history', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminFundingHistoryPage />
            </Suspense>
          ) 
        },
        { 
          path: 'whatsapp-messages', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminWhatsAppMessagesPage />
            </Suspense>
          ) 
        },
        { 
          path: 'manual-funding-history', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminManualFundingHistoryPage />
            </Suspense>
          ) 
        },
        { 
          path: 'analytics', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminAnalyticsPage />
            </Suspense>
          ) 
        },
        { 
          path: 'transaction-calculator', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminTransactionCalculatorPage />
            </Suspense>
          ) 
        },
        { 
          path: 'payment-key', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminPaymentKeyPage />
            </Suspense>
          ) 
        },
        { 
          path: 'user-requests', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminUserRequestsPage />
            </Suspense>
          ) 
        },
        { 
          path: 'generate-receipt', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminGenerateReceiptPage />
            </Suspense>
          ) 
        },

        // Edit Plan Routes
        { 
          path: 'edit-data-plan/:id', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminEditDataPlanPage />
            </Suspense>
          ) 
        },
        { 
          path: 'edit-data-card-plan/:id', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminEditDataCardPlanPage />
            </Suspense>
          ) 
        },

        // Recharge Card Plans Management
        {
          path: 'recharge-card-plans',
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminRechargeCardPlansPage />
            </Suspense>
          )
        },
        {
          path: 'create-recharge-card-plan',
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminCreateRechargeCardPlanPage />
            </Suspense>
          )
        },
        {
          path: 'edit-recharge-card-plan/:id',
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminEditRechargeCardPlanPage />
            </Suspense>
          )
        },

        // Store Recharge Card Management
        {
          path: 'store-recharge-card',
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminStoreRechargeCardPage />
            </Suspense>
          )
        },
        {
          path: 'create-store-recharge-card',
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminCreateStoreRechargeCardPage />
            </Suspense>
          )
        },
        { 
          path: 'edit-store-recharge-card/:id', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminEditStoreRechargeCardPage />
            </Suspense>
          ) 
        },
        {
          path: 'store-data-card',
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminStoreDataCardPage />
            </Suspense>
          )
        },
        {
          path: 'create-store-data-card',
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminCreateStoreDataCardPage />
            </Suspense>
          )
        },
        { 
          path: 'edit-store-data-card/:id', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminEditStoreDataCardPage />
            </Suspense>
          ) 
        },
        { 
          path: 'edit-cable-plan/:id', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminEditCablePlanPage />
            </Suspense>
          ) 
        },
        { 
          path: 'edit-bill-plan/:id', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminEditBillPlanPage />
            </Suspense>
          ) 
        },
                
        // Additional Transaction Routes
        { 
          path: 'transactions', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminTransactionsPage />
            </Suspense>
          ) 
        },
        {
          path: 'referral-withdrawal',
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminReferralWithdrawalPage />
            </Suspense>
          )
        },
        {
          path: 'referral-commission-transactions',
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminReferralCommissionTransactionsPage />
            </Suspense>
          )
        },
        { 
          path: 'result-transactions', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminResultTransactionsPage />
            </Suspense>
          ) 
        },
        { 
          path: 'recharge-card-transactions', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminRechargeCardTransactionsPage />
            </Suspense>
          ) 
        },
                        { 
          path: 'stock-transactions', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminStockTransactionsPage />
            </Suspense>
          ) 
        },

        // API Management Routes
        { 
          path: 'adex-api-management', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminAdexApiManagementPage />
            </Suspense>
          ) 
        },
        { 
          path: 'msorg-api-management', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminMsorgApiManagementPage />
            </Suspense>
          ) 
        },
        { 
          path: 'free-api-management', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminFreeApiManagementPage />
            </Suspense>
          ) 
        },
        { 
          path: 'virus-api-management', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminVirusApiManagementPage />
            </Suspense>
          ) 
        },
        { 
          path: 'other-api-management', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminOtherApiManagementPage />
            </Suspense>
          ) 
        },
        { 
          path: 'api-balance-management', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminApiBalanceManagementPage />
            </Suspense>
          ) 
        },
        { 
          path: 'api-urls-management', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminApiUrlsManagementPage />
            </Suspense>
          ) 
        },

        // Selection Management Routes
        { 
          path: 'airtime-sel-management', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminAirtimeSelManagementPage />
            </Suspense>
          ) 
        },
        { 
          path: 'data-sel-management', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminDataSelManagementPage />
            </Suspense>
          ) 
        },
        { 
          path: 'data-plan-api-routing', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminDataPlanApiRoutingPage />
            </Suspense>
          ) 
        },
        { 
          path: 'data-failover', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminDataFailoverPage />
            </Suspense>
          ) 
        },
        { 
          path: 'data-card-sel-management', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminDataCardSelManagementPage />
            </Suspense>
          ) 
        },
        { 
          path: 'recharge-card-sel-management', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminRechargeCardSelManagementPage />
            </Suspense>
          ) 
        },
        { 
          path: 'cable-sel-management', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminCableSelManagementPage />
            </Suspense>
          ) 
        },
        { 
          path: 'bill-sel-management', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminBillSelManagementPage />
            </Suspense>
          ) 
        },
        { 
          path: 'bulksms-sel-management', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminBulksmsSelManagementPage />
            </Suspense>
          ) 
        },
        { 
          path: 'result-sel-management', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminResultSelManagementPage />
            </Suspense>
          ) 
        },
                        
        // Charges & Discounts Routes
        { 
          path: 'airtime-discount', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminAirtimeDiscountPage />
            </Suspense>
          ) 
        },
        { 
          path: 'cable-charges', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminCableChargesPage />
            </Suspense>
          ) 
        },
        { 
          path: 'bill-charges', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminBillChargesPage />
            </Suspense>
          ) 
        },
        { 
          path: 'cash-discount', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminCashDiscountPage />
            </Suspense>
          ) 
        },
        { 
          path: 'result-charges', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminResultChargesPage />
            </Suspense>
          ) 
        },
        { 
          path: 'other-charges', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminOtherChargesPage />
            </Suspense>
          ) 
        },
        {
          path: 'commission-management',
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminCommissionManagementPage />
            </Suspense>
          )
        },

        // Service Lock Routes
        { 
          path: 'airtime-lock', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminAirtimeLockPage />
            </Suspense>
          ) 
        },
        {
          path: 'airtime-local',
          element: <Navigate to="/secure/protected/mavis_lab/admin/airtime-lock" replace />,
        },
        {
          path: 'service-lock',
          element: <Navigate to="/secure/protected/mavis_lab/admin/airtime-lock" replace />,
        },
        { 
          path: 'data-lock', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminDataLockPage />
            </Suspense>
          ) 
        },
        {
          path: 'data-local',
          element: <Navigate to="/secure/protected/mavis_lab/admin/data-lock" replace />,
        },
        {
          path: 'data-service-lock',
          element: <Navigate to="/secure/protected/mavis_lab/admin/data-lock" replace />,
        },
        { 
          path: 'cable-lock', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminCableLockPage />
            </Suspense>
          ) 
        },
        { 
          path: 'result-lock', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminResultLockPage />
            </Suspense>
          ) 
        },
        { 
          path: 'data-card-lock', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminDataCardLockPage />
            </Suspense>
          ) 
        },
        { 
          path: 'recharge-card-lock', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminRechargeCardLockPage />
            </Suspense>
          ) 
        },
        { 
          path: 'other-lock', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminOtherLockPage />
            </Suspense>
          ) 
        },

        // Notification Routes
        { 
          path: 'gmail-notification', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminGmailNotificationPage />
            </Suspense>
          ) 
        },
        { 
          path: 'system-notification', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminSystemNotificationPage />
            </Suspense>
          ) 
        },
        { 
          path: 'bulksms-notification', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminBulksmsNotificationPage />
            </Suspense>
          ) 
        },
        {
          path: 'push-notification',
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminPushNotificationPage />
            </Suspense>
          ),
        },

        // Welcome Message & System Routes
        { 
          path: 'welcome-message', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminWelcomeMessagePage />
            </Suspense>
          ) 
        },
        { 
          path: 'system-info', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminSystemInfoPage />
            </Suspense>
          ) 
        },
        { 
          path: 'feature-image', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <AdminFeatureImagePage />
            </Suspense>
          ) 
        },
      ],
    },

    // Homepage Route (without MainLayout)
    { 
      path: '/',
      element: (
        <Suspense fallback={<LoadingScreen />}>
          <HomePage />
        </Suspense>
      )
    },

    // Main Routes
    {
      element: <MainLayout />,
      children: [
        // { 
        //   path: 'about-us', 
        //   element: (
        //     <Suspense fallback={<LoadingScreen />}>
        //       <AboutPage />
        //     </Suspense>
        //   ) 
        // },
        // { 
        //   path: 'contact-us', 
        //   element: (
        //     <Suspense fallback={<LoadingScreen />}>
        //       <ContactPage />
        //     </Suspense>
        //   ) 
        // },
        // { 
        //   path: 'faqs', 
        //   element: (
        //     <Suspense fallback={<LoadingScreen />}>
        //       <FaqsPage />
        //     </Suspense>
        //   ) 
        // },
        { 
          path: 'privacy-policy', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <PrivacyPolicyPage />
            </Suspense>
          ) 
        },
        { 
          path: 'terms-conditions', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <TermsConditionsPage />
            </Suspense>
          ) 
        },
      ],
    },

    // Error & Utility Routes
    {
      element: <CompactLayout />,
      children: [
        { 
          path: 'coming-soon', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <ComingSoonPage />
            </Suspense>
          ) 
        },
        { 
          path: 'maintenance', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <MaintenancePage />
            </Suspense>
          ) 
        },
        { 
          path: '500', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <Page500 />
            </Suspense>
          ) 
        },
        { 
          path: '404', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <Page404 />
            </Suspense>
          ) 
        },
        { 
          path: '403', 
          element: (
            <Suspense fallback={<LoadingScreen />}>
              <Page403 />
            </Suspense>
          ) 
        },
      ],
    },
    
    // Catch all route
    { path: '*', element: <Navigate to="/404" replace /> },
  ]);
}
