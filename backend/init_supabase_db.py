"""
Initialize Supabase Database with Complete Schema
This script sets up all necessary tables and initial data
"""

import os
import sys
from supabase_config import get_supabase_client
from dotenv import load_dotenv

load_dotenv()

def read_sql_file(file_path):
    """Read SQL file content"""
    try:
        with open(file_path, 'r', encoding='utf-8') as file:
            return file.read()
    except FileNotFoundError:
        print(f"Error: SQL file not found at {file_path}")
        return None
    except Exception as e:
        print(f"Error reading SQL file: {e}")
        return None

def execute_sql_commands(supabase, sql_content):
    """Execute SQL commands from the schema file"""
    if not sql_content:
        return False
    
    try:
        # Split SQL content into individual commands
        commands = [cmd.strip() for cmd in sql_content.split(';') if cmd.strip()]
        
        success_count = 0
        error_count = 0
        
        for i, command in enumerate(commands):
            if not command or command.startswith('--'):
                continue
                
            try:
                # Execute the SQL command
                result = supabase.rpc('exec_sql', {'sql': command}).execute()
                success_count += 1
                print(f"[OK] Command {i+1}: Success")
            except Exception as e:
                error_count += 1
                print(f"[ERROR] Command {i+1}: Error - {str(e)}")
                # Continue with other commands even if one fails
                continue
        
        print(f"\nSummary: {success_count} successful, {error_count} errors")
        return error_count == 0
        
    except Exception as e:
        print(f"Error executing SQL commands: {e}")
        return False

def initialize_database():
    """Initialize the Supabase database with complete schema"""
    print("Initializing Supabase Database...")
    
    # Get Supabase client
    try:
        supabase = get_supabase_client()
        print("Connected to Supabase")
    except Exception as e:
        print(f"Failed to connect to Supabase: {e}")
        return False
    
    # Read schema file
    schema_file = os.path.join(os.path.dirname(__file__), 'supabase_schema.sql')
    sql_content = read_sql_file(schema_file)
    
    if not sql_content:
        print("Failed to read schema file")
        return False
    
    print("Schema file loaded successfully")
    
    # Execute schema commands
    print("Executing database schema...")
    success = execute_sql_commands(supabase, sql_content)
    
    if success:
        print("Database initialization completed successfully!")
        
        # Test the setup by checking if tables exist
        print("\nVerifying table creation...")
        test_tables = [
            'chart_of_accounts',
            'journal_entries',
            'bank_accounts',
            'expenses',
            'users',
            'ai_service_config'
        ]
        
        for table in test_tables:
            try:
                result = supabase.table(table).select('*').limit(1).execute()
                print(f"[OK] Table '{table}' exists and accessible")
            except Exception as e:
                print(f"[ERROR] Table '{table}' verification failed: {e}")
        
        return True
    else:
        print("Database initialization completed with errors")
        return False

def create_admin_user():
    """Create default admin user"""
    print("\nCreating default admin user...")
    
    try:
        supabase = get_supabase_client()
        
        # Check if admin user already exists
        result = supabase.table('users').select('*').eq('email', 'admin@aiaccountingguru.com').execute()
        
        if result.data:
            print("Admin user already exists")
            return True
        
        # Create admin user
        admin_user = {
            'email': 'admin@aiaccountingguru.com',
            'first_name': 'Admin',
            'last_name': 'User',
            'role': 'admin',
            'is_active': True,
            'email_verified': True
        }
        
        result = supabase.table('users').insert(admin_user).execute()
        
        if result.data:
            print("[OK] Admin user created successfully")
            print("Email: admin@aiaccountingguru.com")
            print("Role: admin")
            return True
        else:
            print("[ERROR] Failed to create admin user")
            return False
            
    except Exception as e:
        print(f"[ERROR] Error creating admin user: {e}")
        return False

def setup_ai_configuration():
    """Setup default AI service configuration"""
    print("\nSetting up AI service configuration...")
    
    try:
        supabase = get_supabase_client()
        
        # Check if AI config already exists
        result = supabase.table('ai_service_config').select('*').execute()
        
        if result.data:
            print("AI service configuration already exists")
            return True
        
        # Create default AI configurations
        ai_configs = [
            {
                'provider': 'openrouter',
                'model_name': 'meta-llama/llama-3.1-8b-instruct:free',
                'is_active': True,
                'configuration': {
                    'temperature': 0.7,
                    'max_tokens': 1000,
                    'api_endpoint': 'https://openrouter.ai/api/v1/chat/completions'
                }
            },
            {
                'provider': 'openai',
                'model_name': 'gpt-3.5-turbo',
                'is_active': False,
                'configuration': {
                    'temperature': 0.7,
                    'max_tokens': 1000,
                    'api_endpoint': 'https://api.openai.com/v1/chat/completions'
                }
            }
        ]
        
        for config in ai_configs:
            result = supabase.table('ai_service_config').insert(config).execute()
            if result.data:
                print(f"[OK] {config['provider']} configuration created")
            else:
                print(f"[ERROR] Failed to create {config['provider']} configuration")
        
        return True
        
    except Exception as e:
        print(f"[ERROR] Error setting up AI configuration: {e}")
        return False

def main():
    """Main initialization function"""
    print("=" * 60)
    print("AI ACCOUNTING GURU - DATABASE INITIALIZATION")
    print("=" * 60)
    
    # Initialize database schema
    if not initialize_database():
        print("\nDatabase initialization failed!")
        sys.exit(1)
    
    # Create admin user
    create_admin_user()
    
    # Setup AI configuration
    setup_ai_configuration()
    
    print("\n" + "=" * 60)
    print("INITIALIZATION COMPLETE!")
    print("=" * 60)
    print("\nNext Steps:")
    print("1. Update your .env file with Supabase credentials")
    print("2. Configure AI service API keys in Settings")
    print("3. Start using the AI Accounting Guru!")
    print("\nAccess your Supabase dashboard:")
    print(f"   {os.getenv('SUPABASE_URL', 'https://your-project.supabase.co')}")

if __name__ == "__main__":
    main()