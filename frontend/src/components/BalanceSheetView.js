/**
 * Balance Sheet View Component
 * Displays assets, liabilities, and equity
 */

import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { getBalanceSheet, formatCurrency } from '../services/apiService';
import PDFExportButton from './PDFExportButton';
import { Building2, Loader2, AlertCircle, RefreshCw, CheckCircle } from 'lucide-react';

const BalanceSheetView = ({ refreshTrigger }) => {
  const [balanceSheet, setBalanceSheet] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchBalanceSheet = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const result = await getBalanceSheet();
      
      if (result.success) {
        setBalanceSheet(result.balanceSheet);
      } else {
        setError(result.error || 'Failed to fetch balance sheet');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBalanceSheet();
  }, [refreshTrigger]);

  const handleRefresh = () => {
    fetchBalanceSheet();
  };

  if (isLoading) {
    return (
      <div className="card">
        <div className="card-content">
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin mr-2" />
            <span>Loading balance sheet...</span>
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

  const hasData = balanceSheet && 
    (balanceSheet.assets?.length > 0 || balanceSheet.liabilities?.length > 0 || balanceSheet.equity?.length > 0);

  const isBalanced = balanceSheet && 
    Math.abs(balanceSheet.totalAssets - (balanceSheet.totalLiabilities + balanceSheet.totalEquity)) < 0.01;

  return (
    <div className="card">
      <div className="card-header">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <Building2 className="h-5 w-5 mr-2 text-primary-600" />
            <h2 className="text-xl font-semibold text-gray-900">Balance Sheet</h2>
          </div>
          <div className="flex items-center space-x-3">
            {isBalanced && hasData && (
              <div className="flex items-center text-success-600">
                <CheckCircle className="h-4 w-4 mr-1" />
                <span className="text-sm font-medium">Balanced</span>
              </div>
            )}
            <PDFExportButton
              reportType="balance-sheet"
              reportData={balanceSheet}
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
          Financial position showing assets, liabilities, and equity
        </p>
      </div>
      
      <div className="card-content">
        {!hasData ? (
          <div className="text-center py-8">
            <Building2 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Balance Sheet Data</h3>
            <p className="text-gray-600">
              Balance sheet data will appear here after processing transactions
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Balance Status */}
            {hasData && (
              <div className={`alert ${isBalanced ? 'alert-success' : 'alert-error'}`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    {isBalanced ? (
                      <CheckCircle className="h-5 w-5 mr-2" />
                    ) : (
                      <AlertCircle className="h-5 w-5 mr-2" />
                    )}
                    <span className="font-medium">
                      {isBalanced ? 'Balance Sheet is Balanced' : 'Balance Sheet is Out of Balance'}
                    </span>
                  </div>
                  <div className="text-sm">
                    Assets = Liabilities + Equity
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Assets Section */}
              <div className="space-y-4">
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  <div className="bg-blue-50 px-4 py-3 border-b border-gray-200">
                    <h3 className="font-semibold text-blue-800">ASSETS</h3>
                  </div>
                  <div className="p-4">
                    {balanceSheet.assets && balanceSheet.assets.length > 0 ? (
                      <div className="space-y-2">
                        {balanceSheet.assets.map((asset, index) => (
                          <div key={index} className="flex justify-between items-center py-2">
                            <span className="text-gray-700">{asset.account}</span>
                            <span className="font-medium text-blue-600">
                              {formatCurrency(asset.amount)}
                            </span>
                          </div>
                        ))}
                        <div className="border-t border-gray-200 pt-2 mt-3">
                          <div className="flex justify-between items-center font-semibold">
                            <span className="text-gray-900">Total Assets</span>
                            <span className="text-blue-600 text-lg">
                              {formatCurrency(balanceSheet.totalAssets)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <p className="text-gray-500 text-center py-4">No assets recorded</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Liabilities & Equity Section */}
              <div className="space-y-4">
                {/* Liabilities */}
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  <div className="bg-red-50 px-4 py-3 border-b border-gray-200">
                    <h3 className="font-semibold text-red-800">LIABILITIES</h3>
                  </div>
                  <div className="p-4">
                    {balanceSheet.liabilities && balanceSheet.liabilities.length > 0 ? (
                      <div className="space-y-2">
                        {balanceSheet.liabilities.map((liability, index) => (
                          <div key={index} className="flex justify-between items-center py-2">
                            <span className="text-gray-700">{liability.account}</span>
                            <span className="font-medium text-red-600">
                              {formatCurrency(liability.amount)}
                            </span>
                          </div>
                        ))}
                        <div className="border-t border-gray-200 pt-2 mt-3">
                          <div className="flex justify-between items-center font-semibold">
                            <span className="text-gray-900">Total Liabilities</span>
                            <span className="text-red-600 text-lg">
                              {formatCurrency(balanceSheet.totalLiabilities)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <p className="text-gray-500 text-center py-4">No liabilities recorded</p>
                    )}
                  </div>
                </div>

                {/* Equity */}
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  <div className="bg-green-50 px-4 py-3 border-b border-gray-200">
                    <h3 className="font-semibold text-green-800">EQUITY</h3>
                  </div>
                  <div className="p-4">
                    {balanceSheet.equity && balanceSheet.equity.length > 0 ? (
                      <div className="space-y-2">
                        {balanceSheet.equity.map((equity, index) => (
                          <div key={index} className="flex justify-between items-center py-2">
                            <span className="text-gray-700">{equity.account}</span>
                            <span className="font-medium text-green-600">
                              {formatCurrency(equity.amount)}
                            </span>
                          </div>
                        ))}
                        <div className="border-t border-gray-200 pt-2 mt-3">
                          <div className="flex justify-between items-center font-semibold">
                            <span className="text-gray-900">Total Equity</span>
                            <span className="text-green-600 text-lg">
                              {formatCurrency(balanceSheet.totalEquity)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <p className="text-gray-500 text-center py-4">No equity recorded</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Balance Equation */}
            <div className="bg-gray-50 rounded-lg p-6 border-2 border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 text-center">
                Balance Sheet Equation
              </h3>
              <div className="flex items-center justify-center space-x-4 text-lg">
                <div className="text-center">
                  <div className="text-blue-600 font-semibold">Assets</div>
                  <div className="text-2xl font-bold text-blue-600">
                    {formatCurrency(balanceSheet.totalAssets)}
                  </div>
                </div>
                <div className="text-2xl font-bold text-gray-600">=</div>
                <div className="text-center">
                  <div className="text-red-600 font-semibold">Liabilities</div>
                  <div className="text-2xl font-bold text-red-600">
                    {formatCurrency(balanceSheet.totalLiabilities)}
                  </div>
                </div>
                <div className="text-2xl font-bold text-gray-600">+</div>
                <div className="text-center">
                  <div className="text-green-600 font-semibold">Equity</div>
                  <div className="text-2xl font-bold text-green-600">
                    {formatCurrency(balanceSheet.totalEquity)}
                  </div>
                </div>
              </div>
              
              {!isBalanced && (
                <div className="mt-4 pt-4 border-t border-gray-300">
                  <div className="text-center text-danger-600">
                    <div className="font-medium">Difference:</div>
                    <div className="text-lg font-bold">
                      {formatCurrency(Math.abs(balanceSheet.totalAssets - (balanceSheet.totalLiabilities + balanceSheet.totalEquity)))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BalanceSheetView;
