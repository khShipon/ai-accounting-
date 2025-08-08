// Quick fix script for user role
// Run this in browser console if role is showing as "Manager" instead of "Administrator"

async function fixUserRole() {
  try {
    // Get current user from Firebase Auth
    const user = window.firebase?.auth()?.currentUser;
    if (!user) {
      console.log('No user logged in');
      return;
    }

    console.log('Current user:', user.uid);

    // Get Firestore instance
    const db = window.firebase?.firestore();
    if (!db) {
      console.log('Firestore not available');
      return;
    }

    // Check institution document
    const institutionDoc = await db.collection('institutions').doc(user.uid).get();
    
    if (institutionDoc.exists) {
      const institutionData = institutionDoc.data();
      console.log('Institution data:', institutionData);
      
      // If user is admin of this institution, fix their role
      if (institutionData.adminUserId === user.uid) {
        console.log('User is institution admin, fixing role...');
        
        // Update user role to admin
        await db.collection('users').doc(user.uid).update({
          role: 'admin',
          updatedAt: new Date().toISOString()
        });
        
        console.log('Role fixed to admin! Please refresh the page.');
        alert('Role fixed to admin! Please refresh the page.');
        return true;
      } else {
        console.log('User is not the admin of this institution');
      }
    } else {
      console.log('No institution found for this user');
    }
    
    return false;
  } catch (error) {
    console.error('Error fixing role:', error);
    alert('Error fixing role: ' + error.message);
    return false;
  }
}

// Auto-run if needed
console.log('Role fix script loaded. Run fixUserRole() to fix role issue.');
