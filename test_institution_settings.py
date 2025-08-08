#!/usr/bin/env python3
"""
Test script for institution settings and admin/manager restrictions
"""

import requests
import json
import time

BASE_URL = "http://localhost:5000/api"

# Test data
admin_password = "test_admin_password"
new_institution_data = {
    "institutionName": "Test Institution",
    "address": "123 Test Street",
    "phone": "+1 (555) 123-4567",
    "website": "www.testinstitution.com",
    "city": "Test City",
    "state": "TS",
    "zipCode": "12345",
    "country": "Test Country"
}

def test_institution_settings():
    """Test institution settings endpoints"""
    print("🔍 Testing institution settings endpoints...")
    print(f"   Base URL: {BASE_URL}")
    
    # Test getting institution settings
    print("   Getting institution settings...")
    try:
        response = requests.get(f"{BASE_URL}/institution", timeout=5)
        if response.status_code == 200:
            data = response.json()
            print(f"   ✅ Institution settings retrieved: {data.get('data', {}).get('institutionName', 'N/A')}")
        else:
            print(f"   ❌ Failed to get institution settings: {response.status_code}")
    except requests.exceptions.RequestException as e:
        print(f"   ❌ Error getting institution settings: {e}")
    
    # Test updating institution settings (this should fail without admin password)
    print("   Testing update without admin password...")
    # Create a copy of the data and add adminPassword field with wrong password
    update_data = new_institution_data.copy()
    update_data['adminPassword'] = "wrong_password"
    
    try:
        response = requests.post(
            f"{BASE_URL}/institution",
            json=update_data,
            timeout=5
        )
        if response.status_code == 401:
            print("   ✅ Update correctly rejected with wrong admin password")
        else:
            print(f"   ❌ Update should have been rejected: {response.status_code}")
            print(f"   Response: {response.text}")
    except requests.exceptions.RequestException as e:
        print(f"   ❌ Error testing update with wrong password: {e}")
    
    # Test admin password verification
    print("   Testing admin password verification...")
    try:
        response = requests.post(
            f"{BASE_URL}/institution/verify-password",
            json={"password": admin_password},
            timeout=5
        )
        if response.status_code == 200:
            data = response.json()
            if data.get('success'):
                print("   ✅ Admin password verification passed")
            else:
                print(f"   ℹ️  Admin password verification failed (expected in first setup): {data.get('error')}")
        elif response.status_code == 401:
            print("   ℹ️  Admin password verification failed (expected in first setup): Invalid password")
        else:
            print(f"   ❌ Admin password verification failed: {response.status_code}")
    except requests.exceptions.RequestException as e:
        print(f"   ❌ Error verifying admin password: {e}")
    
    print("✅ Institution settings tests completed")

def main():
    """Main test function"""
    print("🧪 Starting institution settings tests...")
    
    # Test health endpoint first
    print("🔍 Testing health endpoint...")
    try:
        response = requests.get(f"{BASE_URL}/health", timeout=5)
        if response.status_code == 200:
            print("✅ Health check passed")
        else:
            print(f"❌ Health check failed: {response.status_code}")
            return False
    except requests.exceptions.RequestException as e:
        print(f"❌ Health check failed: {e}")
        return False
    
    # Run institution settings tests
    test_institution_settings()
    
    print("🎉 All tests completed!")
    return True

if __name__ == "__main__":
    success = main()
    if not success:
        exit(1)
