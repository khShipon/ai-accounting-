/**
 * API Service for AI Accounting Application
 * Centralized functions for all backend API calls
 */

import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    console.log(`API Response: ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    console.error('API Response Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

/**
 * Health check endpoint
 */
export const checkHealth = async () => {
  try {
    const response = await api.get('/health');
    return response.data;
  } catch (error) {
    throw new Error(`Health check failed: ${error.message}`);
  }
};

/**
 * Post a new transaction for AI processing
 * @param {string} text - Natural language transaction description
 * @returns {Promise<Object>} - Processed transaction data
 */
export const postTransaction = async (text) => {
  try {
    const response = await api.post('/transactions', { text });
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.error || error.message;
    throw new Error(`Transaction processing failed: ${errorMessage}`);
  }
};

/**
 * Add a manual journal entry
 * @param {Object} journalData - Manual journal entry data
 * @returns {Promise<Object>} - Response data
 */
export const addManualJournal = async (journalData) => {
  try {
    const response = await api.post('/manual-journal', journalData);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.error || error.message;
    throw new Error(`Manual journal entry failed: ${errorMessage}`);
  }
};

/**
 * Get all journal entries
 * @returns {Promise<Object>} - Journal entries data
 */
export const getJournal = async () => {
  try {
    const response = await api.get('/reports/journal');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.error || error.message;
    throw new Error(`Failed to fetch journal entries: ${errorMessage}`);
  }
};

/**
 * Get trial balance report
 * @returns {Promise<Object>} - Trial balance data
 */
export const getTrialBalance = async () => {
  try {
    const response = await api.get('/reports/trial-balance');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.error || error.message;
    throw new Error(`Failed to fetch trial balance: ${errorMessage}`);
  }
};

/**
 * Get income statement report
 * @returns {Promise<Object>} - Income statement data
 */
export const getIncomeStatement = async () => {
  try {
    const response = await api.get('/reports/income-statement');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.error || error.message;
    throw new Error(`Failed to fetch income statement: ${errorMessage}`);
  }
};

/**
 * Get balance sheet report
 * @returns {Promise<Object>} - Balance sheet data
 */
export const getBalanceSheet = async () => {
  try {
    const response = await api.get('/reports/balance-sheet');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.error || error.message;
    throw new Error(`Failed to fetch balance sheet: ${errorMessage}`);
  }
};

/**
 * Get all financial statements in one call
 * @returns {Promise<Object>} - All financial statements data
 */
export const getFinancialStatements = async () => {
  try {
    const response = await api.get('/reports/financial-statements');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.error || error.message;
    throw new Error(`Failed to fetch financial statements: ${errorMessage}`);
  }
};

/**
 * Get chart of accounts
 * @returns {Promise<Object>} - Chart of accounts data
 */
export const getChartOfAccounts = async () => {
  try {
    const response = await api.get('/chart-of-accounts');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.error || error.message;
    throw new Error(`Failed to fetch chart of accounts: ${errorMessage}`);
  }
};

/**
 * Get dashboard summary data
 * @returns {Promise<Object>} - Dashboard data
 */
export const getDashboardData = async () => {
  try {
    const response = await api.get('/dashboard-data');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.error || error.message;
    throw new Error(`Failed to fetch dashboard data: ${errorMessage}`);
  }
};

/**
 * Format currency for display
 * @param {number} amount - Amount to format
 * @returns {string} - Formatted currency string
 */
export const formatCurrency = (amount) => {
  if (typeof amount !== 'number') {
    return '$0.00';
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(amount);
};

/**
 * Format date for display
 * @param {string|Date} date - Date to format
 * @returns {string} - Formatted date string
 */
export const formatDate = (date) => {
  if (!date) return '';
  
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  
  if (isNaN(dateObj.getTime())) {
    return '';
  }
  
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(dateObj);
};

/**
 * Format date for display (date only)
 * @param {string|Date} date - Date to format
 * @returns {string} - Formatted date string
 */
export const formatDateOnly = (date) => {
  if (!date) return '';
  
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  
  if (isNaN(dateObj.getTime())) {
    return '';
  }
  
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(dateObj);
};

// Bank Feeds & Reconciliation API functions

/**
 * Add a new bank account
 * @param {Object} bankData - Bank account data
 * @returns {Promise<Object>} - Response data
 */
export const addBankAccount = async (bankData) => {
  try {
    const response = await api.post('/bank-accounts', bankData);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.error || error.message;
    throw new Error(`Failed to add bank account: ${errorMessage}`);
  }
};

/**
 * Get all bank accounts
 * @returns {Promise<Object>} - Bank accounts data
 */
export const getBankAccounts = async () => {
  try {
    const response = await api.get('/bank-accounts');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.error || error.message;
    throw new Error(`Failed to fetch bank accounts: ${errorMessage}`);
  }
};

/**
 * Add a new bank transaction
 * @param {Object} transactionData - Bank transaction data
 * @returns {Promise<Object>} - Response data
 */
export const addBankTransaction = async (transactionData) => {
  try {
    const response = await api.post('/bank-transactions', transactionData);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.error || error.message;
    throw new Error(`Failed to add bank transaction: ${errorMessage}`);
  }
};

/**
 * Get bank transactions with optional filtering
 * @param {Object} params - Filter parameters
 * @returns {Promise<Object>} - Bank transactions data
 */
export const getBankTransactions = async (params = {}) => {
  try {
    const response = await api.get('/bank-transactions', { params });
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.error || error.message;
    throw new Error(`Failed to fetch bank transactions: ${errorMessage}`);
  }
};

/**
 * Categorize a bank transaction using AI
 * @param {string} transactionId - Transaction ID
 * @param {Object} categoryData - Category data
 * @returns {Promise<Object>} - Response data
 */
export const categorizeTransaction = async (transactionId, categoryData) => {
  try {
    const response = await api.post(`/bank-transactions/${transactionId}/categorize`, categoryData);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.error || error.message;
    throw new Error(`Failed to categorize transaction: ${errorMessage}`);
  }
};

/**
 * AI-powered categorization of bank transactions
 * @param {Object} transactionData - Transaction data for categorization
 * @returns {Promise<Object>} - Categorization result
 */
export const categorizeTransactionAI = async (transactionData) => {
  try {
    const response = await api.post('/bank-transactions/categorize', transactionData);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.error || error.message;
    throw new Error(`Failed to categorize transaction with AI: ${errorMessage}`);
  }
};

/**
 * Add a new reconciliation record
 * @param {Object} reconciliationData - Reconciliation data
 * @returns {Promise<Object>} - Response data
 */
export const addReconciliationRecord = async (reconciliationData) => {
  try {
    const response = await api.post('/reconciliation', reconciliationData);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.error || error.message;
    throw new Error(`Failed to add reconciliation record: ${errorMessage}`);
  }
};

/**
 * Get reconciliation records
 * @param {Object} params - Filter parameters
 * @returns {Promise<Object>} - Reconciliation records data
 */
export const getReconciliationRecords = async (params = {}) => {
  try {
    const response = await api.get('/reconciliation', { params });
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.error || error.message;
    throw new Error(`Failed to fetch reconciliation records: ${errorMessage}`);
  }
};

/**
 * Get unreconciled transactions for an account
 * @param {string} accountId - Account ID
 * @param {Object} params - Additional parameters
 * @returns {Promise<Object>} - Unreconciled transactions data
 */
export const getUnreconciledTransactions = async (accountId, params = {}) => {
  try {
    const response = await api.get(`/reconciliation/${accountId}/unreconciled`, { params });
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.error || error.message;
    throw new Error(`Failed to fetch unreconciled transactions: ${errorMessage}`);
  }
};

/**
 * Mark a transaction as reconciled
 * @param {string} transactionId - Transaction ID
 * @returns {Promise<Object>} - Response data
 */
export const reconcileTransaction = async (transactionId) => {
  try {
    const response = await api.post(`/bank-transactions/${transactionId}/reconcile`);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.error || error.message;
    throw new Error(`Failed to reconcile transaction: ${errorMessage}`);
  }
};

/**
 * Detect anomalies in transactions
 * @param {Object} anomalyData - Data for anomaly detection
 * @returns {Promise<Object>} - Anomalies data
 */
export const detectAnomalies = async (anomalyData) => {
  try {
    const response = await api.post('/bank-transactions/anomalies', anomalyData);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.error || error.message;
    throw new Error(`Failed to detect anomalies: ${errorMessage}`);
  }
};

/**
 * OCR: Extract expense fields from a receipt image
 * @param {string|Blob|Uint8Array} imageData - Base64 data URL or binary image
 * @returns {Promise<Object>} - Extracted fields
 */
export const ocrExpense = async (imageData) => {
  try {
    const response = await api.post('/expenses/ocr', { imageData });
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.error || error.message;
    throw new Error(`Failed to process receipt image: ${errorMessage}`);
  }
};

/**
 * Add new expense
 * @param {Object} expense - {date, amount, vendor, tax?, category?, description?}
 * @returns {Promise<Object>}
 */
export const addExpense = async (expense) => {
  try {
    const response = await api.post('/expenses', expense);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.error || error.message;
    throw new Error(`Failed to add expense: ${errorMessage}`);
  }
};

/**
 * Get expenses with optional filters
 * @param {Object} params - {user_id?, start_date?, end_date?}
 * @returns {Promise<Object>}
 */
export const getExpenses = async (params = {}) => {
  try {
    const response = await api.get('/expenses', { params });
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.error || error.message;
    throw new Error(`Failed to fetch expenses: ${errorMessage}`);
  }
};

/**
 * Update an expense
 * @param {string} expenseId
 * @param {Object} update - partial fields
 * @returns {Promise<Object>}
 */
export const updateExpense = async (expenseId, update) => {
  try {
    const response = await api.patch(`/expenses/${expenseId}`, update);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.error || error.message;
    throw new Error(`Failed to update expense: ${errorMessage}`);
  }
};

/**
 * Delete an expense
 * @param {string} expenseId
 * @returns {Promise<Object>}
 */
export const deleteExpense = async (expenseId) => {
  try {
    const response = await api.delete(`/expenses/${expenseId}`);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.error || error.message;
    throw new Error(`Failed to delete expense: ${errorMessage}`);
  }
};

/**
 * Get expense summary and category breakdown
 * @param {Object} params - {user_id?, start_date?, end_date?}
 * @returns {Promise<Object>}
 */
export const getExpenseSummary = async (params = {}) => {
  try {
    const response = await api.get('/expenses/summary', { params });
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.error || error.message;
    throw new Error(`Failed to fetch expense summary: ${errorMessage}`);
  }
};

/**
 * Get AI service configuration
 * @returns {Promise<Object>}
 */
export const getAIServiceConfig = async () => {
  try {
    const response = await api.get('/ai-service/config');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.error || error.message;
    throw new Error(`Failed to fetch AI service config: ${errorMessage}`);
  }
};

/**
 * Update AI service configuration
 * @param {Object} config - AI service configuration
 * @returns {Promise<Object>}
 */
export const updateAIServiceConfig = async (config) => {
  try {
    const response = await api.post('/ai-service/config', config);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.error || error.message;
    throw new Error(`Failed to update AI service config: ${errorMessage}`);
  }
};

/**
 * Test AI service connection
 * @param {Object} params - Test parameters
 * @returns {Promise<Object>}
 */
export const testAIServiceConnection = async (params = {}) => {
  try {
    const response = await api.post('/ai-service/test', params);
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.error || error.message;
    throw new Error(`Failed to test AI service connection: ${errorMessage}`);
  }
};

/**
 * Get available AI service providers
 * @returns {Promise<Object>}
 */
export const getAIServiceProviders = async () => {
  try {
    const response = await api.get('/ai-service/providers');
    return response.data;
  } catch (error) {
    const errorMessage = error.response?.data?.error || error.message;
    throw new Error(`Failed to fetch AI service providers: ${errorMessage}`);
  }
};

export default api;
