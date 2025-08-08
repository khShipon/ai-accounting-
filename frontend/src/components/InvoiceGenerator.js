import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';
import pdfService from '../services/pdfService';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase/config';
import { 
  Plus, 
  Minus, 
  FileText, 
  Calculator, 
  Download,
  Sparkles,
  Building,
  User,
  Calendar,
  DollarSign
} from 'lucide-react';

const InvoiceGenerator = () => {
  const { t, i18n } = useTranslation();
  const { userProfile, institutionId, isAdmin } = useAuth();
  const { showSuccess, showError, showInfo } = useNotification();
  const [institutionData, setInstitutionData] = useState(null);
  
  const [invoiceData, setInvoiceData] = useState({
    invoiceNumber: `INV-${Date.now()}`,
    invoiceDate: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    customerName: '',
    customerAddress: '',
    customerEmail: '',
    customerPhone: '',
    items: [
      { description: '', quantity: 1, unitPrice: 0 }
    ],
    taxRate: 0,
    discountAmount: 0,
    notes: '',
    termsConditions: 'Payment is due within 30 days of invoice date.',
    paymentTerms: 'Net 30'
  });

  const [aiSuggestion, setAiSuggestion] = useState('');
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchInstitutionData();
  }, [institutionId]);

  const fetchInstitutionData = async () => {
    try {
      if (institutionId) {
        const institutionDoc = await getDoc(doc(db, 'institutions', institutionId));
        if (institutionDoc.exists()) {
          setInstitutionData(institutionDoc.data());
        }
      }
    } catch (error) {
      console.error('Error fetching institution data:', error);
      // Fallback to userProfile or default
      setInstitutionData(userProfile || {
        institutionName: 'AI Accounting Guru',
        address: '123 Business Street',
        phone: '+1 (555) 123-4567',
        website: 'www.aiaccountingguru.com'
      });
    }
  };

  const handleInputChange = (field, value) => {
    setInvoiceData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...invoiceData.items];
    newItems[index] = {
      ...newItems[index],
      [field]: field === 'quantity' || field === 'unitPrice' ? parseFloat(value) || 0 : value
    };
    setInvoiceData(prev => ({
      ...prev,
      items: newItems
    }));
  };

  const addItem = () => {
    setInvoiceData(prev => ({
      ...prev,
      items: [...prev.items, { description: '', quantity: 1, unitPrice: 0 }]
    }));
  };

  const removeItem = (index) => {
    if (invoiceData.items.length > 1) {
      const newItems = invoiceData.items.filter((_, i) => i !== index);
      setInvoiceData(prev => ({
        ...prev,
        items: newItems
      }));
    }
  };

  const generateAISuggestion = async () => {
    setIsGeneratingAI(true);
    try {
      // Simulate AI suggestion generation
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const suggestions = [
        "Consider adding a late payment fee clause to your terms and conditions.",
        "You might want to include your business registration number for professional appearance.",
        "Adding a discount for early payment could improve cash flow.",
        "Consider itemizing services with more detail for better client understanding.",
        "Include your business logo and contact information in the header."
      ];
      
      const randomSuggestion = suggestions[Math.floor(Math.random() * suggestions.length)];
      setAiSuggestion(randomSuggestion);

      showSuccess(
        'AI Suggestion',
        'New suggestion generated!'
      );
    } catch (error) {
      console.error('AI suggestion error:', error);
      showError(
        'Error',
        'Failed to generate AI suggestion'
      );
    } finally {
      setIsGeneratingAI(false);
    }
  };

  const calculateSubtotal = () => {
    return invoiceData.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
  };

  const calculateTax = () => {
    return (calculateSubtotal() * invoiceData.taxRate) / 100;
  };

  const calculateTotal = () => {
    return calculateSubtotal() + calculateTax() - invoiceData.discountAmount;
  };

  const generateInvoice = async () => {
    // Validate required fields
    if (!invoiceData.customerName.trim()) {
      showError(t('error'), 'Customer name is required');
      return;
    }

    if (invoiceData.items.some(item => !item.description.trim())) {
      showError(t('error'), 'All items must have descriptions');
      return;
    }

    setLoading(true);
    showInfo('Processing', 'Generating invoice PDF...');

    try {
      // Use institution data from Firebase or fallback
      const institutionInfo = institutionData || userProfile || {
        institutionName: 'AI Accounting Guru',
        address: '123 Business Street',
        phone: '+1 (555) 123-4567',
        website: 'www.aiaccountingguru.com'
      };

      const institutionDataForPDF = {
        institutionName: institutionInfo.institutionName || 'Your Institution',
        address: institutionInfo.address || '',
        phone: institutionInfo.phone || '',
        email: institutionInfo.email || userProfile?.email || '',
        website: institutionInfo.website || '',
        city: institutionInfo.city || '',
        state: institutionInfo.state || '',
        zipCode: institutionInfo.zipCode || '',
        country: institutionInfo.country || ''
      };

      // Generate PDF using the backend service
      const result = await pdfService.generateInvoicePDF(
        invoiceData,
        institutionDataForPDF,
        i18n.language
      );

      if (result.success) {
        showSuccess(
          t('success'),
          'Invoice PDF generated and downloaded successfully!'
        );
      }
    } catch (error) {
      console.error('Invoice generation error:', error);
      showError(
        t('error'),
        `Invoice generation failed: ${error.message}`
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg p-8 text-white mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2 flex items-center">
              <Sparkles className="w-8 h-8 mr-3" />
              {t('invoiceGenerator')}
            </h1>
            <p className="text-purple-100">
              Create professional invoices with AI-powered suggestions
            </p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold">
              ${calculateTotal().toFixed(2)}
            </div>
            <div className="text-purple-200 text-sm">
              {t('grandTotal')}
            </div>
          </div>
        </div>
      </div>

      {/* Institution Info Display */}
      {institutionData && (
        <div className="bg-white rounded-lg border border-gray-200 p-4 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-gray-900">{institutionData.institutionName}</h3>
              <p className="text-sm text-gray-600">{institutionData.address}</p>
              {institutionData.phone && (
                <p className="text-sm text-gray-600">Phone: {institutionData.phone}</p>
              )}
            </div>
            <div className="text-sm text-gray-500">
              This information will appear on your invoices
            </div>
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Invoice Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Invoice Details */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center mb-4">
              <FileText className="w-6 h-6 text-blue-600 mr-3" />
              <h2 className="text-xl font-semibold text-gray-900">{t('invoiceDetails')}</h2>
            </div>
            
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('invoiceNumber')}
                </label>
                <input
                  type="text"
                  value={invoiceData.invoiceNumber}
                  onChange={(e) => handleInputChange('invoiceNumber', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('invoiceDate')}
                </label>
                <input
                  type="date"
                  value={invoiceData.invoiceDate}
                  onChange={(e) => handleInputChange('invoiceDate', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('dueDate')}
                </label>
                <input
                  type="date"
                  value={invoiceData.dueDate}
                  onChange={(e) => handleInputChange('dueDate', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Customer Information */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center mb-4">
              <User className="w-6 h-6 text-blue-600 mr-3" />
              <h2 className="text-xl font-semibold text-gray-900">{t('billTo')}</h2>
            </div>
            
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('customerName')}
                </label>
                <input
                  type="text"
                  value={invoiceData.customerName}
                  onChange={(e) => handleInputChange('customerName', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder={t('customerName')}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('customerEmail')}
                </label>
                <input
                  type="email"
                  value={invoiceData.customerEmail}
                  onChange={(e) => handleInputChange('customerEmail', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder={t('customerEmail')}
                />
              </div>
              
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('customerAddress')}
                </label>
                <textarea
                  value={invoiceData.customerAddress}
                  onChange={(e) => handleInputChange('customerAddress', e.target.value)}
                  rows="3"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder={t('customerAddress')}
                />
              </div>
            </div>
          </div>

          {/* Items */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center">
                <Calculator className="w-6 h-6 text-blue-600 mr-3" />
                <h2 className="text-xl font-semibold text-gray-900">{t('items')}</h2>
              </div>
              <button
                onClick={addItem}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>{t('addItem')}</span>
              </button>
            </div>
            
            <div className="space-y-4">
              {invoiceData.items.map((item, index) => (
                <div key={index} className="grid grid-cols-12 gap-4 items-end">
                  <div className="col-span-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {t('itemDescription')}
                    </label>
                    <input
                      type="text"
                      value={item.description}
                      onChange={(e) => handleItemChange(index, 'description', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder={t('itemDescription')}
                    />
                  </div>
                  
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {t('quantity')}
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={item.quantity}
                      onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {t('unitPrice')}
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={item.unitPrice}
                      onChange={(e) => handleItemChange(index, 'unitPrice', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  
                  <div className="col-span-1">
                    <div className="text-sm font-medium text-gray-700 mb-2">
                      {t('total')}
                    </div>
                    <div className="px-3 py-2 bg-gray-50 rounded-lg text-right font-semibold">
                      ${(item.quantity * item.unitPrice).toFixed(2)}
                    </div>
                  </div>
                  
                  <div className="col-span-1">
                    {invoiceData.items.length > 1 && (
                      <button
                        onClick={() => removeItem(index)}
                        className="p-2 text-red-600 hover:text-red-800 transition-colors"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Institution Info */}
          {userProfile && (
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center mb-4">
                <Building className="w-6 h-6 text-blue-600 mr-3" />
                <h3 className="text-lg font-semibold text-gray-900">{t('institutionInformation')}</h3>
              </div>
              <div className="space-y-2 text-sm text-gray-600">
                <div className="font-semibold text-gray-900">{userProfile.institutionName}</div>
                {userProfile.address && <div>{userProfile.address}</div>}
                {userProfile.phone && <div>Phone: {userProfile.phone}</div>}
                {userProfile.website && <div>Website: {userProfile.website}</div>}
              </div>
            </div>
          )}

          {/* Totals */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center mb-4">
              <DollarSign className="w-6 h-6 text-blue-600 mr-3" />
              <h3 className="text-lg font-semibold text-gray-900">{t('totals')}</h3>
            </div>
            
            <div className="space-y-4">
              <div className="flex justify-between">
                <span className="text-gray-600">{t('subtotal')}:</span>
                <span className="font-semibold">${calculateSubtotal().toFixed(2)}</span>
              </div>
              
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-gray-600">{t('taxRate')} (%):</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    value={invoiceData.taxRate}
                    onChange={(e) => handleInputChange('taxRate', parseFloat(e.target.value) || 0)}
                    className="w-20 px-2 py-1 border border-gray-300 rounded text-right"
                  />
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">{t('tax')}:</span>
                  <span className="font-semibold">${calculateTax().toFixed(2)}</span>
                </div>
              </div>
              
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-gray-600">{t('discount')}:</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={invoiceData.discountAmount}
                    onChange={(e) => handleInputChange('discountAmount', parseFloat(e.target.value) || 0)}
                    className="w-20 px-2 py-1 border border-gray-300 rounded text-right"
                  />
                </div>
              </div>
              
              <div className="border-t pt-4">
                <div className="flex justify-between text-lg font-bold">
                  <span>{t('grandTotal')}:</span>
                  <span className="text-blue-600">${calculateTotal().toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* AI Suggestions */}
          <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-lg border border-purple-200 p-6">
            <div className="flex items-center mb-4">
              <Sparkles className="w-6 h-6 text-purple-600 mr-3" />
              <h3 className="text-lg font-semibold text-gray-900">AI Suggestions</h3>
            </div>
            
            {aiSuggestion ? (
              <div className="bg-white rounded-lg p-4 mb-4">
                <p className="text-sm text-gray-700">{aiSuggestion}</p>
              </div>
            ) : (
              <p className="text-sm text-gray-600 mb-4">
                Get AI-powered suggestions to improve your invoice
              </p>
            )}
            
            <button
              onClick={generateAISuggestion}
              disabled={isGeneratingAI}
              className="w-full px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 transition-colors"
            >
              {isGeneratingAI ? 'Generating...' : 'Get AI Suggestion'}
            </button>
          </div>

          {/* Generate Invoice */}
          <button
            onClick={generateInvoice}
            disabled={loading || !invoiceData.customerName || invoiceData.items.some(item => !item.description)}
            className="w-full px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 font-semibold flex items-center justify-center space-x-2"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>{t('generatingReport')}</span>
              </>
            ) : (
              <>
                <Download className="w-5 h-5" />
                <span>{t('generateInvoice')}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default InvoiceGenerator;
