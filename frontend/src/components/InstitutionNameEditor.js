import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';
import { Building, Edit, Save, X, Check } from 'lucide-react';
import { doc, updateDoc, getDoc } from 'firebase/firestore';
import { db } from '../firebase/config';

const InstitutionNameEditor = () => {
  const { t } = useTranslation();
  const { userProfile, isAdmin, institutionId, currentUser } = useAuth();
  const { showSuccess, showError } = useNotification();
  const [isEditing, setIsEditing] = useState(false);
  const [institutionName, setInstitutionName] = useState('');
  const [originalName, setOriginalName] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    fetchInstitutionName();
  }, [institutionId]);

  const fetchInstitutionName = async () => {
    try {
      if (!institutionId) return;
      
      const institutionDoc = await getDoc(doc(db, 'institutions', institutionId));
      if (institutionDoc.exists()) {
        const name = institutionDoc.data().institutionName || 'AI Accounting Guru';
        setInstitutionName(name);
        setOriginalName(name);
      }
    } catch (error) {
      console.error('Error fetching institution name:', error);
      setInstitutionName('AI Accounting Guru');
      setOriginalName('AI Accounting Guru');
    }
  };

  const handleEdit = () => {
    if (!isAdmin) {
      showError('Access Denied', 'Only admin can edit institution name');
      return;
    }
    setIsEditing(true);
  };

  const handleSave = async () => {
    if (!institutionName.trim()) {
      showError('Validation Error', 'Institution name cannot be empty');
      return;
    }

    setIsLoading(true);
    try {
      // Update Firestore
      const institutionRef = doc(db, 'institutions', institutionId);
      await updateDoc(institutionRef, {
        institutionName: institutionName.trim(),
        updatedAt: new Date().toISOString(),
        updatedBy: currentUser.uid
      });

      // Update backend cache
      try {
        await fetch('http://localhost:5000/api/institution', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            institutionData: {
              institutionName: institutionName.trim()
            }
          })
        });
      } catch (backendError) {
        console.warn('Could not update backend cache:', backendError);
      }

      setOriginalName(institutionName.trim());
      setIsEditing(false);
      showSuccess('Success', 'Institution name updated successfully! Changes will appear in PDFs immediately.');
      
    } catch (error) {
      console.error('Error updating institution name:', error);
      showError('Error', 'Failed to update institution name: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    setInstitutionName(originalName);
    setIsEditing(false);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      handleCancel();
    }
  };

  return (
    <div className="glass-effect border border-white/20 rounded-2xl p-6 backdrop-blur-xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center">
            <Building className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-sm font-medium text-white/80">Institution Name</h3>
            {isEditing ? (
              <div className="flex items-center space-x-2 mt-1">
                <input
                  type="text"
                  value={institutionName}
                  onChange={(e) => setInstitutionName(e.target.value)}
                  onKeyPress={handleKeyPress}
                  className="bg-white/20 border border-white/30 rounded-lg px-3 py-1 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/40 focus:border-white/50 text-lg font-bold"
                  placeholder="Enter institution name..."
                  autoFocus
                />
              </div>
            ) : (
              <p className="text-xl font-bold text-white mt-1">
                {institutionName || 'AI Accounting Guru'}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {isEditing ? (
            <>
              <button
                onClick={handleSave}
                disabled={isLoading}
                className="p-2 bg-green-500 text-white rounded-xl hover:bg-green-600 transition-colors disabled:opacity-50"
                title="Save changes"
              >
                {isLoading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <Check className="w-4 h-4" />
                )}
              </button>
              <button
                onClick={handleCancel}
                disabled={isLoading}
                className="p-2 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-colors disabled:opacity-50"
                title="Cancel editing"
              >
                <X className="w-4 h-4" />
              </button>
            </>
          ) : (
            <button
              onClick={handleEdit}
              className={`p-2 rounded-xl transition-colors ${
                isAdmin 
                  ? 'bg-blue-500 text-white hover:bg-blue-600' 
                  : 'bg-gray-400 text-gray-200 cursor-not-allowed'
              }`}
              title={isAdmin ? "Edit institution name" : "Only admin can edit"}
              disabled={!isAdmin}
            >
              <Edit className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {!isAdmin && (
        <div className="mt-3 text-xs text-white/60 flex items-center">
          <span className="mr-1">ℹ️</span>
          Only admin can edit institution name. This name appears on all PDF reports.
        </div>
      )}
    </div>
  );
};

export default InstitutionNameEditor;
