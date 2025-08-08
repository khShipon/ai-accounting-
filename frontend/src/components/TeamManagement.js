import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Users, 
  UserPlus, 
  Shield, 
  Mail, 
  Calendar,
  CheckCircle,
  XCircle,
  Clock,
  Edit3,
  Save,
  X,
  Eye,
  EyeOff
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { 
  collection, 
  query, 
  where, 
  getDocs, 
  doc, 
  updateDoc,
  deleteDoc,
  getDoc
} from 'firebase/firestore';
import { db } from '../firebase/config';

const TeamManagement = () => {
  const { t } = useTranslation();
  const { userProfile, userRole, isAdmin, inviteManager, updateUserProfile } = useAuth();
  const [managers, setManagers] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviting, setInviting] = useState(false);
  
  // Admin profile editing
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileData, setProfileData] = useState({
    institutionName: '',
    address: '',
    phone: '',
    website: '',
    city: '',
    state: '',
    zipCode: '',
    country: ''
  });
  const [adminPassword, setAdminPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [verifyingPassword, setVerifyingPassword] = useState(false);

  useEffect(() => {
    if (userProfile) {
      setProfileData({
        institutionName: userProfile.institutionName || '',
        address: userProfile.address || '',
        phone: userProfile.phone || '',
        website: userProfile.website || '',
        city: userProfile.city || '',
        state: userProfile.state || '',
        zipCode: userProfile.zipCode || '',
        country: userProfile.country || ''
      });
    }
  }, [userProfile]);

  useEffect(() => {
    if (isAdmin) {
      fetchTeamData();
    }
  }, [isAdmin]);

  const fetchTeamData = async () => {
    try {
      setLoading(true);
      
      // Fetch managers
      const managersQuery = query(
        collection(db, 'users'),
        where('institutionId', '==', userProfile.institutionId),
        where('role', '==', 'manager')
      );
      const managersSnapshot = await getDocs(managersQuery);
      const managersData = managersSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setManagers(managersData);

      // Fetch pending invitations
      const invitationsQuery = query(
        collection(db, 'invitations'),
        where('institutionId', '==', userProfile.institutionId),
        where('status', '==', 'pending')
      );
      const invitationsSnapshot = await getDocs(invitationsQuery);
      const invitationsData = invitationsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setInvitations(invitationsData);

    } catch (err) {
      setError('Error fetching team data: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleInviteManager = async (e) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;

    setInviting(true);
    setError('');
    setSuccess('');

    try {
      await inviteManager(inviteEmail.trim());
      setSuccess(`Invitation sent to ${inviteEmail}`);
      setInviteEmail('');
      await fetchTeamData();
    } catch (err) {
      setError(err.message);
    } finally {
      setInviting(false);
    }
  };

  const handleCancelInvitation = async (invitationId) => {
    if (!window.confirm('Are you sure you want to cancel this invitation?')) {
      return;
    }

    try {
      await deleteDoc(doc(db, 'invitations', invitationId));
      setSuccess('Invitation cancelled');
      await fetchTeamData();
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
      await fetchTeamData();
    } catch (err) {
      setError('Error deactivating manager: ' + err.message);
    }
  };

  const handleVerifyPassword = async () => {
    if (!adminPassword) {
      setError('Please enter your admin password');
      return;
    }

    setVerifyingPassword(true);
    setError('');

    try {
      // Get institution data from Firebase
      const institutionDoc = await getDoc(doc(db, 'institutions', userProfile.institutionId));

      if (institutionDoc.exists()) {
        const institutionData = institutionDoc.data();

        // Check if the entered password matches the admin password
        if (institutionData.adminPassword === adminPassword) {
          setEditingProfile(true);
          setAdminPassword('');
          setSuccess('Password verified. You can now edit your profile.');
        } else {
          setError('Invalid admin password');
        }
      } else {
        setError('Institution data not found');
      }
    } catch (err) {
      setError('Error verifying password: ' + err.message);
    } finally {
      setVerifyingPassword(false);
    }
  };

  const handleSaveProfile = async () => {
    try {
      setLoading(true);
      await updateUserProfile(profileData);
      setSuccess('Profile updated successfully');
      setEditingProfile(false);
    } catch (err) {
      setError('Error updating profile: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setEditingProfile(false);
    setAdminPassword('');
    setError('');
    // Reset profile data
    setProfileData({
      institutionName: userProfile.institutionName || '',
      address: userProfile.address || '',
      phone: userProfile.phone || '',
      website: userProfile.website || '',
      city: userProfile.city || '',
      state: userProfile.state || '',
      zipCode: userProfile.zipCode || '',
      country: userProfile.country || ''
    });
  };

  if (!isAdmin) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          <h3 className="font-semibold">Access Denied</h3>
          <p>Only administrators can access team management.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
            <Users className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{t('teamManagement')}</h1>
            <p className="text-gray-600">Manage your institution's team members</p>
          </div>
        </div>

        {/* Status Messages */}
        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}

        {success && (
          <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-green-600 text-sm">{success}</p>
          </div>
        )}
      </div>

      {/* Admin Profile Section */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <Shield className="w-6 h-6 text-blue-600" />
            <h2 className="text-xl font-semibold text-gray-900">Admin Profile</h2>
          </div>
          {!editingProfile && (
            <button
              onClick={() => setEditingProfile(false)}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Edit3 className="w-4 h-4" />
              <span>Edit Profile</span>
            </button>
          )}
        </div>

        {!editingProfile ? (
          // Password Verification Form
          <div className="max-w-md">
            <p className="text-gray-600 mb-4">Enter your admin password to edit your profile:</p>
            <div className="space-y-4">
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full pr-12 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              <button
                onClick={handleVerifyPassword}
                disabled={verifyingPassword || !adminPassword}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {verifyingPassword ? 'Verifying...' : 'Verify Password'}
              </button>
            </div>
          </div>
        ) : (
          // Profile Edit Form
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Institution Name *
              </label>
              <input
                type="text"
                value={profileData.institutionName}
                onChange={(e) => setProfileData({...profileData, institutionName: e.target.value})}
                className="w-full py-3 px-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Phone
              </label>
              <input
                type="tel"
                value={profileData.phone}
                onChange={(e) => setProfileData({...profileData, phone: e.target.value})}
                className="w-full py-3 px-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Address
              </label>
              <textarea
                value={profileData.address}
                onChange={(e) => setProfileData({...profileData, address: e.target.value})}
                rows={3}
                className="w-full py-3 px-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Website
              </label>
              <input
                type="url"
                value={profileData.website}
                onChange={(e) => setProfileData({...profileData, website: e.target.value})}
                className="w-full py-3 px-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                City
              </label>
              <input
                type="text"
                value={profileData.city}
                onChange={(e) => setProfileData({...profileData, city: e.target.value})}
                className="w-full py-3 px-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div className="md:col-span-2 flex space-x-4">
              <button
                onClick={handleSaveProfile}
                disabled={loading}
                className="flex items-center space-x-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
              >
                <Save className="w-4 h-4" />
                <span>{loading ? 'Saving...' : 'Save Changes'}</span>
              </button>
              <button
                onClick={handleCancelEdit}
                className="flex items-center space-x-2 px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                <X className="w-4 h-4" />
                <span>Cancel</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Manager Invitation Section */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center space-x-3 mb-6">
          <UserPlus className="w-6 h-6 text-green-600" />
          <h2 className="text-xl font-semibold text-gray-900">Invite Manager</h2>
        </div>

        <form onSubmit={handleInviteManager} className="max-w-md">
          <div className="flex space-x-4">
            <div className="flex-1">
              <input
                type="email"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="Enter manager's email"
                className="w-full py-3 px-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            <button
              type="submit"
              disabled={inviting || !inviteEmail.trim()}
              className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {inviting ? 'Sending...' : 'Send Invite'}
            </button>
          </div>
        </form>

        <div className="mt-4 text-sm text-gray-600">
          <p>• Managers can view and manage accounting data</p>
          <p>• You can invite up to 100 managers</p>
          <p>• Invited managers will receive an email with setup instructions</p>
        </div>
      </div>

      {/* Pending Invitations */}
      {invitations.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3 mb-6">
            <Clock className="w-6 h-6 text-yellow-600" />
            <h2 className="text-xl font-semibold text-gray-900">Pending Invitations</h2>
          </div>

          <div className="space-y-4">
            {invitations.map((invitation) => (
              <div key={invitation.id} className="flex items-center justify-between p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Mail className="w-5 h-5 text-yellow-600" />
                  <div>
                    <p className="font-medium text-gray-900">{invitation.email}</p>
                    <p className="text-sm text-gray-600">
                      Invited on {new Date(invitation.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => handleCancelInvitation(invitation.id)}
                  className="px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  Cancel
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Active Managers */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center space-x-3 mb-6">
          <Users className="w-6 h-6 text-blue-600" />
          <h2 className="text-xl font-semibold text-gray-900">
            Active Managers ({managers.filter(m => m.isActive).length})
          </h2>
        </div>

        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="text-gray-600 mt-2">Loading managers...</p>
          </div>
        ) : managers.length === 0 ? (
          <div className="text-center py-8">
            <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No managers yet. Invite your first manager!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {managers.map((manager) => (
              <div key={manager.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <Users className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{manager.email}</p>
                    <div className="flex items-center space-x-4 text-sm text-gray-600">
                      <span className="flex items-center space-x-1">
                        <Calendar className="w-4 h-4" />
                        <span>Joined {new Date(manager.createdAt).toLocaleDateString()}</span>
                      </span>
                      <span className={`flex items-center space-x-1 ${
                        manager.isActive ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {manager.isActive ? (
                          <>
                            <CheckCircle className="w-4 h-4" />
                            <span>Active</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-4 h-4" />
                            <span>Inactive</span>
                          </>
                        )}
                      </span>
                    </div>
                  </div>
                </div>
                {manager.isActive && (
                  <button
                    onClick={() => handleDeactivateManager(manager.id)}
                    className="px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    Deactivate
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Institution Stats */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Institution Statistics</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600">{managers.filter(m => m.isActive).length}</div>
            <div className="text-gray-600">Active Managers</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-yellow-600">{invitations.length}</div>
            <div className="text-gray-600">Pending Invitations</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600">
              {100 - managers.filter(m => m.isActive).length - invitations.length}
            </div>
            <div className="text-gray-600">Available Slots</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeamManagement;
