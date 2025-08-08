import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  User,
  Building,
  Settings,
  LogOut,
  Edit,
  ChevronDown,
  Mail,
  Phone,
  Globe,
  MapPin
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import InstitutionQuickEdit from './InstitutionQuickEdit';

const UserProfileDropdown = ({ onEditInstitution, onLogout }) => {
  const { t } = useTranslation();
  const { currentUser, userProfile, userRole, isAdmin, logout, refreshUserProfile } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [showQuickEdit, setShowQuickEdit] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleLogout = async () => {
    try {
      if (onLogout) {
        await onLogout();
      } else {
        await logout();
      }
      setIsOpen(false);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const handleEditInstitution = () => {
    setIsOpen(false);
    setShowQuickEdit(true);
  };

  const handleQuickEditSave = () => {
    // Refresh user profile or trigger parent refresh
    if (onEditInstitution) {
      onEditInstitution();
    }
    // Force page refresh to update all components with new data
    window.location.reload();
  };

  if (!currentUser) {
    return null;
  }

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Profile Button */}
      <button
        onClick={() => {
          console.log('Profile dropdown clicked, current state:', isOpen);
          setIsOpen(!isOpen);
        }}
        className="flex items-center space-x-2 bg-white border border-gray-200 rounded-lg px-3 py-2 hover:bg-gray-50 transition-colors shadow-sm cursor-pointer"
      >
        <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
          <User className="w-4 h-4 text-white" />
        </div>
        <div className="hidden md:block text-left">
          <p className="text-sm font-medium text-gray-900">
            {userProfile?.institutionName || 'Institution'}
          </p>
          <p className="text-xs text-gray-500 capitalize">
            {userRole || 'User'}
          </p>
        </div>
        <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Enhanced Dropdown Menu */}
      {isOpen && (
        <div
          className="absolute right-0 mt-3 w-96 bg-white border border-gray-200 rounded-2xl shadow-2xl z-[9999] animate-fade-in"
          style={{ position: 'absolute', top: '100%', right: 0, zIndex: 9999 }}
        >
          {/* Enhanced User Info Header */}
          <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-purple-50 rounded-t-2xl">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center">
                  <User className="w-8 h-8 text-white" />
                </div>
                <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-400 rounded-full border-2 border-white flex items-center justify-center">
                  <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                </div>
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-gray-900 mb-1">
                  {currentUser.displayName || currentUser.email}
                </h3>
                <p className="text-sm text-gray-600 mb-2">{currentUser.email}</p>
                <div className="flex items-center">
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${
                    isAdmin
                      ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
                      : 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white'
                  } shadow-lg`}>
                    <span className="w-2 h-2 bg-white rounded-full mr-2 animate-pulse"></span>
                    {userRole === 'admin' ? '👑 Administrator' : '👤 Manager'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Institution Info */}
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center">
                <Building className="w-5 h-5 text-gray-600 mr-2" />
                <h4 className="font-medium text-black">Institution</h4>
              </div>
              {isAdmin && (
                <button
                  onClick={handleEditInstitution}
                  className="text-blue-600 hover:text-blue-800 transition-colors"
                  title="Edit Institution"
                >
                  <Edit className="w-4 h-4" />
                </button>
              )}
            </div>
            
            <div className="space-y-2">
              <div>
                <p className="font-medium text-black">
                  {userProfile?.institutionName || 'Institution Name'}
                </p>
              </div>
              
              {userProfile?.address && (
                <div className="flex items-start">
                  <MapPin className="w-4 h-4 text-gray-600 mr-2 mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-gray-700">{userProfile.address}</p>
                </div>
              )}
              
              {userProfile?.phone && (
                <div className="flex items-center">
                  <Phone className="w-4 h-4 text-gray-600 mr-2" />
                  <p className="text-sm text-gray-700">{userProfile.phone}</p>
                </div>
              )}
              
              {userProfile?.website && (
                <div className="flex items-center">
                  <Globe className="w-4 h-4 text-gray-600 mr-2" />
                  <p className="text-sm text-gray-700">{userProfile.website}</p>
                </div>
              )}
            </div>
          </div>

          {/* Menu Items */}
          <div className="p-3">
            {isAdmin && (
              <button
                onClick={handleEditInstitution}
                className="w-full flex items-center px-4 py-3 text-sm text-black hover:bg-gray-100 rounded-lg transition-colors font-medium"
              >
                <Settings className="w-5 h-5 mr-3 text-gray-600" />
                Institution Settings
              </button>
            )}
            
            <button
              onClick={handleLogout}
              className="w-full flex items-center px-4 py-3 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors font-medium"
            >
              <LogOut className="w-5 h-5 mr-3" />
              Sign Out
            </button>
          </div>
        </div>
      )}

      {/* Quick Edit Modal */}
      <InstitutionQuickEdit
        isOpen={showQuickEdit}
        onClose={() => setShowQuickEdit(false)}
        onSave={handleQuickEditSave}
      />
    </div>
  );
};

export default UserProfileDropdown;
