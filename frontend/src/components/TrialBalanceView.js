/**
 * Trial Balance View Component
 * Displays the trial balance with all account balances
 */

import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { getTrialBalance, formatCurrency } from '../services/apiService';
import PDFExportButton from './PDFExportButton';
import { Scale, Loader2, AlertCircle, RefreshCw, CheckCircle } from 'lucide-react';

const TrialBalanceView = ({ refreshTrigger }) => {
  const { t } = useTranslation();
  const [trialBalance, setTrialBalance] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchTrialBalance = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const result = await getTrialBalance();
      
      if (result.success) {
        setTrialBalance(result.trialBalance);
      } else {
        setError(result.error || 'Failed to fetch trial balance');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTrialBalance();
  }, [refreshTrigger]);

  const handleRefresh = () => {
    fetchTrialBalance();
  };

  if (isLoading) {
    return (
      <div className="card">
        <div className="card-content">
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin mr-2" />
            <span>Loading trial balance...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card">
        <div className="card-content">
          <div className="flex items-center justify-center py-8 text-danger-600">
            <AlertCircle className="h-6 w-6 mr-2" />
            <span>{error}</span>
          </div>
          <div className="flex justify-center mt-4">
            <button onClick={handleRefresh} className="btn-secondary">
              <RefreshCw className="h-4 w-4 mr-2" />
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  const isBalanced = trialBalance && 
    Math.abs(trialBalance.totalDebits - trialBalance.totalCredits) < 0.01;

  // Group accounts by type
  const groupedAccounts = {};
  if (trialBalance && trialBalance.accounts) {
    trialBalance.accounts.forEach(account => {
      const type = account.accountType;
      if (!groupedAccounts[type]) {
        groupedAccounts[type] = [];
      }
      groupedAccounts[type].push(account);
    });
  }

  const accountTypeOrder = ['Asset', 'Liability', 'Equity', 'Revenue', 'Expense'];

  return (
    <div className="card">
      <div className="card-header">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <Scale className="h-5 w-5 mr-2 text-primary-600" />
            <h2 className="text-xl font-semibold text-gray-900">Trial Balance</h2>
          </div>
          <div className="flex items-center space-x-3">
            {isBalanced && (
              <div className="flex items-center text-success-600">
                <CheckCircle className="h-4 w-4 mr-1" />
                <span className="text-sm font-medium">Balanced</span>
              </div>
            )}
            <PDFExportButton
              reportType="trial-balance"
              reportData={trialBalance}
              variant="secondary"
              className="text-sm"
            />
            <button onClick={handleRefresh} className="btn-secondary">
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </button>
          </div>
        </div>
        <p className="text-sm text-gray-600 mt-1">
          Summary of all account balances to verify debits equal credits
        </p>
      </div>
      
      <div className="card-content">
        {!trialBalance || !trialBalance.accounts || trialBalance.accounts.length === 0 ? (
          <div className="text-center py-8">
            <Scale className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Account Balances</h3>
            <p className="text-gray-600">
              Account balances will appear here after processing transactions
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Balance Status */}
            <div className={`alert ${isBalanced ? 'alert-success' : 'alert-error'}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  {isBalanced ? (
                    <CheckCircle className="h-5 w-5 mr-2" />
                  ) : (
                    <AlertCircle className="h-5 w-5 mr-2" />
                  )}
                  <span className="font-medium">
                    {isBalanced ? 'Trial Balance is Balanced' : 'Trial Balance is Out of Balance'}
                  </span>
                </div>
                <div className="text-sm">
                  Difference: {formatCurrency(Math.abs(trialBalance.totalDebits - trialBalance.totalCredits))}
                </div>
              </div>
            </div>

            {/* Accounts by Type */}
            {accountTypeOrder.map(accountType => {
              const accounts = groupedAccounts[accountType];
              if (!accounts || accounts.length === 0) return null;

              return (
                <div key={accountType} className="border border-gray-200 rounded-lg overflow-hidden">
                  <div className="bg-gray-50 px-4 py-2 border-b border-gray-200">
                    <h3 className="font-medium text-gray-900">{accountType} Accounts</h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="table">
                      <thead className="table-header">
                        <tr>
                          <th className="table-header-cell">Account Name</th>
                          <th className="table-header-cell text-right">Debit</th>
                          <th className="table-header-cell text-right">Credit</th>
                        </tr>
                      </thead>
                      <tbody className="table-body">
                        {accounts.map((account, index) => (
                          <tr key={index} className="table-row">
                            <td className="table-cell font-medium">{account.account}</td>
                            <td className="table-cell text-right">
                              {account.debit > 0 ? (
                                <span className="text-green-600 font-medium">
                                  {formatCurrency(account.debit)}
                                </span>
                              ) : (
                                <span className="text-gray-400">—</span>
                              )}
                            </td>
                            <td className="table-cell text-right">
                              {account.credit > 0 ? (
                                <span className="text-blue-600 font-medium">
                                  {formatCurrency(account.credit)}
                                </span>
                              ) : (
                                <span className="text-gray-400">—</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })}

            {/* Totals */}
            <div className="border-t border-gray-200 pt-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold text-gray-900">TOTALS</span>
                  <div className="flex space-x-8">
                    <div className="text-right">
                      <div className="text-sm text-gray-600">Total Debits</div>
                      <div className="text-lg font-semibold text-green-600">
                        {formatCurrency(trialBalance.totalDebits)}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-gray-600">Total Credits</div>
                      <div className="text-lg font-semibold text-blue-600">
                        {formatCurrency(trialBalance.totalCredits)}
                      </div>
                    </div>
                  </div>
                </div>
                
                {!isBalanced && (
                  <div className="mt-3 pt-3 border-t border-gray-200">
                    <div className="flex justify-between items-center text-danger-600">
                      <span className="font-medium">Difference:</span>
                      <span className="font-semibold">
                        {formatCurrency(Math.abs(trialBalance.totalDebits - trialBalance.totalCredits))}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TrialBalanceView;
