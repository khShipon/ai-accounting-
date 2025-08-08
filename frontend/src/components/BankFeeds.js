import React, { useState, useEffect } from 'react';
import apiService from '../services/apiService';
const BankFeeds = () => {
  const [bankAccounts, setBankAccounts] = useState([]);
  const [bankTransactions, setBankTransactions] = useState([]);
  const [selectedAccount, setSelectedAccount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [newAccount, setNewAccount] = useState({
    account_name: '',
    account_number: '',
    bank_name: '',
    initial_balance: 0
  });
  const [showAddAccount, setShowAddAccount] = useState(false);
  const [reconciliationData, setReconciliationData] = useState({
    statement_date: '',
    statement_balance: 0
  });
  const [showReconciliation, setShowReconciliation] = useState(false);
  const [unreconciledTransactions, setUnreconciledTransactions] = useState([]);
  const [reconciliationRecords, setReconciliationRecords] = useState([]);

  // Fetch bank accounts on component mount
  useEffect(() => {
    fetchBankAccounts();
    fetchReconciliationRecords();
  }, []);

  // Fetch bank accounts
  const fetchBankAccounts = async () => {
    try {
      setLoading(true);
      const response = await apiService.get('/api/bank-accounts');
      if (response.success) {
        setBankAccounts(response.accounts);
        if (response.accounts.length > 0 && !selectedAccount) {
          setSelectedAccount(response.accounts[0].id);
        }
      } else {
        setError(response.error || 'Failed to fetch bank accounts');
      }
    } catch (err) {
      setError('Failed to fetch bank accounts: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Fetch bank transactions for selected account
  const fetchBankTransactions = async (accountId) => {
    try {
      setLoading(true);
      const response = await apiService.get(`/api/bank-transactions?account_id=${accountId}`);
      if (response.success) {
        setBankTransactions(response.transactions);
      } else {
        setError(response.error || 'Failed to fetch bank transactions');
      }
    } catch (err) {
      setError('Failed to fetch bank transactions: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Fetch reconciliation records
  const fetchReconciliationRecords = async () => {
    try {
      const response = await apiService.get('/api/reconciliation');
      if (response.success) {
        setReconciliationRecords(response.records);
      }
    } catch (err) {
      console.error('Failed to fetch reconciliation records:', err);
    }
  };

  // Handle account selection change
  const handleAccountChange = (accountId) => {
    setSelectedAccount(accountId);
    fetchBankTransactions(accountId);
  };

  // Handle adding a new bank account
  const handleAddAccount = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const response = await apiService.post('/api/bank-accounts', newAccount);
      if (response.success) {
        setSuccess('Bank account added successfully');
        setNewAccount({
          account_name: '',
          account_number: '',
          bank_name: '',
          initial_balance: 0
        });
        setShowAddAccount(false);
        fetchBankAccounts();
      } else {
        setError(response.error || 'Failed to add bank account');
      }
    } catch (err) {
      setError('Failed to add bank account: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Handle AI categorization of a transaction
  const handleCategorizeTransaction = async (transactionId, description, amount) => {
    try {
      setLoading(true);
      const response = await apiService.post('/api/bank-transactions/categorize', {
        description,
        amount
      });
      
      if (response.success) {
        // Update the transaction with the AI categorization
        const updateResponse = await apiService.post(`/api/bank-transactions/${transactionId}/categorize`, {
          category: response.category,
          confidence: response.confidence
        });
        
        if (updateResponse.success) {
          setSuccess(`Transaction categorized as ${response.category} with ${Math.round(response.confidence * 100)}% confidence`);
          // Refresh transactions
          fetchBankTransactions(selectedAccount);
        } else {
          setError(updateResponse.error || 'Failed to update transaction category');
        }
      } else {
        setError(response.error || 'Failed to categorize transaction');
      }
    } catch (err) {
      setError('Failed to categorize transaction: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Handle starting reconciliation
  const handleStartReconciliation = async () => {
    try {
      setLoading(true);
      const response = await apiService.get(`/api/reconciliation/${selectedAccount}/unreconciled?statement_date=${reconciliationData.statement_date}`);
      if (response.success) {
        setUnreconciledTransactions(response.transactions);
        setShowReconciliation(true);
      } else {
        setError(response.error || 'Failed to fetch unreconciled transactions');
      }
    } catch (err) {
      setError('Failed to start reconciliation: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Handle reconciling a transaction
  const handleReconcileTransaction = async (transactionId) => {
    try {
      const response = await apiService.post(`/api/bank-transactions/${transactionId}/reconcile`);
      if (response.success) {
        setSuccess('Transaction reconciled successfully');
        // Remove from unreconciled list
        setUnreconciledTransactions(prev => prev.filter(t => t.id !== transactionId));
        // Add to reconciliation record
        const reconciliationResponse = await apiService.post('/api/reconciliation', {
          account_id: selectedAccount,
          statement_date: reconciliationData.statement_date,
          statement_balance: reconciliationData.statement_balance,
          reconciled_transactions: [transactionId]
        });
        if (reconciliationResponse.success) {
          fetchReconciliationRecords();
        }
      } else {
        setError(response.error || 'Failed to reconcile transaction');
      }
    } catch (err) {
      setError('Failed to reconcile transaction: ' + err.message);
    }
  };

  // Handle detecting anomalies
  const handleDetectAnomalies = async () => {
    try {
      setLoading(true);
      const response = await apiService.post('/api/bank-transactions/anomalies', {
        transactions: bankTransactions,
        threshold: 1000.0
      });
      if (response.success) {
        if (response.anomalies.length > 0) {
          setError(`Found ${response.anomalies.length} anomalies. Check console for details.`);
          console.log('Anomalies detected:', response.anomalies);
        } else {
          setSuccess('No anomalies detected');
        }
      } else {
        setError(response.error || 'Failed to detect anomalies');
      }
    } catch (err) {
      setError('Failed to detect anomalies: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Bank Feeds & Reconciliation</h1>
        <p className="text-gray-600">Automatically import and reconcile your bank transactions</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <div className="flex items-center text-red-700">
            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            {error}
          </div>
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
          <div className="flex items-center text-green-700">
            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            {success}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-800">Bank Accounts</h2>
              <button
                onClick={() => setShowAddAccount(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center transition-colors"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Add Account
              </button>
            </div>

            {showAddAccount && (
              <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                <h3 className="text-lg font-medium text-gray-800 mb-4">Add New Bank Account</h3>
                <form onSubmit={handleAddAccount}>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Account Name</label>
                      <input
                        type="text"
                        value={newAccount.account_name}
                        onChange={(e) => setNewAccount({...newAccount, account_name: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Account Number</label>
                      <input
                        type="text"
                        value={newAccount.account_number}
                        onChange={(e) => setNewAccount({...newAccount, account_number: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Bank Name</label>
                      <input
                        type="text"
                        value={newAccount.bank_name}
                        onChange={(e) => setNewAccount({...newAccount, bank_name: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Initial Balance</label>
                      <input
                        type="number"
                        step="0.01"
                        value={newAccount.initial_balance}
                        onChange={(e) => setNewAccount({...newAccount, initial_balance: parseFloat(e.target.value) || 0})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                  <div className="flex space-x-3">
                    <button
                      type="submit"
                      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
                      disabled={loading}
                    >
                      {loading ? 'Adding...' : 'Add Account'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAddAccount(false)}
                      className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded-lg transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {bankAccounts.length > 0 ? (
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {bankAccounts.map((account) => (
                    <button
                      key={account.id}
                      onClick={() => handleAccountChange(account.id)}
                      className={`px-4 py-2 rounded-lg transition-colors ${
                        selectedAccount === account.id
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 hover:bg-gray-200 text-gray-800'
                      }`}
                    >
                      {account.account_name} - {account.account_number}
                    </button>
                  ))}
                </div>

                {selectedAccount && (
                  <div className="mt-6">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg font-medium text-gray-800">Transactions</h3>
                      <div className="flex space-x-3">
                        <button
                          onClick={handleDetectAnomalies}
                          className="bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded-lg flex items-center transition-colors"
                        >
                          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                          </svg>
                          Detect Anomalies
                        </button>
                        <button
                          onClick={() => setShowReconciliation(true)}
                          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center transition-colors"
                        >
                          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          Reconcile
                        </button>
                      </div>
                    </div>

                    {showReconciliation && (
                      <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                        <h3 className="text-lg font-medium text-gray-800 mb-4">Reconciliation</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Statement Date</label>
                            <input
                              type="date"
                              value={reconciliationData.statement_date}
                              onChange={(e) => setReconciliationData({...reconciliationData, statement_date: e.target.value})}
                              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                              required
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Statement Balance</label>
                            <input
                              type="number"
                              step="0.01"
                              value={reconciliationData.statement_balance}
                              onChange={(e) => setReconciliationData({...reconciliationData, statement_balance: parseFloat(e.target.value) || 0})}
                              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                              required
                            />
                          </div>
                        </div>
                        <button
                          onClick={handleStartReconciliation}
                          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors"
                          disabled={loading}
                        >
                          {loading ? 'Starting...' : 'Start Reconciliation'}
                        </button>
                      </div>
                    )}

                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {bankTransactions.map((transaction) => (
                            <tr key={transaction.id}>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {transaction.date}
                              </td>
                              <td className="px-6 py-4 text-sm text-gray-900">
                                {transaction.description}
                              </td>
                              <td className={`px-6 py-4 whitespace-nowrap text-sm font-medium ${
                                transaction.amount > 0 ? 'text-green-600' : 'text-red-600'
                              }`}>
                                {transaction.amount > 0 ? '+' : ''}{transaction.amount.toFixed(2)}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {transaction.category ? (
                                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                    {transaction.category}
                                    {transaction.category_confidence && (
                                      <span className="ml-1 text-xs text-blue-600">
                                        ({Math.round(transaction.category_confidence * 100)}%)
                                      </span>
                                    )}
                                  </span>
                                ) : (
                                  <span className="text-gray-400">Uncategorized</span>
                                )}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                <div className="flex space-x-2">
                                  {!transaction.category && (
                                    <button
                                      onClick={() => handleCategorizeTransaction(
                                        transaction.id, 
                                        transaction.description, 
                                        transaction.amount
                                      )}
                                      className="text-blue-600 hover:text-blue-900"
                                    >
                                      Categorize
                                    </button>
                                  )}
                                  {!transaction.reconciled && (
                                    <button
                                      onClick={() => handleReconcileTransaction(transaction.id)}
                                      className="text-green-600 hover:text-green-900"
                                    >
                                      Reconcile
                                    </button>
                                  )}
                                  {transaction.reconciled && (
                                    <span className="text-green-600 font-medium">Reconciled</span>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-12">
                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
                <h3 className="mt-2 text-lg font-medium text-gray-900">No bank accounts</h3>
                <p className="mt-1 text-gray-500">Get started by adding a new bank account.</p>
              </div>
            )}
          </div>
        </div>

        <div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sticky top-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Reconciliation History</h2>
            {reconciliationRecords.length > 0 ? (
              <div className="space-y-4">
                {reconciliationRecords.slice(0, 5).map((record) => (
                  <div key={record.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-medium text-gray-900">Account {record.account_id}</h3>
                        <p className="text-sm text-gray-500">{record.statement_date}</p>
                      </div>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        Completed
                      </span>
                    </div>
                    <div className="mt-2 flex justify-between">
                      <span className="text-sm text-gray-500">Statement Balance</span>
                      <span className="font-medium">${record.statement_balance?.toFixed(2)}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4">No reconciliation records found</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BankFeeds;