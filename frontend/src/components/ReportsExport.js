import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { 
  getTrialBalance, 
  getIncomeStatement, 
  getBalanceSheet, 
  getJournal 
} from '../services/apiService';
import { PDFExportCard } from './PDFExportButton';
import { 
  FileText, 
  Download, 
  Calendar, 
  Building, 
  Loader,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

const ReportsExport = () => {
  const { t } = useTranslation();
  const { userProfile } = useAuth();
  const [reportData, setReportData] = useState({
    trialBalance: null,
    incomeStatement: null,
    balanceSheet: null,
    journal: null
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Institution settings state
  const [institutionSettings, setInstitutionSettings] = useState(null);

  useEffect(() => {
    fetchAllReports();
    fetchInstitutionSettings();
  }, []);

  const fetchInstitutionSettings = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/institution');
      const data = await response.json();

      if (data.success) {
        setInstitutionSettings(data.data);
      } else {
        // Use default settings
        setInstitutionSettings({
          institutionName: 'AI Accounting Guru',
          address: '123 Business Street',
          phone: '+1 (555) 123-4567',
          website: 'www.aiaccountingguru.com',
          city: 'Business City',
          state: 'BC',
          zipCode: '12345',
          country: 'USA'
        });
      }
    } catch (error) {
      console.warn('Could not fetch institution settings:', error);
      // Use default settings
      setInstitutionSettings({
        institutionName: 'AI Accounting Guru',
        address: '123 Business Street',
        phone: '+1 (555) 123-4567',
        website: 'www.aiaccountingguru.com',
        city: 'Business City',
        state: 'BC',
        zipCode: '12345',
        country: 'USA'
      });
    }
  };

  const fetchAllReports = async () => {
    setLoading(true);
    setError(null);

    try {
      const [trialBalance, incomeStatement, balanceSheet, journal] = await Promise.all([
        getTrialBalance(),
        getIncomeStatement(),
        getBalanceSheet(),
        getJournal()
      ]);

      console.log('Report Data Fetched:', {
        trialBalance,
        incomeStatement,
        balanceSheet,
        journal
      });

      const processedData = {
        trialBalance: trialBalance.success ? trialBalance.trialBalance : null,
        incomeStatement: incomeStatement.success ? incomeStatement.incomeStatement : null,
        balanceSheet: balanceSheet.success ? balanceSheet.balanceSheet : null,
        journal: journal.success ? journal.entries : null
      };

      console.log('Processed Report Data:', processedData);

      setReportData(processedData);
    } catch (err) {
      setError('Failed to fetch report data: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const getCurrentDateTime = () => {
    const now = new Date();
    return {
      date: now.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }),
      time: now.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      })
    };
  };

  const { date, time } = getCurrentDateTime();

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <div className="flex items-center justify-center py-12">
          <Loader className="w-8 h-8 animate-spin mr-3 text-blue-600" />
          <span className="text-lg text-gray-600">Loading report data...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <div className="flex items-center">
            <AlertCircle className="w-6 h-6 text-red-600 mr-3" />
            <div>
              <h3 className="text-lg font-semibold text-red-800">Error Loading Reports</h3>
              <p className="text-red-600 mt-1">{error}</p>
            </div>
          </div>
          <button
            onClick={fetchAllReports}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg p-8 text-white mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">
              {userProfile?.institutionName ?
                `${userProfile.institutionName} Reports` :
                t('generateReport')
              }
            </h1>
            <p className="text-blue-100">
              {userProfile?.institutionName ?
                `Professional PDF reports for ${userProfile.institutionName}` :
                'Download professional PDF reports with your institution\'s branding'
              }
            </p>
          </div>
          <div className="text-right">
            <div className="flex items-center text-blue-100 mb-2">
              <Calendar className="w-4 h-4 mr-2" />
              <span>{date}</span>
            </div>
            <div className="text-sm text-blue-200">
              Generated at {time}
            </div>
          </div>
        </div>
      </div>

      {/* Institution Info */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 mb-8">
        <div className="flex items-center mb-4">
          <Building className="w-6 h-6 text-blue-600 mr-3" />
          <h2 className="text-xl font-semibold text-gray-900">Institution Information</h2>
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">
              {institutionSettings?.institutionName || 'Loading...'}
            </h3>
            {institutionSettings?.address && (
              <p className="text-gray-600 mb-2">{institutionSettings.address}</p>
            )}
            <div className="text-sm text-gray-500">
              {institutionSettings?.city && `${institutionSettings.city}, `}
              {institutionSettings?.state && `${institutionSettings.state} `}
              {institutionSettings?.zipCode}
            </div>
          </div>
          <div className="text-sm text-gray-600">
            {institutionSettings?.phone && (
              <div className="mb-1">Phone: {institutionSettings.phone}</div>
            )}
            {institutionSettings?.website && (
              <div>Website: {institutionSettings.website}</div>
            )}
          </div>
        </div>
      </div>

      {/* Available Reports */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Available Reports</h2>
        <div className="grid md:grid-cols-2 gap-6">
          <PDFExportCard
            reportType="trial-balance"
            reportData={reportData.trialBalance}
            title="Trial Balance"
            description="Complete list of all accounts with debit and credit balances"
            filename={`${institutionSettings?.institutionName?.replace(/[^a-zA-Z0-9]/g, '_')}_Trial_Balance_${new Date().toISOString().slice(0, 10)}.pdf`}
          />

          <PDFExportCard
            reportType="income-statement"
            reportData={reportData.incomeStatement}
            title="Income Statement"
            description="Revenue, expenses, and net income for the current period"
            filename={`${institutionSettings?.institutionName?.replace(/[^a-zA-Z0-9]/g, '_')}_Income_Statement_${new Date().toISOString().slice(0, 10)}.pdf`}
          />

          <PDFExportCard
            reportType="balance-sheet"
            reportData={reportData.balanceSheet}
            title="Balance Sheet"
            description="Assets, liabilities, and equity at a specific point in time"
            filename={`${institutionSettings?.institutionName?.replace(/[^a-zA-Z0-9]/g, '_')}_Balance_Sheet_${new Date().toISOString().slice(0, 10)}.pdf`}
          />

          <PDFExportCard
            reportType="journal"
            reportData={reportData.journal || []}
            title="Journal Entries"
            description="Complete record of all journal entries and transactions"
            filename={`${institutionSettings?.institutionName?.replace(/[^a-zA-Z0-9]/g, '_')}_Journal_Entries_${new Date().toISOString().slice(0, 10)}.pdf`}
          />
        </div>
      </div>

      {/* Report Features */}
      <div className="bg-gray-50 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">PDF Report Features</h3>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="flex items-center">
            <CheckCircle className="w-5 h-5 text-green-600 mr-3" />
            <span className="text-gray-700">Institution name and address header</span>
          </div>
          <div className="flex items-center">
            <CheckCircle className="w-5 h-5 text-green-600 mr-3" />
            <span className="text-gray-700">Professional formatting and layout</span>
          </div>
          <div className="flex items-center">
            <CheckCircle className="w-5 h-5 text-green-600 mr-3" />
            <span className="text-gray-700">Date and time stamps</span>
          </div>
          <div className="flex items-center">
            <CheckCircle className="w-5 h-5 text-green-600 mr-3" />
            <span className="text-gray-700">Page numbers and footers</span>
          </div>
          <div className="flex items-center">
            <CheckCircle className="w-5 h-5 text-green-600 mr-3" />
            <span className="text-gray-700">Bilingual support (English/Bengali)</span>
          </div>
          <div className="flex items-center">
            <CheckCircle className="w-5 h-5 text-green-600 mr-3" />
            <span className="text-gray-700">High-quality PDF output</span>
          </div>
        </div>
      </div>

      {/* Refresh Data */}
      <div className="mt-8 text-center">
        <button
          onClick={fetchAllReports}
          className="px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
        >
          Refresh All Report Data
        </button>
      </div>
    </div>
  );
};

export default ReportsExport;
