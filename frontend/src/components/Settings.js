import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { Building, MapPin, Phone, Globe, Save, Edit, Bot, Key, TestTube } from 'lucide-react';
import apiService from '../services/apiService';

const Settings = () => {
  const { t, i18n } = useTranslation();
  const { userProfile, updateUserProfile } = useAuth();
  const [formData, setFormData] = useState({
    institutionName: '',
    address: '',
    phone: '',
    website: '',
    city: '',
    state: '',
    zipCode: '',
    country: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  
  // AI Service Configuration State
  const [aiConfig, setAiConfig] = useState({
    provider: 'openrouter',
    openai_api_key: '',
    openrouter_api_key: '',
    openrouter_model: 'meta-llama/llama-3.1-8b-instruct:free',
    anthropic_api_key: '',
    google_api_key: '',
    custom_api_key: '',
    custom_endpoint: ''
  });
  const [aiProviders, setAiProviders] = useState([]);
  const [isEditingAI, setIsEditingAI] = useState(false);
  const [testingConnection, setTestingConnection] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('');

  useEffect(() => {
    if (userProfile) {
      setFormData({
        institutionName: userProfile.institutionName || '',
        address: userProfile.address || '',
        phone: userProfile.phone || '',
        website: userProfile.website || '',
        city: userProfile.city || '',
        state: userProfile.state || '',
        zipCode: userProfile.zipCode || '',
        country: userProfile.country || ''
      });
    }
    
    // Load AI service configuration
    loadAIConfig();
  }, [userProfile]);

  const loadAIConfig = async () => {
    try {
      const response = await apiService.get('/ai-service/config');
      if (response.success) {
        setAiConfig(response.config);
        setAiProviders(response.config.providers || []);
      }
    } catch (error) {
      console.error('Failed to load AI configuration:', error);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
    setMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      await updateUserProfile(formData);
      setMessage(t('saveSettings') + ' ' + t('success'));
      setIsEditing(false);
    } catch (error) {
      setError('Failed to update settings: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLanguageChange = (language) => {
    i18n.changeLanguage(language);
    setMessage(`Language changed to ${language === 'en' ? 'English' : 'বাংলা'}`);
  };

  const handleAIConfigChange = (e) => {
    setAiConfig({
      ...aiConfig,
      [e.target.name]: e.target.value
    });
    setError('');
    setMessage('');
    setConnectionStatus('');
  };

  const handleAIConfigSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const response = await apiService.post('/ai-service/config', aiConfig);
      if (response.success) {
        setMessage('AI service configuration updated successfully');
        setIsEditingAI(false);
        await loadAIConfig();
      } else {
        setError('Failed to update AI configuration: ' + response.error);
      }
    } catch (error) {
      setError('Failed to update AI configuration: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const testAIConnection = async (provider = null) => {
    setTestingConnection(true);
    setConnectionStatus('');
    setError('');

    try {
      const response = await apiService.post('/ai-service/test', { provider: provider || aiConfig.provider });
      if (response.success) {
        setConnectionStatus('✅ Connection successful');
        setMessage(response.message);
      } else {
        setConnectionStatus('❌ Connection failed');
        setError(response.error);
      }
    } catch (error) {
      setConnectionStatus('❌ Connection failed');
      setError('Connection test failed: ' + error.message);
    } finally {
      setTestingConnection(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900">{t('settings')}</h2>
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-blue-600 hover:text-blue-800 transition-colors"
            >
              <Edit className="w-4 h-4" />
              <span>{isEditing ? t('cancel') : t('edit')}</span>
            </button>
          </div>
        </div>

        <div className="p-6">
          {message && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-green-600 text-sm">{message}</p>
            </div>
          )}

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          {/* Language Settings */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">{t('languageSettings')}</h3>
            <div className="flex space-x-4">
              <button
                onClick={() => handleLanguageChange('en')}
                className={`px-4 py-2 rounded-lg border transition-colors ${
                  i18n.language === 'en'
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-gray-700 border-gray-300 hover:border-blue-600'
                }`}
              >
                {t('english')}
              </button>
              <button
                onClick={() => handleLanguageChange('bn')}
                className={`px-4 py-2 rounded-lg border transition-colors ${
                  i18n.language === 'bn'
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-gray-700 border-gray-300 hover:border-blue-600'
                }`}
              >
                {t('bengali')}
              </button>
            </div>
          </div>

          {/* Institution Settings */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">{t('institutionSettings')}</h3>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('institutionName')} *
                </label>
                <div className="relative">
                  <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    name="institutionName"
                    value={formData.institutionName}
                    onChange={handleChange}
                    disabled={!isEditing}
                    className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      isEditing ? 'border-gray-300' : 'border-gray-200 bg-gray-50'
                    }`}
                    placeholder="Enter institution name"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('address')}
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    disabled={!isEditing}
                    rows="3"
                    className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      isEditing ? 'border-gray-300' : 'border-gray-200 bg-gray-50'
                    }`}
                    placeholder="Enter full address"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t('phone')}
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      disabled={!isEditing}
                      className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                        isEditing ? 'border-gray-300' : 'border-gray-200 bg-gray-50'
                      }`}
                      placeholder="Phone number"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t('website')}
                  </label>
                  <div className="relative">
                    <Globe className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="url"
                      name="website"
                      value={formData.website}
                      onChange={handleChange}
                      disabled={!isEditing}
                      className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                        isEditing ? 'border-gray-300' : 'border-gray-200 bg-gray-50'
                      }`}
                      placeholder="Website URL"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t('city')}
                  </label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    disabled={!isEditing}
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      isEditing ? 'border-gray-300' : 'border-gray-200 bg-gray-50'
                    }`}
                    placeholder="City"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t('state')}
                  </label>
                  <input
                    type="text"
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    disabled={!isEditing}
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      isEditing ? 'border-gray-300' : 'border-gray-200 bg-gray-50'
                    }`}
                    placeholder="State"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t('zipCode')}
                  </label>
                  <input
                    type="text"
                    name="zipCode"
                    value={formData.zipCode}
                    onChange={handleChange}
                    disabled={!isEditing}
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      isEditing ? 'border-gray-300' : 'border-gray-200 bg-gray-50'
                    }`}
                    placeholder="ZIP Code"
                  />
                </div>
              </div>

              {isEditing && (
                <div className="flex justify-end space-x-4">
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    {t('cancel')}
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                  >
                    <Save className="w-4 h-4" />
                    <span>{loading ? t('loading') : t('saveSettings')}</span>
                  </button>
                </div>
              )}
            </form>
          </div>

          {/* AI Service Configuration */}
          <div className="mt-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Bot className="w-5 h-5 mr-2" />
              AI Service Configuration
            </h3>
            
            <div className="bg-gray-50 rounded-lg p-6">
              <div className="flex justify-between items-center mb-4">
                <p className="text-sm text-gray-600">Configure your AI service provider for transaction processing and categorization</p>
                <button
                  onClick={() => setIsEditingAI(!isEditingAI)}
                  className="flex items-center space-x-2 px-3 py-1 text-sm font-medium text-blue-600 hover:text-blue-800 transition-colors"
                >
                  <Edit className="w-4 h-4" />
                  <span>{isEditingAI ? 'Cancel' : 'Edit'}</span>
                </button>
              </div>

              {connectionStatus && (
                <div className={`mb-4 p-3 rounded-lg ${
                  connectionStatus.includes('✅') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                }`}>
                  {connectionStatus}
                </div>
              )}

              <form onSubmit={handleAIConfigSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    AI Provider
                  </label>
                  <select
                    name="provider"
                    value={aiConfig.provider}
                    onChange={handleAIConfigChange}
                    disabled={!isEditingAI}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      isEditingAI ? 'border-gray-300' : 'border-gray-200 bg-gray-50'
                    }`}
                  >
                    <option value="openrouter">OpenRouter</option>
                    <option value="openai">OpenAI</option>
                    <option value="anthropic">Anthropic</option>
                    <option value="google">Google AI</option>
                    <option value="custom">Custom API</option>
                  </select>
                </div>

                {aiConfig.provider === 'openai' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                      <Key className="w-4 h-4 mr-1" />
                      OpenAI API Key
                    </label>
                    <input
                      type="password"
                      name="openai_api_key"
                      value={aiConfig.openai_api_key}
                      onChange={handleAIConfigChange}
                      disabled={!isEditingAI}
                      className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                        isEditingAI ? 'border-gray-300' : 'border-gray-200 bg-gray-50'
                      }`}
                      placeholder="sk-..."
                    />
                  </div>
                )}

                {aiConfig.provider === 'openrouter' && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                        <Key className="w-4 h-4 mr-1" />
                        OpenRouter API Key
                      </label>
                      <input
                        type="password"
                        name="openrouter_api_key"
                        value={aiConfig.openrouter_api_key}
                        onChange={handleAIConfigChange}
                        disabled={!isEditingAI}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                          isEditingAI ? 'border-gray-300' : 'border-gray-200 bg-gray-50'
                        }`}
                        placeholder="sk-or-v1-..."
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Model
                      </label>
                      <select
                        name="openrouter_model"
                        value={aiConfig.openrouter_model}
                        onChange={handleAIConfigChange}
                        disabled={!isEditingAI}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                          isEditingAI ? 'border-gray-300' : 'border-gray-200 bg-gray-50'
                        }`}
                      >
                        <option value="meta-llama/llama-3.1-8b-instruct:free">Llama 3.1 8B (Free)</option>
                        <option value="meta-llama/llama-3.1-70b-instruct">Llama 3.1 70B</option>
                        <option value="anthropic/claude-3-haiku">Claude 3 Haiku</option>
                        <option value="anthropic/claude-3-sonnet">Claude 3 Sonnet</option>
                        <option value="openai/gpt-3.5-turbo">GPT-3.5 Turbo</option>
                        <option value="openai/gpt-4">GPT-4</option>
                      </select>
                    </div>
                  </>
                )}

                {aiConfig.provider === 'anthropic' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                      <Key className="w-4 h-4 mr-1" />
                      Anthropic API Key
                    </label>
                    <input
                      type="password"
                      name="anthropic_api_key"
                      value={aiConfig.anthropic_api_key}
                      onChange={handleAIConfigChange}
                      disabled={!isEditingAI}
                      className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                        isEditingAI ? 'border-gray-300' : 'border-gray-200 bg-gray-50'
                      }`}
                      placeholder="sk-ant-..."
                    />
                  </div>
                )}

                {aiConfig.provider === 'google' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                      <Key className="w-4 h-4 mr-1" />
                      Google AI API Key
                    </label>
                    <input
                      type="password"
                      name="google_api_key"
                      value={aiConfig.google_api_key}
                      onChange={handleAIConfigChange}
                      disabled={!isEditingAI}
                      className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                        isEditingAI ? 'border-gray-300' : 'border-gray-200 bg-gray-50'
                      }`}
                      placeholder="AIza..."
                    />
                  </div>
                )}

                {aiConfig.provider === 'custom' && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                        <Key className="w-4 h-4 mr-1" />
                        Custom API Key
                      </label>
                      <input
                        type="password"
                        name="custom_api_key"
                        value={aiConfig.custom_api_key}
                        onChange={handleAIConfigChange}
                        disabled={!isEditingAI}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                          isEditingAI ? 'border-gray-300' : 'border-gray-200 bg-gray-50'
                        }`}
                        placeholder="Your API key..."
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        API Endpoint
                      </label>
                      <input
                        type="url"
                        name="custom_endpoint"
                        value={aiConfig.custom_endpoint}
                        onChange={handleAIConfigChange}
                        disabled={!isEditingAI}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                          isEditingAI ? 'border-gray-300' : 'border-gray-200 bg-gray-50'
                        }`}
                        placeholder="https://your-api-endpoint.com/v1/chat/completions"
                      />
                    </div>
                  </>
                )}

                <div className="flex space-x-3">
                  <button
                    type="button"
                    onClick={() => testAIConnection()}
                    disabled={testingConnection}
                    className="flex items-center space-x-2 px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg transition-colors disabled:opacity-50"
                  >
                    <TestTube className="w-4 h-4" />
                    <span>{testingConnection ? 'Testing...' : 'Test Connection'}</span>
                  </button>

                  {isEditingAI && (
                    <>
                      <button
                        type="submit"
                        disabled={loading}
                        className="flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50"
                      >
                        <Save className="w-4 h-4" />
                        <span>{loading ? 'Saving...' : 'Save AI Config'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsEditingAI(false)}
                        className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        Cancel
                      </button>
                    </>
                  )}
                </div>
              </form>

              {/* Provider Status */}
              {aiProviders.length > 0 && (
                <div className="mt-6 pt-4 border-t border-gray-200">
                  <h4 className="text-sm font-medium text-gray-700 mb-3">Provider Status</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {aiProviders.map((provider) => (
                      <div key={provider.id} className="flex items-center justify-between p-3 bg-white rounded-lg border">
                        <div>
                          <span className="font-medium text-gray-900">{provider.name}</span>
                          <span className={`ml-2 px-2 py-1 text-xs rounded-full ${
                            provider.configured
                              ? 'bg-green-100 text-green-800'
                              : 'bg-gray-100 text-gray-600'
                          }`}>
                            {provider.configured ? 'Configured' : 'Not Configured'}
                          </span>
                        </div>
                        {provider.configured && (
                          <button
                            onClick={() => testAIConnection(provider.id)}
                            disabled={testingConnection}
                            className="text-sm text-blue-600 hover:text-blue-800 disabled:opacity-50"
                          >
                            Test
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
