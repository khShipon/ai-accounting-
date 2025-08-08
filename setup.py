#!/usr/bin/env python3
"""
Setup script for AI Accounting Guru
Checks dependencies and environment setup
"""

import subprocess
import sys
import os
from pathlib import Path

def check_python_version():
    """Check if Python version is 3.8+"""
    if sys.version_info < (3, 8):
        print("❌ Python 3.8+ is required")
        return False
    print(f"✅ Python {sys.version.split()[0]} detected")
    return True

def check_node_version():
    """Check if Node.js is installed"""
    try:
        result = subprocess.run(['node', '--version'], capture_output=True, text=True)
        if result.returncode == 0:
            version = result.stdout.strip()
            print(f"✅ Node.js {version} detected")
            return True
    except FileNotFoundError:
        pass
    
    print("❌ Node.js is not installed or not in PATH")
    return False

def check_mongodb():
    """Check if MongoDB is accessible"""
    try:
        import pymongo
        client = pymongo.MongoClient('mongodb://localhost:27017/', serverSelectionTimeoutMS=2000)
        client.server_info()
        print("✅ MongoDB connection successful")
        return True
    except Exception as e:
        print(f"⚠️  MongoDB connection failed: {e}")
        print("   You can still use MongoDB Atlas or install MongoDB locally")
        return False

def install_backend_deps():
    """Install backend dependencies"""
    print("\n📦 Installing backend dependencies...")
    try:
        subprocess.run([sys.executable, '-m', 'pip', 'install', '-r', 'backend/requirements.txt'], 
                      check=True, cwd=Path.cwd())
        print("✅ Backend dependencies installed")
        return True
    except subprocess.CalledProcessError as e:
        print(f"❌ Failed to install backend dependencies: {e}")
        return False

def install_frontend_deps():
    """Install frontend dependencies"""
    print("\n📦 Installing frontend dependencies...")
    try:
        subprocess.run(['npm', 'install'], check=True, cwd=Path.cwd() / 'frontend')
        print("✅ Frontend dependencies installed")
        return True
    except subprocess.CalledProcessError as e:
        print(f"❌ Failed to install frontend dependencies: {e}")
        return False

def check_env_file():
    """Check if .env file exists"""
    env_file = Path('backend/.env')
    if env_file.exists():
        print("✅ Environment file found")
        return True
    else:
        print("❌ Environment file not found")
        return False

def main():
    """Main setup function"""
    print("🚀 AI Accounting Guru Setup")
    print("=" * 40)
    
    # Check system requirements
    print("\n🔍 Checking system requirements...")
    python_ok = check_python_version()
    node_ok = check_node_version()
    
    if not python_ok:
        print("\n❌ Setup failed: Python 3.8+ is required")
        return False
    
    if not node_ok:
        print("\n❌ Setup failed: Node.js is required")
        print("   Please install Node.js from https://nodejs.org/")
        return False
    
    # Check environment
    print("\n🔍 Checking environment...")
    env_ok = check_env_file()
    mongo_ok = check_mongodb()
    
    # Install dependencies
    backend_ok = install_backend_deps()
    frontend_ok = install_frontend_deps()
    
    # Summary
    print("\n📋 Setup Summary")
    print("=" * 40)
    print(f"Python 3.8+:           {'✅' if python_ok else '❌'}")
    print(f"Node.js:               {'✅' if node_ok else '❌'}")
    print(f"Environment file:      {'✅' if env_ok else '❌'}")
    print(f"MongoDB connection:    {'✅' if mongo_ok else '⚠️'}")
    print(f"Backend dependencies:  {'✅' if backend_ok else '❌'}")
    print(f"Frontend dependencies: {'✅' if frontend_ok else '❌'}")
    
    if all([python_ok, node_ok, env_ok, backend_ok, frontend_ok]):
        print("\n🎉 Setup completed successfully!")
        print("\n🚀 To start the application:")
        print("   Windows: double-click start.bat")
        print("   Linux/Mac: ./start.sh")
        print("\n📖 Or manually:")
        print("   Backend:  cd backend && python app.py")
        print("   Frontend: cd frontend && npm start")
        return True
    else:
        print("\n❌ Setup completed with issues")
        print("   Please resolve the issues above before starting the application")
        return False

if __name__ == "__main__":
    success = main()
    if not success:
        sys.exit(1)
