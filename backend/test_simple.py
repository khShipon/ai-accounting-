#!/usr/bin/env python3
"""
Simple test to check if the backend can start
"""

import sys
import os

print("Testing backend startup...")
print(f"Python version: {sys.version}")
print(f"Current directory: {os.getcwd()}")

try:
    print("Importing Flask...")
    from flask import Flask
    print("✅ Flask imported successfully")
    
    print("Importing Flask-CORS...")
    from flask_cors import CORS
    print("✅ Flask-CORS imported successfully")
    
    print("Importing pymongo...")
    import pymongo
    print("✅ pymongo imported successfully")
    
    print("Importing python-dotenv...")
    from dotenv import load_dotenv
    print("✅ python-dotenv imported successfully")
    
    print("Importing openai...")
    from openai import OpenAI
    print("✅ openai imported successfully")
    
    print("Loading environment variables...")
    load_dotenv()
    api_key = os.getenv("OPENROUTER_API_KEY")
    if api_key:
        print(f"✅ API key loaded: {api_key[:20]}...")
    else:
        print("❌ API key not found")
    
    print("Testing MongoDB connection...")
    try:
        client = pymongo.MongoClient('mongodb://localhost:27017/', serverSelectionTimeoutMS=2000)
        client.server_info()
        print("✅ MongoDB connection successful")
    except Exception as e:
        print(f"⚠️  MongoDB connection failed: {e}")
        print("   This is OK - we can use the app without MongoDB for now")
    
    print("Creating Flask app...")
    app = Flask(__name__)
    CORS(app)
    
    @app.route('/test')
    def test():
        return {"status": "success", "message": "Backend is working!"}
    
    print("✅ Flask app created successfully")
    print("All imports and basic setup completed successfully!")
    
except Exception as e:
    print(f"❌ Error during setup: {e}")
    import traceback
    traceback.print_exc()
    sys.exit(1)
