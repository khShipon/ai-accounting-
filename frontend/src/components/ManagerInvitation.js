import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Users, Mail, Plus, Trash2, UserCheck, UserX, Clock } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { collection, query, where, getDocs, doc, deleteDoc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase/config';

const ManagerInvitation = () => {
  const { t } = useTranslation();
  const { isAdmin, institutionId, inviteManager, userProfile } = useAuth();
  const [managers, setManagers] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [newManagerEmail, setNewManagerEmail] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (isAdmin && institutionId) {
      fetchManagers();
      fetchInvitations();
    }
  }, [isAdmin, institutionId]);

  const fetchManagers = async () => {
    try {
      const managersQuery = query(
        collection(db, 'users'),
        where('institutionId', '==', institutionId),
        where('role', '==', 'manager'),
        where('isActive', '==', true)
      );
      
      const managersSnapshot = await getDocs(managersQuery);
      const managersData = managersSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      setManagers(managersData);
    } catch (err) {
      console.error('Error fetching managers:', err);
    }
  };

  const fetchInvitations = async () => {
    try {
      const invitationsQuery = query(
        collection(db, 'invitations'),
        where('institutionId', '==', institutionId),
        where('status', '==', 'pending')
      );
      
      const invitationsSnapshot = await getDocs(invitationsQuery);
      const invitationsData = invitationsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      setInvitations(invitationsData);
      setIsLoading(false);
    } catch (err) {
      console.error('Error fetching invitations:', err);
      setIsLoading(false);
    }
  };

  const handleInviteManager = async (e) => {
    e.preventDefault();
    
    if (!newManagerEmail.trim()) {
      setError('Please enter an email address');
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newManagerEmail)) {
      setError('Please enter a valid email address');
      return;
    }

    // Check if already invited or is a manager
    const existingManager = managers.find(m => m.email === newManagerEmail);
    const existingInvitation = invitations.find(i => i.email === newManagerEmail);
    
    if (existingManager) {
      setError('This email is already a manager');
      return;
    }
    
    if (existingInvitation) {
      setError('Invitation already sent to this email');
      return;
    }

    setIsSending(true);
    setError('');

    try {
      const result = await inviteManager(newManagerEmail);
      
      if (result.success) {
        setSuccess(`Invitation sent to ${newManagerEmail}`);
        setNewManagerEmail('');
        await fetchInvitations(); // Refresh invitations
        
        // Generate invitation link
        const invitationLink = `${window.location.origin}/accept-invitation/${result.invitationId}`;
        
        // Show invitation details
        alert(`Manager invitation created successfully!

Invitation Link: ${invitationLink}

Please share this link with ${newManagerEmail}. They can use this link to create their manager account.

Note: This is a demo. In production, an email would be sent automatically.`);
        
        // Clear success message after 5 seconds
        setTimeout(() => setSuccess(''), 5000);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSending(false);
    }
  };

  const handleCancelInvitation = async (invitationId) => {
    try {
      await deleteDoc(doc(db, 'invitations', invitationId));
      setSuccess('Invitation cancelled');
      await fetchInvitations();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Error cancelling invitation: ' + err.message);
    }
  };

  const handleDeactivateManager = async (managerId) => {
    if (!window.confirm('Are you sure you want to deactivate this manager?')) {
      return;
    }

    try {
      await updateDoc(doc(db, 'users', managerId), {
        isActive: false,
        deactivatedAt: new Date().toISOString()
      });
      
      setSuccess('Manager deactivated');
      await fetchManagers();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Error deactivating manager: ' + err.message);
    }
  };

  if (!isAdmin) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          <h3 className="font-semibold">Access Denied</h3>
          <p>Only administrators can manage team members.</p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const totalManagers = managers.length;
  const maxManagers = userProfile?.maxManagers || 100;
  const remainingSlots = maxManagers - totalManagers;

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg p-6 text-white mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <Users className="w-8 h-8 mr-3" />
            <div>
              <h1 className="text-2xl font-bold">Team Management</h1>
              <p className="text-blue-100">Invite and manage your accounting team</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold">{totalManagers}/{maxManagers}</div>
            <div className="text-sm text-blue-100">Managers</div>
          </div>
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

      {/* Invite New Manager */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
          <Mail className="w-5 h-5 mr-2" />
          Invite New Manager
        </h2>
        
        {remainingSlots > 0 ? (
          <form onSubmit={handleInviteManager} className="flex gap-4">
            <div className="flex-1">
              <input
                type="email"
                value={newManagerEmail}
                onChange={(e) => setNewManagerEmail(e.target.value)}
                placeholder="Enter manager's email address"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                disabled={isSending}
              />
            </div>
            <button
              type="submit"
              disabled={isSending}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center disabled:opacity-50"
            >
              {isSending ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              ) : (
                <Plus className="w-4 h-4 mr-2" />
              )}
              {isSending ? 'Sending...' : 'Send Invitation'}
            </button>
          </form>
        ) : (
          <div className="bg-yellow-50 border border-yellow-200 text-yellow-700 px-4 py-3 rounded-lg">
            <p>Maximum manager limit reached ({maxManagers}). Please deactivate a manager to invite new ones.</p>
          </div>
        )}
        
        <p className="text-sm text-gray-500 mt-2">
          Remaining slots: {remainingSlots} of {maxManagers}
        </p>
      </div>

      {/* Pending Invitations */}
      {invitations.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
            <Clock className="w-5 h-5 mr-2" />
            Pending Invitations ({invitations.length})
          </h2>

          <div className="space-y-3">
            {invitations.map((invitation) => (
              <div key={invitation.id} className="flex items-center justify-between p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">{invitation.email}</p>
                  <p className="text-sm text-gray-500">
                    Invited on {new Date(invitation.invitedAt).toLocaleDateString()}
                  </p>
                </div>
                <button
                  onClick={() => handleCancelInvitation(invitation.id)}
                  className="text-red-600 hover:text-red-800 transition-colors flex items-center"
                >
                  <Trash2 className="w-4 h-4 mr-1" />
                  Cancel
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Active Managers */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
          <UserCheck className="w-5 h-5 mr-2" />
          Active Managers ({managers.length})
        </h2>

        {managers.length > 0 ? (
          <div className="space-y-3">
            {managers.map((manager) => (
              <div key={manager.id} className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">{manager.email}</p>
                  <p className="text-sm text-gray-500">
                    Joined on {new Date(manager.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <button
                  onClick={() => handleDeactivateManager(manager.id)}
                  className="text-red-600 hover:text-red-800 transition-colors flex items-center"
                >
                  <UserX className="w-4 h-4 mr-1" />
                  Deactivate
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <Users className="w-12 h-12 mx-auto mb-3 text-gray-300" />
            <p>No managers yet. Invite your first manager to get started!</p>
          </div>
        )}
      </div>

      {/* Instructions */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-6">
        <h3 className="font-semibold text-blue-900 mb-2">How Manager Invitations Work:</h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Managers can view and add transactions but cannot edit existing ones</li>
          <li>• Only administrators can edit transactions and institution settings</li>
          <li>• Managers have access to all reports and PDF generation</li>
          <li>• You can invite up to {maxManagers} managers total</li>
          <li>• Invitation links are valid until used or cancelled</li>
        </ul>
      </div>
    </div>
  );
};

export default ManagerInvitation;
