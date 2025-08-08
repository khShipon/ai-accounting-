import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  sendEmailVerification
} from 'firebase/auth';
import { doc, setDoc, getDoc, collection, query, where, getDocs, updateDoc } from 'firebase/firestore';
import { auth, db } from '../firebase/config';
import { checkAndFixUserRole } from '../utils/fixUserRole';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [userRole, setUserRole] = useState(null); // 'admin' or 'manager'
  const [institutionId, setInstitutionId] = useState(null);
  const [loading, setLoading] = useState(true);

  // Sign up function - Creates admin user and institution
  const signup = async (email, password, institutionData) => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Update user profile
      await updateProfile(user, {
        displayName: institutionData.institutionName
      });

      // Create institution document
      const institutionRef = doc(db, 'institutions', user.uid);
      await setDoc(institutionRef, {
        institutionName: institutionData.institutionName,
        address: institutionData.address,
        phone: institutionData.phone || '',
        website: institutionData.website || '',
        city: institutionData.city || '',
        state: institutionData.state || '',
        zipCode: institutionData.zipCode || '',
        country: institutionData.country || '',
        adminPassword: password, // Store signup password as admin password
        adminUserId: user.uid,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        managerCount: 0,
        maxManagers: 100
      });

      // Create user profile document
      const userProfileData = {
        email: user.email,
        role: 'admin',
        institutionId: user.uid,
        institutionName: institutionData.institutionName,
        createdAt: new Date().toISOString(),
        isActive: true
      };

      console.log('Creating user profile with data:', userProfileData);
      await setDoc(doc(db, 'users', user.uid), userProfileData);

      // Wait a bit for Firestore to sync
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Force set role immediately after creation
      setUserRole('admin');
      setInstitutionId(user.uid);

      // Force refresh user profile to ensure role is loaded
      const profile = await getUserProfile(user.uid);
      setUserProfile(profile);

      // Send email verification
      await sendEmailVerification(user);

      console.log('Signup completed - User role set to admin');
      return userCredential;
    } catch (error) {
      throw error;
    }
  };

  // Sign in function
  const signin = async (email, password) => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      return userCredential;
    } catch (error) {
      throw error;
    }
  };

  // Manager invitation function (admin only)
  const inviteManager = async (managerEmail) => {
    try {
      if (userRole !== 'admin') {
        throw new Error('Only admin can invite managers');
      }

      // Check manager count limit
      const institutionDoc = await getDoc(doc(db, 'institutions', institutionId));
      const institutionData = institutionDoc.data();

      if (institutionData.managerCount >= institutionData.maxManagers) {
        throw new Error('Maximum manager limit reached (100)');
      }

      // Create invitation document
      const invitationRef = doc(collection(db, 'invitations'));
      await setDoc(invitationRef, {
        email: managerEmail,
        institutionId: institutionId,
        institutionName: institutionData.institutionName,
        invitedBy: currentUser.uid,
        invitedAt: new Date().toISOString(),
        status: 'pending',
        role: 'manager'
      });

      // TODO: Send email invitation (implement email service)

      return { success: true, invitationId: invitationRef.id };
    } catch (error) {
      throw error;
    }
  };

  // Accept manager invitation
  const acceptInvitation = async (invitationId, password) => {
    try {
      const invitationDoc = await getDoc(doc(db, 'invitations', invitationId));

      if (!invitationDoc.exists()) {
        throw new Error('Invalid invitation');
      }

      const invitation = invitationDoc.data();

      if (invitation.status !== 'pending') {
        throw new Error('Invitation already used or expired');
      }

      // Create manager account
      const userCredential = await createUserWithEmailAndPassword(auth, invitation.email, password);
      const user = userCredential.user;

      // Create user profile
      await setDoc(doc(db, 'users', user.uid), {
        email: user.email,
        role: 'manager',
        institutionId: invitation.institutionId,
        institutionName: invitation.institutionName,
        createdAt: new Date().toISOString(),
        isActive: true
      });

      // Update invitation status
      await updateDoc(doc(db, 'invitations', invitationId), {
        status: 'accepted',
        acceptedAt: new Date().toISOString(),
        userId: user.uid
      });

      // Update manager count
      const institutionRef = doc(db, 'institutions', invitation.institutionId);
      const institutionDoc = await getDoc(institutionRef);
      const currentCount = institutionDoc.data().managerCount || 0;
      await updateDoc(institutionRef, {
        managerCount: currentCount + 1
      });

      return userCredential;
    } catch (error) {
      throw error;
    }
  };

  // Update user profile function (admin only)
  const updateUserProfile = async (profileData) => {
    try {
      if (userRole !== 'admin') {
        throw new Error('Only admin can update institution profile');
      }

      // Update institution document
      const institutionRef = doc(db, 'institutions', institutionId);
      await updateDoc(institutionRef, {
        institutionName: profileData.institutionName,
        address: profileData.address,
        phone: profileData.phone || '',
        website: profileData.website || '',
        city: profileData.city || '',
        state: profileData.state || '',
        zipCode: profileData.zipCode || '',
        country: profileData.country || '',
        updatedAt: new Date().toISOString()
      });

      // Update user profile document
      await updateDoc(doc(db, 'users', currentUser.uid), {
        institutionName: profileData.institutionName,
        updatedAt: new Date().toISOString()
      });

      // Update Firebase Auth profile
      await updateProfile(currentUser, {
        displayName: profileData.institutionName
      });

      // Refresh user profile
      const updatedProfile = await getUserProfile(currentUser.uid);
      setUserProfile(updatedProfile);

      return updatedProfile;
    } catch (error) {
      throw error;
    }
  };

  // Sign out function
  const logout = async () => {
    try {
      await signOut(auth);
      setUserProfile(null);
    } catch (error) {
      throw error;
    }
  };

  // Get user profile from Firestore with role and institution data
  const getUserProfile = async (uid) => {
    try {
      const docRef = doc(db, 'users', uid);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const userData = docSnap.data();
        console.log('User data from Firestore:', userData);
        console.log('User role:', userData.role);

        // Double check if user should be admin
        if (userData.role !== 'admin' && userData.institutionId === uid) {
          console.log('User owns institution but role is not admin, fixing...');
          // Fix role to admin
          await updateDoc(doc(db, 'users', uid), {
            role: 'admin',
            updatedAt: new Date().toISOString()
          });
          userData.role = 'admin';
          console.log('Role fixed to admin');
        }

        setUserRole(userData.role);
        setInstitutionId(userData.institutionId);

        // Load institution data if user is admin
        if (userData.role === 'admin') {
          const institutionDoc = await getDoc(doc(db, 'institutions', userData.institutionId));
          if (institutionDoc.exists()) {
            const institutionData = institutionDoc.data();
            return {
              ...userData,
              ...institutionData
            };
          }
        }

        return userData;
      } else {
        return null;
      }
    } catch (error) {
      console.error('Error getting user profile:', error);
      return null;
    }
  };

  // Auth state listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);

      if (user) {
        // Check and fix user role first
        const userData = await checkAndFixUserRole(user);

        if (userData) {
          setUserRole(userData.role);
          setInstitutionId(userData.institutionId);

          // Load full profile
          const profile = await getUserProfile(user.uid);
          setUserProfile(profile);
        } else {
          // Fallback to normal profile loading
          const profile = await getUserProfile(user.uid);
          setUserProfile(profile);
        }
      } else {
        setUserProfile(null);
        setUserRole(null);
        setInstitutionId(null);
      }

      setLoading(false);
    });

    return unsubscribe;
  }, []);

  // Force refresh user profile
  const refreshUserProfile = async () => {
    if (currentUser) {
      const profile = await getUserProfile(currentUser.uid);
      setUserProfile(profile);
    }
  };

  // Force set user as admin (for signup users)
  const forceSetAsAdmin = async (userId) => {
    try {
      console.log('Force setting user as admin:', userId);

      // Update user document
      await updateDoc(doc(db, 'users', userId), {
        role: 'admin',
        updatedAt: new Date().toISOString()
      });

      // Update local state
      setUserRole('admin');

      // Refresh profile
      const profile = await getUserProfile(userId);
      setUserProfile(profile);

      console.log('User successfully set as admin');
      return true;
    } catch (error) {
      console.error('Error setting user as admin:', error);
      return false;
    }
  };



  const value = {
    currentUser,
    userProfile,
    userRole,
    institutionId,
    signup,
    signin,
    logout,
    updateUserProfile,
    getUserProfile,
    refreshUserProfile,
    forceSetAsAdmin,
    inviteManager,
    acceptInvitation,
    loading,
    isAdmin: userRole === 'admin',
    isManager: userRole === 'manager'
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
