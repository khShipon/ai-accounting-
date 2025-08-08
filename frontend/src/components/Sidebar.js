import React from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Brain,
  X,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const Sidebar = ({ 
  tabs, 
  activeTab, 
  onTabChange, 
  isOpen, 
  onClose, 
  isCollapsed, 
  onToggleCollapse 
}) => {
  const { t } = useTranslation();
  const { userProfile, userRole } = useAuth();

  return (
    <div className="h-full glass-effect border-r border-white/20 flex flex-col backdrop-blur-xl">
        {/* Enhanced Sidebar Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/20">
          <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'space-x-4'}`}>
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center flex-shrink-0 animate-pulse-glow shadow-lg">
              <Brain className="w-7 h-7 text-white" />
            </div>
            {!isCollapsed && (
              <div className="min-w-0">
                <h1 className="text-xl font-bold gradient-text truncate">
                  {userProfile?.institutionName || 'AI Accounting'}
                </h1>
                <div className="flex items-center mt-1">
                  <div className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></div>
                  <p className="text-sm text-gray-600 capitalize truncate">
                    {userRole || 'User'} Dashboard
                  </p>
                </div>
              </div>
            )}
          </div>
          
          {/* Mobile Close Button */}
          <button
            onClick={onClose}
            className="lg:hidden text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Desktop Collapse Toggle */}
          <button
            onClick={onToggleCollapse}
            className="hidden lg:block text-gray-400 hover:text-gray-600 transition-colors"
          >
            {isCollapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronLeft className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Enhanced Navigation Menu */}
        <nav className="flex-1 overflow-y-auto py-6">
          <div className="space-y-2 px-4">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    onTabChange(tab.id);
                    // Close mobile menu after selection
                    if (window.innerWidth < 1024) {
                      onClose();
                    }
                  }}
                  className={`
                    w-full flex items-center px-4 py-3 text-sm font-medium rounded-2xl transition-all duration-300 group relative overflow-hidden
                    ${isActive
                      ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg transform scale-105'
                      : 'text-gray-600 hover:bg-white/50 hover:text-gray-900 hover:scale-102'
                    }
                    ${isCollapsed ? 'justify-center' : 'justify-start space-x-4'}
                  `}
                  title={isCollapsed ? tab.name : ''}
                >
                  {isActive && (
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-500 opacity-20 animate-pulse"></div>
                  )}
                  <Icon className={`flex-shrink-0 relative z-10 ${
                    isActive ? 'text-white' : 'text-gray-500 group-hover:text-blue-600'
                  } ${isCollapsed ? 'w-6 h-6' : 'w-5 h-5'} transition-colors duration-300`} />
                  {!isCollapsed && (
                    <span className="truncate relative z-10 font-medium">{tab.name}</span>
                  )}
                  {!isCollapsed && isActive && (
                    <div className="ml-auto w-2 h-2 bg-blue-600 rounded-full"></div>
                  )}
                </button>
              );
            })}
          </div>
        </nav>

        {/* Sidebar Footer */}
        {!isCollapsed && (
          <div className="border-t border-gray-200 p-4">
            <div className="text-center">
              <p className="text-xs text-gray-500">
                {userProfile?.institutionName ? 
                  `${userProfile.institutionName}` : 
                  'AI Accounting Guru'
                }
              </p>
              <p className="text-xs text-gray-400 mt-1">
                Powered by AI
              </p>
            </div>
          </div>
        )}
    </div>
  );
};

export default Sidebar;
