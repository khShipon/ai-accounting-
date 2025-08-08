import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Building, Edit, Save, X, Lock, Eye, EyeOff, RefreshCw } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { doc, updateDoc, getDoc } from 'firebase/firestore';
import { db } from '../firebase/config';

const InstitutionSettings = () => {
  const { t } = useTranslation();
  const { userProfile, userRole, institutionId, isAdmin, currentUser } = useAuth();
  const [settings, setSettings] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [formData, setFormData] = useState({
    institutionName: '',
    address: '',
    phone: '',
    website: '',
    city: '',
    state: '',
    zipCode: '',
    country: '',
    adminPassword: ''
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setIsLoading(true);

      if (!isAdmin || !institutionId) {
        setError('Only admin can view institution settings');
        return;
      }

      const institutionDoc = await getDoc(doc(db, 'institutions', institutionId));

      if (institutionDoc.exists()) {
        const data = institutionDoc.data();
        setSettings(data);
        setFormData({
          institutionName: data.institutionName || '',
          address: data.address || '',
          phone: data.phone || '',
          website: data.website || '',
          city: data.city || '',
          state: data.state || '',
          zipCode: data.zipCode || '',
          country: data.country || '',
          adminPassword: ''
        });
      } else {
        setError('Institution not found');
      }
    } catch (err) {
      setError('Error loading settings: ' + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = () => {
    if (settings?.hasPassword) {
      setShowPasswordModal(true);
    } else {
      setIsEditing(true);
    }
  };

  const verifyPassword = async () => {
    try {
      // Use backend endpoint to verify password securely
      const response = await fetch('http://localhost:5000/api/institution/verify-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ password }),
      });

      const result = await response.json();

      if (result.success) {
        setShowPasswordModal(false);
        setPassword('');
        setIsEditing(true);
        setError('');
      } else {
        setError(result.error || 'Invalid admin password');
      }
    } catch (err) {
      setError('Error verifying password: ' + err.message);
    }
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);
      setError('');

      // Validate required fields
      if (!formData.institutionName.trim()) {
        setError('Institution name is required');
        return;
      }

      if (!formData.address.trim()) {
        setError('Address is required');
        return;
      }

      if (!formData.adminPassword.trim()) {
        setError('Admin password is required');
        return;
      }

      // Update institution document in Firestore
      const institutionRef = doc(db, 'institutions', institutionId);
      await updateDoc(institutionRef, {
        institutionName: formData.institutionName,
        address: formData.address,
        phone: formData.phone,
        website: formData.website,
        city: formData.city,
        state: formData.state,
        zipCode: formData.zipCode,
        country: formData.country,
        adminPassword: formData.adminPassword,
        updatedAt: new Date().toISOString()
      });

      setSuccess('Institution settings updated successfully! Changes will appear in PDFs immediately.');
      setIsEditing(false);
      await fetchSettings(); // Refresh data
      setFormData(prev => ({ ...prev, adminPassword: '' })); // Clear password

      // Also update backend cache if available
      try {
        await fetch('http://localhost:5000/api/institution', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            institutionData: {
              institutionName: formData.institutionName,
              address: formData.address,
              phone: formData.phone,
              website: formData.website,
              city: formData.city,
              state: formData.state,
              zipCode: formData.zipCode,
              country: formData.country
            },
            adminPassword: formData.adminPassword
          })
        });
        console.log('Backend cache updated successfully');
      } catch (backendError) {
        console.warn('Could not update backend cache:', backendError);
      }

      // Clear success message after 3 seconds
      setTimeout(() => {
        setSuccess('');
      }, 3000);
    } catch (err) {
      setError('Error saving settings: ' + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setError('');
    setSuccess('');
    // Reset form data to original settings
    if (settings) {
      setFormData({
        institutionName: settings.institutionName || '',
        address: settings.address || '',
        phone: settings.phone || '',
        website: settings.website || '',
        city: settings.city || '',
        state: settings.state || '',
        zipCode: settings.zipCode || '',
        country: settings.country || '',
        adminPassword: ''
      });
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          <h3 className="font-semibold">Access Denied</h3>
          <p>Only administrators can access institution settings.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg p-6 text-white mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <Building className="w-8 h-8 mr-3" />
            <div>
              <h1 className="text-2xl font-bold">Institution Settings</h1>
              <p className="text-blue-100">Manage your institution information and branding</p>
            </div>
          </div>
          {!isEditing && (
            <div className="flex space-x-3">
              <button
                onClick={fetchSettings}
                className="bg-white text-blue-600 px-4 py-2 rounded-lg font-medium hover:bg-blue-50 transition-colors flex items-center"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Refresh
              </button>
              <button
                onClick={handleEdit}
                className="bg-white text-blue-600 px-4 py-2 rounded-lg font-medium hover:bg-blue-50 transition-colors flex items-center"
              >
                <Edit className="w-4 h-4 mr-2" />
                Edit Settings
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Error/Success Messages */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
          {error}
        </div>
      )}
      
      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-4">
          {success}
        </div>
      )}

      {/* Settings Form */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="grid md:grid-cols-2 gap-6">
          {/* Institution Name */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Institution Name *
            </label>
            {isEditing ? (
              <input
                type="text"
                value={formData.institutionName}
                onChange={(e) => handleInputChange('institutionName', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter institution name"
              />
            ) : (
              <p className="text-gray-900 font-medium">{settings?.institutionName || 'Not set'}</p>
            )}
          </div>

          {/* Address */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Address *
            </label>
            {isEditing ? (
              <textarea
                value={formData.address}
                onChange={(e) => handleInputChange('address', e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter full address"
              />
            ) : (
              <p className="text-gray-900">{settings?.address || 'Not set'}</p>
            )}
          </div>

          {/* Phone */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Phone
            </label>
            {isEditing ? (
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter phone number"
              />
            ) : (
              <p className="text-gray-900">{settings?.phone || 'Not set'}</p>
            )}
          </div>

          {/* Website */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Website
            </label>
            {isEditing ? (
              <input
                type="url"
                value={formData.website}
                onChange={(e) => handleInputChange('website', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter website URL"
              />
            ) : (
              <p className="text-gray-900">{settings?.website || 'Not set'}</p>
            )}
          </div>

          {/* City */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              City
            </label>
            {isEditing ? (
              <input
                type="text"
                value={formData.city}
                onChange={(e) => handleInputChange('city', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter city"
              />
            ) : (
              <p className="text-gray-900">{settings?.city || 'Not set'}</p>
            )}
          </div>

          {/* State */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              State/Province
            </label>
            {isEditing ? (
              <input
                type="text"
                value={formData.state}
                onChange={(e) => handleInputChange('state', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter state or province"
              />
            ) : (
              <p className="text-gray-900">{settings?.state || 'Not set'}</p>
            )}
          </div>
          {/* Zip Code */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Zip/Postal Code
            </label>
            {isEditing ? (
              <input
                type="text"
                value={formData.zipCode}
                onChange={(e) => handleInputChange('zipCode', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter zip code"
              />
            ) : (
              <p className="text-gray-900">{settings?.zipCode || 'Not set'}</p>
            )}
          </div>

          {/* Country */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Country
            </label>
            {isEditing ? (
              <input
                type="text"
                value={formData.country}
                onChange={(e) => handleInputChange('country', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter country"
              />
            ) : (
              <p className="text-gray-900">{settings?.country || 'Not set'}</p>
            )}
          </div>

          {/* Admin Password - Only show when editing */}
          {isEditing && (
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Admin Password *
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={formData.adminPassword}
                  onChange={(e) => handleInputChange('adminPassword', e.target.value)}
                  className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter admin password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4 text-gray-400" />
                  ) : (
                    <Eye className="h-4 w-4 text-gray-400" />
                  )}
                </button>
              </div>
              <p className="text-sm text-gray-500 mt-1">
                This password will be required for future edits
              </p>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        {isEditing && (
          <div className="flex justify-end space-x-4 mt-6 pt-6 border-t border-gray-200">
            <button
              onClick={handleCancel}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors flex items-center"
            >
              <X className="w-4 h-4 mr-2" />
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center disabled:opacity-50"
            >
              {isSaving ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              {isSaving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        )}
      </div>

      {/* Password Verification Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <div className="flex items-center mb-4">
              <Lock className="w-6 h-6 text-blue-600 mr-3" />
              <h3 className="text-lg font-semibold">Enter Admin Password</h3>
            </div>

            <p className="text-gray-600 mb-4">
              Please enter the admin password to edit institution settings.
            </p>

            <div className="relative mb-4">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter password"
                onKeyPress={(e) => e.key === 'Enter' && verifyPassword()}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4 text-gray-400" />
                ) : (
                  <Eye className="h-4 w-4 text-gray-400" />
                )}
              </button>
            </div>

            {error && (
              <div className="text-red-600 text-sm mb-4">{error}</div>
            )}

            <div className="flex justify-end space-x-3">
              <button
                onClick={() => {
                  setShowPasswordModal(false);
                  setPassword('');
                  setError('');
                }}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={verifyPassword}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Verify
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InstitutionSettings;
