#!/usr/bin/env python3
"""
Simple script to start the Flask server
"""
import os
import sys

# Add the current directory to Python path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

# Import and run the app
from app import app

if __name__ == '__main__':
    print("🚀 Starting AI Accounting Guru Backend Server...")
    print("📍 Server will be available at: http://localhost:5000")
    print("🔗 Health check: http://localhost:5000/api/health")
    print("=" * 50)
    
    try:
        app.run(host='0.0.0.0', port=5000, debug=True)
    except Exception as e:
        print(f"❌ Error starting server: {e}")
        sys.exit(1)
