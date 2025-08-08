"""
Supabase configuration and client setup
"""

import os
from supabase import create_client, Client
from dotenv import load_dotenv

load_dotenv()

# Supabase configuration
SUPABASE_URL = os.getenv("SUPABASE_URL", "https://qrmxohpsbruafcxmnjjl.supabase.co")
SUPABASE_KEY = os.getenv("SUPABASE_KEY", "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFybXhvaHBzYnJ1YWZjeG1uampsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ2MzQxNDIsImV4cCI6MjA3MDIxMDE0Mn0.amuEANd2kleJuVEY2LSh_RmbVpHXFLNrZFFKXlfLc_8")

# Create Supabase client
supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

def get_supabase_client():
    """Get the Supabase client instance"""
    return supabase

def test_connection():
    """Test the Supabase connection"""
    try:
        # Try to fetch from a system table to test connection
        result = supabase.table('chart_of_accounts').select('*').limit(1).execute()
        print("Supabase connection successful")
        return True
    except Exception as e:
        print(f"Supabase connection failed: {e}")
        return False