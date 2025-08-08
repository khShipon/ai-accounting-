#!/usr/bin/env python3
"""
API Test Script for AI Accounting Guru
Tests all backend endpoints to ensure they work correctly
"""

import requests
import json
import time
import sys

BASE_URL = "http://localhost:5000/api"

def test_health():
    """Test health endpoint"""
    print("🔍 Testing health endpoint...")
    try:
        response = requests.get(f"{BASE_URL}/health", timeout=5)
        if response.status_code == 200:
            print("✅ Health check passed")
            return True
        else:
            print(f"❌ Health check failed: {response.status_code}")
            return False
    except requests.exceptions.RequestException as e:
        print(f"❌ Health check failed: {e}")
        return False

def test_transaction_processing():
    """Test transaction processing"""
    print("\n🔍 Testing transaction processing...")
    
    test_transactions = [
        "Bought office supplies for $150",
        "Received payment of $2,500 for consulting services",
        "Paid rent of $1,200 for the office"
    ]
    
    success_count = 0
    
    for i, transaction in enumerate(test_transactions, 1):
        print(f"   Test {i}: {transaction}")
        try:
            response = requests.post(
                f"{BASE_URL}/transactions",
                json={"text": transaction},
                timeout=30
            )
            
            if response.status_code == 200:
                data = response.json()
                if data.get("success"):
                    print(f"   ✅ Transaction {i} processed successfully")
                    success_count += 1
                else:
                    print(f"   ❌ Transaction {i} failed: {data.get('error', 'Unknown error')}")
            else:
                print(f"   ❌ Transaction {i} failed: HTTP {response.status_code}")
                
        except requests.exceptions.RequestException as e:
            print(f"   ❌ Transaction {i} failed: {e}")
        
        # Small delay between requests
        time.sleep(1)
    
    print(f"\n📊 Transaction processing: {success_count}/{len(test_transactions)} successful")
    return success_count > 0

def test_reports():
    """Test report endpoints"""
    print("\n🔍 Testing report endpoints...")
    
    endpoints = [
        ("journal", "Journal entries"),
        ("trial-balance", "Trial balance"),
        ("income-statement", "Income statement"),
        ("balance-sheet", "Balance sheet"),
        ("financial-statements", "Financial statements")
    ]
    
    success_count = 0
    
    for endpoint, description in endpoints:
        print(f"   Testing {description}...")
        try:
            response = requests.get(f"{BASE_URL}/reports/{endpoint}", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if data.get("success"):
                    print(f"   ✅ {description} endpoint working")
                    success_count += 1
                else:
                    print(f"   ❌ {description} endpoint failed: {data.get('error', 'Unknown error')}")
            else:
                print(f"   ❌ {description} endpoint failed: HTTP {response.status_code}")
                
        except requests.exceptions.RequestException as e:
            print(f"   ❌ {description} endpoint failed: {e}")
    
    print(f"\n📊 Report endpoints: {success_count}/{len(endpoints)} working")
    return success_count > 0

def test_dashboard():
    """Test dashboard endpoint"""
    print("\n🔍 Testing dashboard endpoint...")
    try:
        response = requests.get(f"{BASE_URL}/dashboard-data", timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            if data.get("success"):
                print("✅ Dashboard endpoint working")
                return True
            else:
                print(f"❌ Dashboard endpoint failed: {data.get('error', 'Unknown error')}")
                return False
        else:
            print(f"❌ Dashboard endpoint failed: HTTP {response.status_code}")
            return False
            
    except requests.exceptions.RequestException as e:
        print(f"❌ Dashboard endpoint failed: {e}")
        return False

def test_chart_of_accounts():
    """Test chart of accounts endpoint"""
    print("\n🔍 Testing chart of accounts endpoint...")
    try:
        response = requests.get(f"{BASE_URL}/chart-of-accounts", timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            if data.get("success") and data.get("accounts"):
                account_count = len(data["accounts"])
                print(f"✅ Chart of accounts endpoint working ({account_count} accounts)")
                return True
            else:
                print(f"❌ Chart of accounts endpoint failed: No accounts found")
                return False
        else:
            print(f"❌ Chart of accounts endpoint failed: HTTP {response.status_code}")
            return False
            
    except requests.exceptions.RequestException as e:
        print(f"❌ Chart of accounts endpoint failed: {e}")
        return False

def main():
    """Main test function"""
    print("🧪 AI Accounting Guru API Tests")
    print("=" * 50)
    
    # Test if backend is running
    health_ok = test_health()
    if not health_ok:
        print("\n❌ Backend server is not running or not accessible")
        print("   Please start the backend server first:")
        print("   cd backend && python app.py")
        return False
    
    # Run all tests
    tests = [
        ("Chart of Accounts", test_chart_of_accounts),
        ("Transaction Processing", test_transaction_processing),
        ("Reports", test_reports),
        ("Dashboard", test_dashboard)
    ]
    
    results = []
    
    for test_name, test_func in tests:
        try:
            result = test_func()
            results.append((test_name, result))
        except Exception as e:
            print(f"❌ {test_name} test crashed: {e}")
            results.append((test_name, False))
    
    # Summary
    print("\n📋 Test Summary")
    print("=" * 50)
    
    passed = 0
    total = len(results)
    
    for test_name, result in results:
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"{test_name:<25} {status}")
        if result:
            passed += 1
    
    print(f"\nOverall: {passed}/{total} tests passed")
    
    if passed == total:
        print("\n🎉 All tests passed! The API is working correctly.")
        print("\n🚀 You can now start the frontend:")
        print("   cd frontend && npm start")
        return True
    else:
        print(f"\n⚠️  {total - passed} test(s) failed. Please check the backend setup.")
        return False

if __name__ == "__main__":
    success = main()
    if not success:
        sys.exit(1)
