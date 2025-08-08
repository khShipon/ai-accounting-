import React from 'react';
import { useAuth } from '../contexts/AuthContext';

const DebugUserRole = () => {
  const { currentUser, userProfile, userRole, isAdmin, isManager, forceSetAsAdmin } = useAuth();

  const handleForceAdmin = async () => {
    if (currentUser) {
      const success = await forceSetAsAdmin(currentUser.uid);
      if (success) {
        alert('Role forced to admin! Page will reload.');
        window.location.reload();
      } else {
        alert('Failed to force admin role');
      }
    }
  };

  if (!currentUser) {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 bg-white border border-gray-300 rounded-lg p-4 shadow-lg max-w-sm">
      <h3 className="font-bold text-sm mb-2">Debug User Info</h3>
      <div className="text-xs space-y-1">
        <div><strong>Email:</strong> {currentUser.email}</div>
        <div><strong>UID:</strong> {currentUser.uid}</div>
        <div><strong>Role:</strong> {userRole || 'Not set'}</div>
        <div><strong>Is Admin:</strong> {isAdmin ? 'Yes' : 'No'}</div>
        <div><strong>Is Manager:</strong> {isManager ? 'Yes' : 'No'}</div>
        <div><strong>Institution ID:</strong> {userProfile?.institutionId || 'Not set'}</div>
        <div><strong>Institution Name:</strong> {userProfile?.institutionName || 'Not set'}</div>
      </div>
      
      {userRole !== 'admin' && (
        <button 
          onClick={handleForceAdmin}
          className="mt-2 px-3 py-1 bg-red-500 text-white text-xs rounded hover:bg-red-600"
        >
          Force Admin Role
        </button>
      )}
      
      <div className="mt-2 text-xs text-gray-500">
        This debug panel will be removed in production
      </div>
    </div>
  );
};

export default DebugUserRole;
