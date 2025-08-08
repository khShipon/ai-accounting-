"""
Create Supabase tables using the Python client
This script creates tables one by one using the Supabase REST API
"""

import os
from supabase_config import get_supabase_client
from engine.chart_of_accounts import DEFAULT_CHART_OF_ACCOUNTS

def create_chart_of_accounts_data():
    """Initialize chart of accounts with default data"""
    print("Initializing chart of accounts...")
    
    try:
        supabase = get_supabase_client()
        
        # Check if data already exists
        result = supabase.table('chart_of_accounts').select('*').limit(1).execute()
        
        if result.data:
            print("Chart of accounts already has data")
            return True
        
        # Prepare accounts for insertion
        accounts_to_insert = []
        for account in DEFAULT_CHART_OF_ACCOUNTS:
            accounts_to_insert.append({
                'account_name': account['accountName'],
                'account_type': account['accountType'],
                'balance': account.get('balance', 0)
            })
        
        # Insert in batches to avoid timeout
        batch_size = 10
        for i in range(0, len(accounts_to_insert), batch_size):
            batch = accounts_to_insert[i:i + batch_size]
            result = supabase.table('chart_of_accounts').insert(batch).execute()
            print(f"Inserted batch {i//batch_size + 1}: {len(batch)} accounts")
        
        print(f"[OK] Successfully inserted {len(accounts_to_insert)} accounts")
        return True
        
    except Exception as e:
        print(f"[ERROR] Failed to initialize chart of accounts: {e}")
        return False

def test_supabase_connection():
    """Test connection to Supabase and check table access"""
    print("Testing Supabase connection...")
    
    try:
        supabase = get_supabase_client()
        
        # Test basic connection
        result = supabase.table('chart_of_accounts').select('count').execute()
        print("[OK] Successfully connected to Supabase")
        print(f"Chart of accounts table accessible")
        
        return True
        
    except Exception as e:
        print(f"[ERROR] Supabase connection failed: {e}")
        print("\nPlease ensure:")
        print("1. Your Supabase project is active")
        print("2. The tables exist in your Supabase database")
        print("3. Your API keys are correct in .env file")
        print("\nTo create tables, please:")
        print("1. Go to your Supabase dashboard")
        print("2. Navigate to SQL Editor")
        print("3. Run the SQL from supabase_schema.sql")
        
        return False

def setup_basic_data():
    """Setup basic data for the application"""
    print("\nSetting up basic application data...")
    
    # Initialize chart of accounts
    if not create_chart_of_accounts_data():
        return False
    
    print("[OK] Basic data setup completed")
    return True

def main():
    """Main function"""
    print("=" * 50)
    print("AI ACCOUNTING GURU - SUPABASE SETUP")
    print("=" * 50)
    
    # Test connection first
    if not test_supabase_connection():
        print("\n[ERROR] Cannot proceed without Supabase connection")
        print("\nManual Setup Instructions:")
        print("1. Open your Supabase dashboard")
        print("2. Go to SQL Editor")
        print("3. Copy and paste the contents of 'supabase_schema.sql'")
        print("4. Execute the SQL to create all tables")
        print("5. Run this script again")
        return
    
    # Setup basic data
    if setup_basic_data():
        print("\n" + "=" * 50)
        print("SETUP COMPLETED SUCCESSFULLY!")
        print("=" * 50)
        print("\nYour AI Accounting Guru is ready to use!")
        print("- Chart of accounts initialized")
        print("- Database connection verified")
        print("\nNext steps:")
        print("1. Configure AI service in Settings")
        print("2. Start adding transactions")
    else:
        print("\n[ERROR] Setup completed with errors")

if __name__ == "__main__":
    main()