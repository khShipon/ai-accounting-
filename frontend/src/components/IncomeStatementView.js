/**
 * Income Statement View Component
 * Displays revenues, expenses, and net income
 */

import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { getIncomeStatement, formatCurrency } from '../services/apiService';
import PDFExportButton from './PDFExportButton';
import { TrendingUp, Loader2, AlertCircle, RefreshCw, DollarSign } from 'lucide-react';

const IncomeStatementView = ({ refreshTrigger }) => {
  const [incomeStatement, setIncomeStatement] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchIncomeStatement = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const result = await getIncomeStatement();
      
      if (result.success) {
        setIncomeStatement(result.incomeStatement);
      } else {
        setError(result.error || 'Failed to fetch income statement');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchIncomeStatement();
  }, [refreshTrigger]);

  const handleRefresh = () => {
    fetchIncomeStatement();
  };

  if (isLoading) {
    return (
      <div className="card">
        <div className="card-content">
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin mr-2" />
            <span>Loading income statement...</span>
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

  const hasData = incomeStatement && 
    (incomeStatement.revenues?.length > 0 || incomeStatement.expenses?.length > 0);

  const netIncome = incomeStatement?.netIncome || 0;
  const isProfit = netIncome > 0;

  return (
    <div className="card">
      <div className="card-header">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <TrendingUp className="h-5 w-5 mr-2 text-primary-600" />
            <h2 className="text-xl font-semibold text-gray-900">Income Statement</h2>
          </div>
          <div className="flex items-center space-x-3">
            <PDFExportButton
              reportType="income-statement"
              reportData={incomeStatement}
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
          Revenue and expenses for the current period
        </p>
      </div>
      
      <div className="card-content">
        {!hasData ? (
          <div className="text-center py-8">
            <TrendingUp className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Financial Activity</h3>
            <p className="text-gray-600">
              Revenue and expense data will appear here after processing transactions
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Revenue Section */}
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <div className="bg-green-50 px-4 py-3 border-b border-gray-200">
                <h3 className="font-semibold text-green-800 flex items-center">
                  <DollarSign className="h-4 w-4 mr-2" />
                  REVENUE
                </h3>
              </div>
              <div className="p-4">
                {incomeStatement.revenues && incomeStatement.revenues.length > 0 ? (
                  <div className="space-y-2">
                    {incomeStatement.revenues.map((revenue, index) => (
                      <div key={index} className="flex justify-between items-center py-2">
                        <span className="text-gray-700">{revenue.account}</span>
                        <span className="font-medium text-green-600">
                          {formatCurrency(revenue.amount)}
                        </span>
                      </div>
                    ))}
                    <div className="border-t border-gray-200 pt-2 mt-3">
                      <div className="flex justify-between items-center font-semibold">
                        <span className="text-gray-900">Total Revenue</span>
                        <span className="text-green-600 text-lg">
                          {formatCurrency(incomeStatement.totalRevenue)}
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-4">No revenue recorded</p>
                )}
              </div>
            </div>

            {/* Expenses Section */}
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <div className="bg-red-50 px-4 py-3 border-b border-gray-200">
                <h3 className="font-semibold text-red-800 flex items-center">
                  <DollarSign className="h-4 w-4 mr-2" />
                  EXPENSES
                </h3>
              </div>
              <div className="p-4">
                {incomeStatement.expenses && incomeStatement.expenses.length > 0 ? (
                  <div className="space-y-2">
                    {incomeStatement.expenses.map((expense, index) => (
                      <div key={index} className="flex justify-between items-center py-2">
                        <span className="text-gray-700">{expense.account}</span>
                        <span className="font-medium text-red-600">
                          {formatCurrency(expense.amount)}
                        </span>
                      </div>
                    ))}
                    <div className="border-t border-gray-200 pt-2 mt-3">
                      <div className="flex justify-between items-center font-semibold">
                        <span className="text-gray-900">Total Expenses</span>
                        <span className="text-red-600 text-lg">
                          {formatCurrency(incomeStatement.totalExpenses)}
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-4">No expenses recorded</p>
                )}
              </div>
            </div>

            {/* Net Income Section */}
            <div className={`border-2 rounded-lg overflow-hidden ${
              isProfit ? 'border-green-300 bg-green-50' : 'border-red-300 bg-red-50'
            }`}>
              <div className="p-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-xl font-bold text-gray-900">
                    {isProfit ? 'NET INCOME' : 'NET LOSS'}
                  </h3>
                  <div className="text-right">
                    <div className={`text-2xl font-bold ${
                      isProfit ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {formatCurrency(Math.abs(netIncome))}
                    </div>
                    <div className="text-sm text-gray-600 mt-1">
                      {isProfit ? 'Profit' : 'Loss'} for the period
                    </div>
                  </div>
                </div>
                
                {/* Calculation breakdown */}
                <div className="mt-4 pt-4 border-t border-gray-300">
                  <div className="text-sm space-y-1">
                    <div className="flex justify-between">
                      <span>Total Revenue:</span>
                      <span className="font-medium">
                        {formatCurrency(incomeStatement.totalRevenue)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Total Expenses:</span>
                      <span className="font-medium">
                        ({formatCurrency(incomeStatement.totalExpenses)})
                      </span>
                    </div>
                    <div className="flex justify-between font-semibold border-t border-gray-300 pt-1">
                      <span>Net Income:</span>
                      <span className={isProfit ? 'text-green-600' : 'text-red-600'}>
                        {formatCurrency(netIncome)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="text-green-800 text-sm font-medium">Total Revenue</div>
                <div className="text-green-600 text-xl font-bold">
                  {formatCurrency(incomeStatement.totalRevenue)}
                </div>
              </div>
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="text-red-800 text-sm font-medium">Total Expenses</div>
                <div className="text-red-600 text-xl font-bold">
                  {formatCurrency(incomeStatement.totalExpenses)}
                </div>
              </div>
              <div className={`border rounded-lg p-4 ${
                isProfit ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
              }`}>
                <div className={`text-sm font-medium ${
                  isProfit ? 'text-green-800' : 'text-red-800'
                }`}>
                  {isProfit ? 'Net Income' : 'Net Loss'}
                </div>
                <div className={`text-xl font-bold ${
                  isProfit ? 'text-green-600' : 'text-red-600'
                }`}>
                  {formatCurrency(Math.abs(netIncome))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default IncomeStatementView;
