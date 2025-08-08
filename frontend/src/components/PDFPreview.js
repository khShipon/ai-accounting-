import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { FileText, Download, Eye, Building, Calendar, User } from 'lucide-react';

const PDFPreview = ({ reportType, reportData }) => {
  const { t, i18n } = useTranslation();
  const { userProfile } = useAuth();
  const [institutionData, setInstitutionData] = useState(null);
  const [previewData, setPreviewData] = useState(null);

  useEffect(() => {
    fetchInstitutionData();
    generatePreviewData();
  }, [reportType, reportData]);

  const fetchInstitutionData = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/institution');
      const data = await response.json();
      
      if (data.success) {
        setInstitutionData(data.data);
      }
    } catch (error) {
      console.error('Error fetching institution data:', error);
      setInstitutionData({
        institutionName: 'AI Accounting Guru',
        address: '123 Business Street',
        phone: '+1 (555) 123-4567',
        website: 'www.aiaccountingguru.com'
      });
    }
  };

  const generatePreviewData = () => {
    if (!reportData) return;

    let preview = {
      title: '',
      summary: '',
      entryCount: 0,
      dateRange: '',
      totalAmount: 0
    };

    switch (reportType) {
      case 'journal':
      case 'comprehensive-journal':
        const entries = reportData.entries || [];
        preview.title = reportType === 'comprehensive-journal' 
          ? 'Comprehensive Journal Report' 
          : 'Journal Entries Report';
        preview.entryCount = entries.length;
        preview.summary = `${entries.length} journal entries with detailed transaction information`;
        
        if (entries.length > 0) {
          const dates = entries.map(e => e.date).filter(Boolean);
          if (dates.length > 0) {
            const minDate = Math.min(...dates.map(d => new Date(d)));
            const maxDate = Math.max(...dates.map(d => new Date(d)));
            preview.dateRange = new Date(minDate).toLocaleDateString() + ' - ' + new Date(maxDate).toLocaleDateString();
          }
          
          const totalDebits = entries.reduce((sum, e) => sum + (parseFloat(e.debit) || 0), 0);
          const totalCredits = entries.reduce((sum, e) => sum + (parseFloat(e.credit) || 0), 0);
          preview.totalAmount = totalDebits + totalCredits;
        }
        break;
        
      case 'trial-balance':
        preview.title = 'Trial Balance Report';
        preview.entryCount = reportData.accounts?.length || 0;
        preview.summary = `Trial balance with ${preview.entryCount} accounts`;
        preview.totalAmount = reportData.totalDebits || 0;
        break;
        
      case 'income-statement':
        preview.title = 'Income Statement';
        preview.summary = 'Comprehensive income and expense analysis';
        preview.totalAmount = (reportData.totalRevenue || 0) - (reportData.totalExpenses || 0);
        break;
        
      case 'balance-sheet':
        preview.title = 'Balance Sheet';
        preview.summary = 'Assets, liabilities, and equity statement';
        preview.totalAmount = reportData.totalAssets || 0;
        break;
        
      default:
        preview.title = 'Financial Report';
        preview.summary = 'Custom financial report';
    }

    setPreviewData(preview);
  };

  if (!institutionData || !previewData) {
    return (
      <div className="glass-effect border border-white/20 rounded-2xl p-6 backdrop-blur-xl">
        <div className="animate-pulse">
          <div className="h-4 bg-white/20 rounded w-3/4 mb-2"></div>
          <div className="h-3 bg-white/20 rounded w-1/2"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-effect border border-white/20 rounded-2xl p-6 backdrop-blur-xl">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-blue-600 rounded-2xl flex items-center justify-center">
            <FileText className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">PDF Preview</h3>
            <p className="text-sm text-white/70">How your PDF will look</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Eye className="w-5 h-5 text-white/60" />
          <span className="text-sm text-white/60">Preview Mode</span>
        </div>
      </div>

      {/* PDF Header Preview */}
      <div className="bg-white/10 rounded-xl p-4 mb-4 border border-white/20">
        <div className="text-center mb-3">
          <div className="flex items-center justify-center space-x-2 mb-2">
            <Building className="w-5 h-5 text-blue-300" />
            <h2 className="text-xl font-bold text-white">
              {institutionData.institutionName}
            </h2>
          </div>
          <p className="text-sm text-white/80">{institutionData.address}</p>
          <div className="flex items-center justify-center space-x-4 mt-2 text-xs text-white/70">
            {institutionData.phone && (
              <span>📞 {institutionData.phone}</span>
            )}
            {institutionData.website && (
              <span>🌐 {institutionData.website}</span>
            )}
          </div>
        </div>
        
        <div className="border-t border-white/20 pt-3">
          <h3 className="text-lg font-bold text-center text-white">
            {previewData.title}
          </h3>
        </div>
      </div>

      {/* Report Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div className="bg-white/10 rounded-xl p-4 border border-white/20">
          <div className="flex items-center space-x-2 mb-2">
            <Calendar className="w-4 h-4 text-blue-300" />
            <span className="text-sm font-medium text-white">Report Details</span>
          </div>
          <div className="space-y-1 text-sm text-white/80">
            <p>📊 {previewData.summary}</p>
            {previewData.entryCount > 0 && (
              <p>📝 {previewData.entryCount} entries</p>
            )}
            {previewData.dateRange && (
              <p>📅 {previewData.dateRange}</p>
            )}
          </div>
        </div>

        <div className="bg-white/10 rounded-xl p-4 border border-white/20">
          <div className="flex items-center space-x-2 mb-2">
            <User className="w-4 h-4 text-green-300" />
            <span className="text-sm font-medium text-white">Generation Info</span>
          </div>
          <div className="space-y-1 text-sm text-white/80">
            <p>👤 Generated by: {userProfile?.displayName || 'User'}</p>
            <p>🕒 Date: {new Date().toLocaleDateString()}</p>
            <p>🌐 Language: {i18n.language === 'en' ? 'English' : 'Bengali'}</p>
            {previewData.totalAmount > 0 && (
              <p>💰 Total: ${previewData.totalAmount.toLocaleString()}</p>
            )}
          </div>
        </div>
      </div>

      {/* Features Included */}
      <div className="bg-white/10 rounded-xl p-4 border border-white/20">
        <h4 className="text-sm font-medium text-white mb-3 flex items-center">
          <span className="mr-2">✨</span>
          PDF Features Included
        </h4>
        <div className="grid grid-cols-2 gap-2 text-xs text-white/70">
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 bg-green-400 rounded-full"></span>
            <span>Institution Header</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 bg-green-400 rounded-full"></span>
            <span>Professional Formatting</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 bg-green-400 rounded-full"></span>
            <span>Detailed Tables</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 bg-green-400 rounded-full"></span>
            <span>Summary Statistics</span>
          </div>
          {reportType === 'comprehensive-journal' && (
            <>
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 bg-blue-400 rounded-full"></span>
                <span>Transaction Links</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 bg-blue-400 rounded-full"></span>
                <span>Tags & References</span>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="mt-4 text-center">
        <p className="text-xs text-white/60">
          💡 Your institution name "{institutionData.institutionName}" will appear on all PDF reports
        </p>
      </div>
    </div>
  );
};

export default PDFPreview;
