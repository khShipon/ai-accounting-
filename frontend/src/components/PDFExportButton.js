import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';
import { Download, FileText, Loader } from 'lucide-react';
import pdfService from '../services/pdfService';

const PDFExportButton = ({
  reportType,
  reportData,
  filename,
  className = '',
  variant = 'primary'
}) => {
  const { t, i18n } = useTranslation();
  const { userProfile } = useAuth();
  const { showSuccess, showError, showWarning } = useNotification();
  const [isGenerating, setIsGenerating] = useState(false);

  const generatePDF = async () => {
    console.log('PDF Generation - Report Type:', reportType);
    console.log('PDF Generation - Report Data:', reportData);
    console.log('PDF Generation - User Profile:', userProfile);

    // Fetch current institution settings
    let institutionData;
    try {
      const response = await fetch('http://localhost:5000/api/institution');
      const data = await response.json();

      if (data.success) {
        institutionData = data.data;
      } else {
        throw new Error('Failed to fetch institution settings');
      }
    } catch (error) {
      console.warn('Could not fetch institution settings, using default:', error);
      // Create default user profile if API fails
      institutionData = {
        institutionName: 'AI Accounting Guru',
        address: '123 Business Street',
        phone: '+1 (555) 123-4567',
        website: 'www.aiaccountingguru.com',
        city: 'Business City',
        state: 'BC',
        zipCode: '12345',
        country: 'USA'
      };
    }

    // Allow empty data for journal entries - PDF will show "No entries found"
    if (!reportData && !['journal', 'comprehensive-journal'].includes(reportType)) {
      showError(
        t('error'),
        'No data available for PDF generation'
      );
      return;
    }

    // For journal types, allow empty array
    if (['journal', 'comprehensive-journal'].includes(reportType) && !reportData) {
      console.log('Journal reportData is null, using empty array');
      // We'll pass empty array to PDF generation
    }

    // Check if reportData has actual content based on report type
    if (reportType === 'income-statement') {
      const hasRevenues = reportData.revenues && reportData.revenues.length > 0;
      const hasExpenses = reportData.expenses && reportData.expenses.length > 0;

      // Allow PDF generation even if only one section has data
      if (!hasRevenues && !hasExpenses && !reportData.totalRevenue && !reportData.totalExpenses) {
        showWarning(
          t('warning'),
          'Income statement has no financial data to export'
        );
        return;
      }
    } else if (reportType === 'trial-balance') {
      if (!reportData.accounts || reportData.accounts.length === 0) {
        showWarning(
          t('warning'),
          'Trial balance has no account data to export'
        );
        return;
      }
    } else if (reportType === 'balance-sheet') {
      const hasAssets = reportData.assets && reportData.assets.length > 0;
      const hasLiabilities = reportData.liabilities && reportData.liabilities.length > 0;
      const hasEquity = reportData.equity && reportData.equity.length > 0;

      if (!hasAssets && !hasLiabilities && !hasEquity) {
        showWarning(
          t('warning'),
          'Balance sheet has no financial data to export'
        );
        return;
      }
    } else if (reportType === 'journal') {
      // Handle both array format and object with entries property
      const entries = Array.isArray(reportData) ? reportData : reportData.entries || [];
      console.log('Journal validation - reportData:', reportData);
      console.log('Journal validation - entries:', entries);
      if (!entries || entries.length === 0) {
        // Allow PDF generation with empty data - PDF will show "No entries found"
        console.log('No journal entries found, but allowing PDF generation with empty data');
      }
    }

    setIsGenerating(true);

    showSuccess(
      t('generatingReport'),
      'PDF generation started...'
    );

    try {
      // institutionData is already fetched above

      // Get current language
      const language = i18n.language;

      // Generate appropriate PDF based on report type using new backend service
      let result;
      switch (reportType) {
        case 'trial-balance':
          result = await pdfService.generateTrialBalancePDF(reportData, institutionData, language);
          break;
        case 'income-statement':
          result = await pdfService.generateIncomeStatementPDF(reportData, institutionData, language);
          break;
        case 'balance-sheet':
          result = await pdfService.generateBalanceSheetPDF(reportData, institutionData, language);
          break;
        case 'journal':
          result = await pdfService.generateJournalPDF(reportData || [], institutionData, language);
          break;
        default:
          throw new Error('Unsupported report type');
      }

      // Show success message
      if (result.success) {
        showSuccess(
          t('success'),
          'PDF report generated and downloaded successfully!'
        );
      }

    } catch (error) {
      console.error('PDF generation error:', error);
      showError(
        t('error'),
        `PDF generation failed: ${error.message}`
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const buttonClasses = {
    primary: 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white',
    secondary: 'bg-white border border-gray-300 hover:bg-gray-50 text-gray-700',
    success: 'bg-green-600 hover:bg-green-700 text-white',
    outline: 'border-2 border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white'
  };

  return (
    <button
      onClick={generatePDF}
      disabled={isGenerating || !reportData}
      className={`
        inline-flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all duration-200 
        transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none
        ${buttonClasses[variant]} ${className}
      `}
    >
      {isGenerating ? (
        <>
          <Loader className="w-4 h-4 animate-spin" />
          <span>{t('generatingReport')}</span>
        </>
      ) : (
        <>
          <Download className="w-4 h-4" />
          <span>{t('downloadPDF')}</span>
        </>
      )}
    </button>
  );
};

// PDF Export Card Component for better UX
export const PDFExportCard = ({ 
  reportType, 
  reportData, 
  title, 
  description,
  filename 
}) => {
  const { t } = useTranslation();

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
            <FileText className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
            <p className="text-sm text-gray-600 mt-1">{description}</p>
          </div>
        </div>
        <PDFExportButton
          reportType={reportType}
          reportData={reportData}
          filename={filename}
          variant="outline"
        />
      </div>
    </div>
  );
};

export default PDFExportButton;
