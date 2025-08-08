/**
 * Main App Component
 * Root component that manages the application layout and navigation
 */

import React, { useState, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// Import i18n configuration
import './i18n/config';

// Import styles
import './styles/responsive.css';

// Import Firebase and Auth
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { NotificationProvider } from './contexts/NotificationContext';
import NotificationContainer from './components/NotificationContainer';

// Import components
import LandingPage from './components/LandingPage';
import AuthModal from './components/Auth/AuthModal';
import TransactionForm from './components/TransactionForm';
import Dashboard from './components/Dashboard';
import JournalView from './components/JournalView';
import ManualJournal from './components/ManualJournal';
import TrialBalanceView from './components/TrialBalanceView';
import IncomeStatementView from './components/IncomeStatementView';
import BalanceSheetView from './components/BalanceSheetView';
import ReportsExport from './components/ReportsExport';
import InvoiceGenerator from './components/InvoiceGenerator';
import InstitutionSettings from './components/InstitutionSettings';
import BankFeeds from './components/BankFeeds';
import ExpenseManager from './components/ExpenseManager';
import ManagerInvitation from './components/ManagerInvitation';
import AcceptInvitation from './components/AcceptInvitation';
import TeamManagement from './components/TeamManagement';
import UserProfileDropdown from './components/UserProfileDropdown';
import Sidebar from './components/Sidebar';
import MobileHeader from './components/MobileHeader';
import DebugUserRole from './components/DebugUserRole';
import LoadingSpinner from './components/LoadingSpinner';
import FloatingActionButton from './components/FloatingActionButton';

import { checkHealth } from './services/apiService';
import {
  LayoutDashboard,
  BookOpen,
  Scale,
  TrendingUp,
  Building2,
  Plus,
  AlertCircle,
  CheckCircle,
  Wifi,
  WifiOff,
  Settings,
  LogOut,
  Globe,
  Brain,
  FileText,
  Receipt,
  Users,
  Menu
} from 'lucide-react';

// Main App Component with Authentication
const AppContent = () => {
  const { t, i18n } = useTranslation();
  const { currentUser, userProfile, userRole, isAdmin, logout, loading } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [connectionStatus, setConnectionStatus] = useState('checking');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showLanding, setShowLanding] = useState(!currentUser);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Check backend connection on startup
  useEffect(() => {
    const checkConnection = async () => {
      try {
        await checkHealth();
        setConnectionStatus('connected');
      } catch (error) {
        setConnectionStatus('disconnected');
        console.error('Backend connection failed:', error);
      }
    };

    checkConnection();

    // Check connection every 30 seconds
    const interval = setInterval(checkConnection, 30000);
    return () => clearInterval(interval);
  }, []);

  // Update landing page visibility based on auth state
  useEffect(() => {
    setShowLanding(!currentUser);
  }, [currentUser]);

  const handleGetStarted = () => {
    if (currentUser) {
      setShowLanding(false);
    } else {
      setShowAuthModal(true);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      setShowLanding(true);
      setActiveTab('dashboard');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const toggleLanguage = () => {
    const newLang = i18n.language === 'en' ? 'bn' : 'en';
    i18n.changeLanguage(newLang);
  };

  // Show loading spinner while auth is loading
  if (loading) {
    return <LoadingSpinner fullScreen message="Initializing AI Accounting Guru..." />;
  }

  // Show landing page if not authenticated
  if (showLanding) {
    return (
      <>
        <LandingPage onGetStarted={handleGetStarted} />
        <AuthModal
          isOpen={showAuthModal}
          onClose={() => setShowAuthModal(false)}
        />
      </>
    );
  }

  const handleTransactionSuccess = (transaction) => {
    // Trigger refresh of all components
    setRefreshTrigger(prev => prev + 1);
    
    // Show success message (optional)
    console.log('Transaction processed successfully:', transaction);
  };

  const allTabs = [
    {
      id: 'dashboard',
      name: t('dashboard'),
      icon: LayoutDashboard,
      component: Dashboard,
      roles: ['admin', 'manager']
    },
    {
      id: 'add-transaction',
      name: t('addTransaction'),
      icon: Plus,
      component: TransactionForm,
      roles: ['admin', 'manager']
    },
    {
      id: 'manual-journal',
      name: t('manualJournal'),
      icon: BookOpen,
      component: ManualJournal,
      roles: ['admin', 'manager']
    },
    {
      id: 'journal',
      name: t('journal'),
      icon: BookOpen,
      component: JournalView,
      roles: ['admin', 'manager']
    },
    {
      id: 'trial-balance',
      name: t('trialBalance'),
      icon: Scale,
      component: TrialBalanceView,
      roles: ['admin', 'manager']
    },
    {
      id: 'income-statement',
      name: t('incomeStatement'),
      icon: TrendingUp,
      component: IncomeStatementView,
      roles: ['admin', 'manager']
    },
    {
      id: 'balance-sheet',
      name: t('balanceSheet'),
      icon: Building2,
      component: BalanceSheetView,
      roles: ['admin', 'manager']
    },
    {
      id: 'reports-export',
      name: 'PDF Reports',
      icon: FileText,
      component: ReportsExport,
      roles: ['admin', 'manager']
    },
    {
      id: 'invoice-generator',
      name: t('invoiceGenerator'),
      icon: Receipt,
      component: InvoiceGenerator,
      roles: ['admin', 'manager']
    },
    {
      id: 'institution-settings',
      name: 'Institution Settings',
      icon: Settings,
      component: InstitutionSettings,
      roles: ['admin']
    },
    {
      id: 'team-management',
      name: 'Team Management',
      icon: Users,
      component: TeamManagement,
      roles: ['admin']
    },
    {
      id: 'bank-feeds',
      name: 'Bank Feeds',
      icon: TrendingUp,
      component: BankFeeds,
      roles: ['admin', 'manager']
    },
    {
      id: 'expense-manager',
      name: 'Expense Manager',
      icon: Receipt,
      component: ExpenseManager,
      roles: ['admin', 'manager']
    }
  ];

  // Filter tabs based on user role
  const tabs = allTabs.filter(tab =>
    !userRole || tab.roles.includes(userRole)
  );

  const ActiveComponent = tabs.find(tab => tab.id === activeTab)?.component || Dashboard;

  return (
    <div className="min-h-screen bg-white relative overflow-hidden">
      {/* Background Elements - Removed for clean white background */}

      {/* Enhanced Sidebar - Fixed positioning */}
      <div className={`
        fixed top-0 left-0 h-full z-50 transition-all duration-500 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:z-40
        ${sidebarCollapsed ? 'w-20' : 'w-72'}
      `}>
        <Sidebar
          tabs={tabs}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          isCollapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        />
      </div>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Enhanced Main Content Area */}
      <div className={`
        transition-all duration-500 relative z-10
        ${sidebarCollapsed ? 'lg:ml-20' : 'lg:ml-72'}
        min-h-screen
      `}>
        {/* Mobile Header */}
        <div className="mobile-header">
          <MobileHeader
            onMenuToggle={() => setSidebarOpen(true)}
            connectionStatus={connectionStatus}
            onLanguageToggle={toggleLanguage}
            onEditInstitution={() => setActiveTab('institution-settings')}
            onLogout={handleLogout}
          />
        </div>

        {/* Enhanced Desktop Header */}
        <header className="desktop-header bg-white border-b border-gray-200 shadow-sm">
          <div className="px-8 py-6">
            <div className="flex justify-between items-center">
              <div className="space-y-2">
                <h1 className="text-3xl font-bold text-black">
                  {tabs.find(tab => tab.id === activeTab)?.name || 'Dashboard'}
                </h1>
                <p className="text-gray-700 flex items-center">
                  <div className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></div>
                  {userProfile?.institutionName || 'AI Accounting Guru'}
                </p>
              </div>

              {/* Desktop Right Controls */}
              <div className="flex items-center space-x-4">
                {/* Connection Status */}
                <div className={`flex items-center text-sm ${
                  connectionStatus === 'connected' ? 'text-green-600' :
                  connectionStatus === 'disconnected' ? 'text-red-600' : 'text-yellow-600'
                }`}>
                  {connectionStatus === 'connected' ? (
                    <>
                      <CheckCircle className="h-4 w-4 mr-1" />
                      <span>Connected</span>
                    </>
                  ) : connectionStatus === 'disconnected' ? (
                    <>
                      <AlertCircle className="h-4 w-4 mr-1" />
                      <span>Disconnected</span>
                    </>
                  ) : (
                    <>
                      <Wifi className="h-4 w-4 mr-1 animate-pulse" />
                      <span>Checking...</span>
                    </>
                  )}
                </div>

                {/* Language Toggle */}
                <button
                  onClick={toggleLanguage}
                  className="flex items-center space-x-1 px-3 py-2 text-sm font-medium text-black hover:text-blue-600 transition-colors"
                >
                  <Globe className="w-4 h-4" />
                  <span>{i18n.language === 'en' ? 'বাংলা' : 'English'}</span>
                </button>

                {/* User Profile Dropdown */}
                <UserProfileDropdown
                  onEditInstitution={() => setActiveTab('institution-settings')}
                  onLogout={handleLogout}
                />
              </div>
            </div>
          </div>
        </header>

        {/* Enhanced Main Content */}
        <main className="min-h-screen relative">
          <div className="p-6 lg:p-8">
            {connectionStatus === 'disconnected' && (
              <div className="mb-8 bg-red-50 border border-red-300 rounded-2xl p-6 animate-pulse">
                <div className="flex items-center">
                  <div className="p-3 bg-red-100 rounded-2xl mr-4">
                    <WifiOff className="h-6 w-6 text-red-600" />
                  </div>
                  <div>
                    <div className="font-bold text-red-800 text-lg">Backend Connection Lost</div>
                    <div className="text-red-600 mt-1">
                      Please ensure the backend server is running on port 5000
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="animate-fade-in">
              {activeTab === 'add-transaction' ? (
                <div className="max-w-4xl mx-auto">
                  <TransactionForm onTransactionSuccess={handleTransactionSuccess} />
                </div>
              ) : (
                <ActiveComponent refreshTrigger={refreshTrigger} />
              )}
            </div>
          </div>
        </main>

        {/* Enhanced Footer */}
        <footer className="bg-gray-50 border-t border-gray-200 mt-16">
          <div className="px-8 py-8">
            <div className="text-center">
              <div className="flex items-center justify-center mb-4">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center mr-3">
                  <Brain className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold text-black">AI Accounting Guru</span>
              </div>
              <p className="text-gray-700 mb-2">
                {userProfile?.institutionName ?
                  `${userProfile.institutionName} - Powered by AI Technology` :
                  'Smart Financial Management with AI Automation'
                }
              </p>
              <p className="text-gray-600 text-sm">
                Built with ❤️ using React, Flask, MongoDB & Firebase
              </p>
              <div className="mt-4 flex justify-center space-x-6 text-gray-600 text-sm">
                <span>🔒 Secure</span>
                <span>⚡ Fast</span>
                <span>🤖 AI-Powered</span>
                <span>🌍 Multi-language</span>
              </div>
            </div>
          </div>
        </footer>
      </div>

      {/* Floating Action Button */}
      <FloatingActionButton onAction={setActiveTab} />

      {/* Debug component - remove in production */}
      <DebugUserRole />
    </div>
  );
};

// Main App wrapper with AuthProvider and NotificationProvider
function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <Routes>
          <Route path="/accept-invitation/:invitationId" element={<AcceptInvitation />} />
          <Route path="/*" element={
            <>
              <AppContent />
              <NotificationContainer />
            </>
          } />
        </Routes>
      </NotificationProvider>
    </AuthProvider>
  );
}

export default App;
