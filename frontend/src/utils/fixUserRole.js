import { doc, updateDoc, getDoc } from 'firebase/firestore';
import { db } from '../firebase/config';

/**
 * Fix user role to admin if they are the institution owner
 */
export const fixUserRoleToAdmin = async (userId) => {
  try {
    console.log('Fixing user role for:', userId);
    
    // Check if user has an institution with their ID
    const institutionDoc = await getDoc(doc(db, 'institutions', userId));
    
    if (institutionDoc.exists()) {
      const institutionData = institutionDoc.data();
      
      // If user is the admin of this institution, fix their role
      if (institutionData.adminUserId === userId) {
        console.log('User is institution admin, fixing role...');
        
        // Update user role to admin
        await updateDoc(doc(db, 'users', userId), {
          role: 'admin',
          updatedAt: new Date().toISOString()
        });
        
        console.log('User role fixed to admin');
        return true;
      }
    }
    
    return false;
  } catch (error) {
    console.error('Error fixing user role:', error);
    return false;
  }
};

/**
 * Check and fix user role on login
 */
export const checkAndFixUserRole = async (user) => {
  try {
    const userDoc = await getDoc(doc(db, 'users', user.uid));
    
    if (userDoc.exists()) {
      const userData = userDoc.data();
      
      // If user role is not admin but they own an institution, fix it
      if (userData.role !== 'admin') {
        const fixed = await fixUserRoleToAdmin(user.uid);
        if (fixed) {
          // Return updated user data
          const updatedDoc = await getDoc(doc(db, 'users', user.uid));
          return updatedDoc.data();
        }
      }
      
      return userData;
    }
    
    return null;
  } catch (error) {
    console.error('Error checking user role:', error);
    return null;
  }
};
