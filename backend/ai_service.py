"""
AI Service Provider Configuration and Management
Supports multiple AI providers: OpenAI, OpenRouter, Anthropic, Google, Custom
"""

import os
import requests
from dotenv import load_dotenv

load_dotenv()

class AIServiceProvider:
    def __init__(self):
        self.provider = os.getenv('AI_PROVIDER', 'openrouter')
        self.openai_api_key = os.getenv('OPENAI_API_KEY', '')
        self.openrouter_api_key = os.getenv('OPENROUTER_API_KEY', '')
        self.openrouter_model = os.getenv('OPENROUTER_MODEL', 'meta-llama/llama-3.1-8b-instruct:free')
        self.anthropic_api_key = os.getenv('ANTHROPIC_API_KEY', '')
        self.google_api_key = os.getenv('GOOGLE_API_KEY', '')
        self.custom_api_key = os.getenv('CUSTOM_API_KEY', '')
        self.custom_endpoint = os.getenv('CUSTOM_ENDPOINT', '')
        
    def get_available_providers(self):
        """Get list of available AI providers"""
        providers = []
        
        # OpenAI Provider
        providers.append({
            'id': 'openai',
            'name': 'OpenAI',
            'description': 'Industry-leading AI models from OpenAI',
            'models': [
                'gpt-3.5-turbo',
                'gpt-4',
                'gpt-4-turbo',
                'gpt-4o',
                'gpt-4o-mini'
            ],
            'configured': bool(self.openai_api_key),
            'requires_api_key': True,
            'website': 'https://openai.com'
        })
        
        # OpenRouter Provider
        providers.append({
            'id': 'openrouter',
            'name': 'OpenRouter',
            'description': 'Access to multiple AI models through one API',
            'models': [
                'meta-llama/llama-3.1-8b-instruct:free',
                'meta-llama/llama-3.1-70b-instruct',
                'meta-llama/llama-3.2-3b-instruct:free',
                'anthropic/claude-3-haiku',
                'anthropic/claude-3-sonnet',
                'anthropic/claude-3.5-sonnet',
                'openai/gpt-3.5-turbo',
                'openai/gpt-4',
                'openai/gpt-4-turbo',
                'google/gemini-pro',
                'mistralai/mistral-7b-instruct:free'
            ],
            'configured': bool(self.openrouter_api_key),
            'requires_api_key': True,
            'website': 'https://openrouter.ai'
        })
        
        # Anthropic Provider
        providers.append({
            'id': 'anthropic',
            'name': 'Anthropic',
            'description': 'Claude AI models focused on safety and helpfulness',
            'models': [
                'claude-3-haiku-20240307',
                'claude-3-sonnet-20240229',
                'claude-3-opus-20240229',
                'claude-3-5-sonnet-20241022'
            ],
            'configured': bool(self.anthropic_api_key),
            'requires_api_key': True,
            'website': 'https://anthropic.com'
        })
        
        # Google AI Provider
        providers.append({
            'id': 'google',
            'name': 'Google AI',
            'description': 'Gemini models from Google',
            'models': [
                'gemini-pro',
                'gemini-pro-vision',
                'gemini-1.5-pro',
                'gemini-1.5-flash'
            ],
            'configured': bool(self.google_api_key),
            'requires_api_key': True,
            'website': 'https://ai.google.dev'
        })
        
        # Custom Provider
        providers.append({
            'id': 'custom',
            'name': 'Custom API',
            'description': 'Connect to your own AI service or local model',
            'models': ['custom-model'],
            'configured': bool(self.custom_api_key and self.custom_endpoint),
            'requires_api_key': True,
            'requires_endpoint': True,
            'website': None
        })
            
        return providers
    
    def get_current_config(self):
        """Get current AI service configuration"""
        return {
            'provider': self.provider,
            'openai_api_key': '***' if self.openai_api_key else '',
            'openrouter_api_key': '***' if self.openrouter_api_key else '',
            'openrouter_model': self.openrouter_model,
            'anthropic_api_key': '***' if self.anthropic_api_key else '',
            'google_api_key': '***' if self.google_api_key else '',
            'custom_api_key': '***' if self.custom_api_key else '',
            'custom_endpoint': self.custom_endpoint,
            'providers': self.get_available_providers()
        }
    
    def update_config(self, config_data):
        """Update AI service configuration"""
        try:
            # Update environment variables
            if 'provider' in config_data:
                os.environ['AI_PROVIDER'] = config_data['provider']
                self.provider = config_data['provider']
            
            if 'openai_api_key' in config_data and config_data['openai_api_key']:
                os.environ['OPENAI_API_KEY'] = config_data['openai_api_key']
                self.openai_api_key = config_data['openai_api_key']
            
            if 'openrouter_api_key' in config_data and config_data['openrouter_api_key']:
                os.environ['OPENROUTER_API_KEY'] = config_data['openrouter_api_key']
                self.openrouter_api_key = config_data['openrouter_api_key']
            
            if 'openrouter_model' in config_data:
                os.environ['OPENROUTER_MODEL'] = config_data['openrouter_model']
                self.openrouter_model = config_data['openrouter_model']
            
            if 'anthropic_api_key' in config_data and config_data['anthropic_api_key']:
                os.environ['ANTHROPIC_API_KEY'] = config_data['anthropic_api_key']
                self.anthropic_api_key = config_data['anthropic_api_key']
            
            if 'google_api_key' in config_data and config_data['google_api_key']:
                os.environ['GOOGLE_API_KEY'] = config_data['google_api_key']
                self.google_api_key = config_data['google_api_key']
            
            if 'custom_api_key' in config_data and config_data['custom_api_key']:
                os.environ['CUSTOM_API_KEY'] = config_data['custom_api_key']
                self.custom_api_key = config_data['custom_api_key']
            
            if 'custom_endpoint' in config_data and config_data['custom_endpoint']:
                os.environ['CUSTOM_ENDPOINT'] = config_data['custom_endpoint']
                self.custom_endpoint = config_data['custom_endpoint']
            
            # Update .env file
            self._update_env_file(config_data)
            
            return {"success": True, "message": "AI service configuration updated successfully"}
        except Exception as e:
            return {"success": False, "error": str(e)}
    
    def _update_env_file(self, config_data):
        """Update .env file with new configuration"""
        env_file_path = '.env'
        
        # Read current .env file
        env_lines = []
        if os.path.exists(env_file_path):
            with open(env_file_path, 'r') as f:
                env_lines = f.readlines()
        
        # Update or add configuration lines
        updated_keys = set()
        
        env_mappings = {
            'provider': 'AI_PROVIDER',
            'openai_api_key': 'OPENAI_API_KEY',
            'openrouter_api_key': 'OPENROUTER_API_KEY',
            'openrouter_model': 'OPENROUTER_MODEL',
            'anthropic_api_key': 'ANTHROPIC_API_KEY',
            'google_api_key': 'GOOGLE_API_KEY',
            'custom_api_key': 'CUSTOM_API_KEY',
            'custom_endpoint': 'CUSTOM_ENDPOINT'
        }
        
        for i, line in enumerate(env_lines):
            for config_key, env_key in env_mappings.items():
                if line.startswith(f'{env_key}=') and config_key in config_data:
                    env_lines[i] = f"{env_key}={config_data[config_key]}\n"
                    updated_keys.add(env_key)
        
        # Add new keys that weren't found
        for config_key, env_key in env_mappings.items():
            if config_key in config_data and env_key not in updated_keys:
                env_lines.append(f"{env_key}={config_data[config_key]}\n")
        
        # Write back to .env file
        with open(env_file_path, 'w') as f:
            f.writelines(env_lines)
    
    def test_connection(self, provider=None):
        """Test connection to AI service provider"""
        test_provider = provider or self.provider
        
        try:
            if test_provider == 'openai':
                return self._test_openai_connection()
            elif test_provider == 'openrouter':
                return self._test_openrouter_connection()
            elif test_provider == 'anthropic':
                return self._test_anthropic_connection()
            elif test_provider == 'google':
                return self._test_google_connection()
            elif test_provider == 'custom':
                return self._test_custom_connection()
            else:
                return {"success": False, "error": f"Unknown provider: {test_provider}"}
        except Exception as e:
            return {"success": False, "error": str(e)}
    
    def _test_openai_connection(self):
        """Test OpenAI API connection"""
        if not self.openai_api_key:
            return {"success": False, "error": "OpenAI API key not configured"}
        
        try:
            headers = {
                'Authorization': f'Bearer {self.openai_api_key}',
                'Content-Type': 'application/json'
            }
            
            # Test with a simple completion request
            data = {
                'model': 'gpt-3.5-turbo',
                'messages': [{'role': 'user', 'content': 'Hello'}],
                'max_tokens': 5
            }
            
            response = requests.post(
                'https://api.openai.com/v1/chat/completions',
                headers=headers,
                json=data,
                timeout=10
            )
            
            if response.status_code == 200:
                return {"success": True, "message": "OpenAI connection successful"}
            else:
                return {"success": False, "error": f"OpenAI API error: {response.status_code}"}
                
        except Exception as e:
            return {"success": False, "error": f"OpenAI connection failed: {str(e)}"}
    
    def _test_openrouter_connection(self):
        """Test OpenRouter API connection"""
        if not self.openrouter_api_key:
            return {"success": False, "error": "OpenRouter API key not configured"}
        
        try:
            headers = {
                'Authorization': f'Bearer {self.openrouter_api_key}',
                'Content-Type': 'application/json',
                'HTTP-Referer': 'http://localhost:3000',
                'X-Title': 'AI Accounting Guru'
            }
            
            # Test with a simple completion request
            data = {
                'model': self.openrouter_model,
                'messages': [{'role': 'user', 'content': 'Hello'}],
                'max_tokens': 5
            }
            
            response = requests.post(
                'https://openrouter.ai/api/v1/chat/completions',
                headers=headers,
                json=data,
                timeout=10
            )
            
            if response.status_code == 200:
                return {"success": True, "message": "OpenRouter connection successful"}
            else:
                return {"success": False, "error": f"OpenRouter API error: {response.status_code}"}
                
        except Exception as e:
            return {"success": False, "error": f"OpenRouter connection failed: {str(e)}"}
    
    def _test_anthropic_connection(self):
        """Test Anthropic API connection"""
        if not self.anthropic_api_key:
            return {"success": False, "error": "Anthropic API key not configured"}
        
        try:
            headers = {
                'x-api-key': self.anthropic_api_key,
                'Content-Type': 'application/json',
                'anthropic-version': '2023-06-01'
            }
            
            # Test with a simple completion request
            data = {
                'model': 'claude-3-haiku-20240307',
                'max_tokens': 5,
                'messages': [{'role': 'user', 'content': 'Hello'}]
            }
            
            response = requests.post(
                'https://api.anthropic.com/v1/messages',
                headers=headers,
                json=data,
                timeout=10
            )
            
            if response.status_code == 200:
                return {"success": True, "message": "Anthropic connection successful"}
            else:
                return {"success": False, "error": f"Anthropic API error: {response.status_code}"}
                
        except Exception as e:
            return {"success": False, "error": f"Anthropic connection failed: {str(e)}"}
    
    def _test_google_connection(self):
        """Test Google AI API connection"""
        if not self.google_api_key:
            return {"success": False, "error": "Google API key not configured"}
        
        try:
            # Test with a simple completion request
            data = {
                'contents': [{'parts': [{'text': 'Hello'}]}],
                'generationConfig': {'maxOutputTokens': 5}
            }
            
            response = requests.post(
                f'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key={self.google_api_key}',
                json=data,
                timeout=10
            )
            
            if response.status_code == 200:
                return {"success": True, "message": "Google AI connection successful"}
            else:
                return {"success": False, "error": f"Google AI API error: {response.status_code}"}
                
        except Exception as e:
            return {"success": False, "error": f"Google AI connection failed: {str(e)}"}
    
    def _test_custom_connection(self):
        """Test Custom API connection"""
        if not self.custom_api_key or not self.custom_endpoint:
            return {"success": False, "error": "Custom API key and endpoint not configured"}
        
        try:
            headers = {
                'Authorization': f'Bearer {self.custom_api_key}',
                'Content-Type': 'application/json'
            }
            
            # Test with a simple completion request (OpenAI-compatible format)
            data = {
                'model': 'custom-model',
                'messages': [{'role': 'user', 'content': 'Hello'}],
                'max_tokens': 5
            }
            
            response = requests.post(
                self.custom_endpoint,
                headers=headers,
                json=data,
                timeout=10
            )
            
            if response.status_code == 200:
                return {"success": True, "message": "Custom API connection successful"}
            else:
                return {"success": False, "error": f"Custom API error: {response.status_code}"}
                
        except Exception as e:
            return {"success": False, "error": f"Custom API connection failed: {str(e)}"}

# Global AI service instance
ai_service = AIServiceProvider()