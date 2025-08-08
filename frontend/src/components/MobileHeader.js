import React from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Menu,
  Brain,
  Globe,
  CheckCircle,
  AlertCircle,
  Wifi
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import UserProfileDropdown from './UserProfileDropdown';

const MobileHeader = ({ 
  onMenuToggle, 
  connectionStatus, 
  onLanguageToggle,
  onEditInstitution,
  onLogout 
}) => {
  const { t, i18n } = useTranslation();
  const { userProfile, userRole } = useAuth();

  return (
    <header className="glass-effect border-b border-white/20 sticky top-0 z-mobile-header backdrop-blur-xl">
      <div className="flex items-center justify-between px-6 h-20">
        {/* Enhanced Left side - Menu button and Logo */}
        <div className="flex items-center space-x-4">
          <button
            onClick={onMenuToggle}
            className="p-2 text-white hover:bg-white/20 rounded-2xl transition-all duration-300 hover:scale-110"
          >
            <Menu className="w-6 h-6" />
          </button>

          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center animate-pulse-glow shadow-lg">
              <Brain className="w-7 h-7 text-white" />
            </div>
            <div className="min-w-0">
              <h1 className="text-xl font-bold text-white truncate">
                {userProfile?.institutionName || 'AI Accounting'}
              </h1>
              <div className="flex items-center mt-1">
                <div className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></div>
                <span className="text-sm text-white/80 capitalize">
                  {userRole || 'User'} Dashboard
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Right side - Status and Profile */}
        <div className="flex items-center space-x-3">
          {/* Enhanced Connection Status */}
          <div className={`hidden sm:flex items-center px-3 py-2 rounded-2xl text-xs font-medium backdrop-blur-md ${
            connectionStatus === 'connected'
              ? 'bg-green-100/20 text-green-300 border border-green-300/30' :
            connectionStatus === 'disconnected'
              ? 'bg-red-100/20 text-red-300 border border-red-300/30'
              : 'bg-yellow-100/20 text-yellow-300 border border-yellow-300/30'
          }`}>
            {connectionStatus === 'connected' ? (
              <>
                <CheckCircle className="h-4 w-4 mr-2" />
                Connected
              </>
            ) : connectionStatus === 'disconnected' ? (
              <>
                <AlertCircle className="h-4 w-4 mr-2" />
                Offline
              </>
            ) : (
              <>
                <Wifi className="h-4 w-4 mr-2 animate-pulse" />
                Connecting...
              </>
            )}
          </div>

          {/* Enhanced Language Toggle */}
          <button
            onClick={onLanguageToggle}
            className="hidden sm:flex items-center space-x-2 px-4 py-2 bg-white/20 backdrop-blur-md text-white rounded-2xl hover:bg-white/30 transition-all duration-300 font-medium border border-white/20"
          >
            <Globe className="w-4 h-4" />
            <span>{i18n.language === 'en' ? '🇧🇩 বাং' : '🇺🇸 EN'}</span>
          </button>

          {/* User Profile Dropdown */}
          <UserProfileDropdown
            onEditInstitution={onEditInstitution}
            onLogout={onLogout}
          />
        </div>
      </div>
    </header>
  );
};

export default MobileHeader;
