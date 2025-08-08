#!/usr/bin/env python3
"""
Simple script to start the Flask backend server
"""

import os
import sys

# Add the current directory to Python path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

try:
    from app import app, initialize_database
    
    print("🚀 Starting AI Accounting Backend Server...")
    print("📍 Server will run on: http://localhost:5000")
    print("🔗 Frontend should connect from: http://localhost:3000")
    print("=" * 50)
    
    # Initialize database
    initialize_database()
    
    # Run the Flask app
    app.run(
        host='0.0.0.0',
        port=5000,
        debug=True
    )
    
except ImportError as e:
    print(f"❌ Import Error: {e}")
    print("Please make sure all dependencies are installed:")
    print("pip install flask flask-cors python-dotenv pymongo")
    
except Exception as e:
    print(f"❌ Error starting server: {e}")
    sys.exit(1)
