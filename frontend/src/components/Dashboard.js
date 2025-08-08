/**
 * Dashboard Component
 * Main dashboard with summary cards and charts
 */

import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { getDashboardData, formatCurrency } from '../services/apiService';
import { fixUserRoleToAdmin } from '../utils/fixUserRole';
import SearchBar from './SearchBar';
import StatsWidget from './StatsWidget';
import InstitutionNameEditor from './InstitutionNameEditor';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  Activity,
  Building2,
  Loader2,
  AlertCircle,
  RefreshCw
} from 'lucide-react';

const Dashboard = ({ refreshTrigger }) => {
  const { t } = useTranslation();
  const { currentUser, userProfile, userRole } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const result = await getDashboardData();
      
      if (result.success) {
        setDashboardData(result);
      } else {
        setError(result.error || 'Failed to fetch dashboard data');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [refreshTrigger]);

  const handleRefresh = () => {
    fetchDashboardData();
  };

  const handleFixRole = async () => {
    try {
      if (currentUser) {
        const fixed = await fixUserRoleToAdmin(currentUser.uid);
        if (fixed) {
          alert('Role fixed! Please refresh the page.');
          window.location.reload();
        } else {
          alert('No role fix needed or failed to fix.');
        }
      }
    } catch (error) {
      console.error('Error fixing role:', error);
      alert('Error fixing role: ' + error.message);
    }
  };

  const handleSearch = (query) => {
    console.log('Searching for:', query);
    // TODO: Implement search functionality
    // This could filter transactions, accounts, or navigate to specific reports
  };

  if (isLoading) {
    return (
      <div className="card">
        <div className="card-content">
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin mr-2" />
            <span>Loading dashboard...</span>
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

  const summary = dashboardData?.summary || {};
  const incomeData = dashboardData?.incomeData || {};
  const recentTransactions = dashboardData?.recentTransactions || [];

  // Prepare chart data
  const incomeChartData = [
    {
      name: 'Revenue',
      amount: incomeData.revenue || 0,
      color: '#22c55e'
    },
    {
      name: 'Expenses',
      amount: incomeData.expenses || 0,
      color: '#ef4444'
    }
  ];

  const pieChartData = [
    {
      name: 'Revenue',
      value: incomeData.revenue || 0,
      color: '#22c55e'
    },
    {
      name: 'Expenses',
      value: incomeData.expenses || 0,
      color: '#ef4444'
    }
  ];

  const COLORS = ['#22c55e', '#ef4444'];

  return (
    <div className="space-y-8 p-4 lg:p-6">
      {/* Enhanced Header */}
      <div className="card p-6 lg:p-8 animate-float">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-2">
            <h1 className="text-3xl lg:text-4xl font-bold text-black">
              {userProfile?.institutionName ?
                `${userProfile.institutionName}` :
                'AI Accounting Guru'
              }
            </h1>
            <p className="text-lg text-black font-semibold">
              {userProfile?.institutionName ?
                `Financial Dashboard & Analytics` :
                'Smart Financial Management System'
              }
            </p>
            {userRole && (
              <div className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gradient-to-r from-blue-100 to-purple-100 text-blue-800">
                <span className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></span>
                {userRole === 'admin' ? 'Administrator' : 'Manager'}
              </div>
            )}
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            {userRole === 'manager' && (
              <button onClick={handleFixRole} className="btn-primary text-sm animate-pulse-glow">
                <span className="mr-2">🔧</span>
                Fix Role
              </button>
            )}
            <button onClick={handleRefresh} className="btn-secondary group">
              <RefreshCw className="h-4 w-4 mr-2 group-hover:rotate-180 transition-transform duration-500" />
              Refresh Data
            </button>
          </div>
        </div>
      </div>

      {/* Institution Name Quick Editor */}
      <InstitutionNameEditor />

      {/* Enhanced Search Bar */}
      <div className="card p-6 animate-float" style={{animationDelay: '0.2s'}}>
        <div className="text-center mb-4">
          <h3 className="text-xl font-bold text-black mb-2">🔍 Smart Search</h3>
          <p className="text-black font-medium">Search transactions, accounts, amounts, or dates</p>
        </div>
        <SearchBar
          onSearch={handleSearch}
          placeholder="Search transactions, accounts, or amounts..."
        />
      </div>

      {/* Enhanced Stats Widgets */}
      <StatsWidget stats={{
        totalTransactions: summary.totalTransactions,
        monthlyRevenue: summary.totalRevenue,
        monthlyExpenses: summary.totalExpenses,
        activeAccounts: 15,
        teamMembers: 3
      }} />

      {/* Enhanced Charts Section */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* Enhanced Bar Chart */}
        <div className="card hover:shadow-2xl transition-all duration-500">
          <div className="card-header bg-gradient-to-r from-blue-50 to-purple-50 rounded-t-2xl">
            <h3 className="text-xl font-bold text-black flex items-center">
              <Activity className="h-5 w-5 mr-2" />
              Revenue vs Expenses
            </h3>
          </div>
          <div className="card-content">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={incomeChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis tickFormatter={(value) => `$${value.toLocaleString()}`} />
                  <Tooltip formatter={(value) => formatCurrency(value)} />
                  <Bar dataKey="amount" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Pie Chart */}
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-bold text-black">Income Distribution</h3>
          </div>
          <div className="card-content">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieChartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {pieChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatCurrency(value)} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-bold text-black">Recent Transactions</h3>
        </div>
        <div className="card-content">
          {recentTransactions.length === 0 ? (
            <div className="text-center py-8">
              <Activity className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-black mb-2">No Recent Transactions</h3>
              <p className="text-black font-medium">
                Recent transactions will appear here after you add them
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table">
                <thead className="table-header">
                  <tr>
                    <th className="table-header-cell">Description</th>
                    <th className="table-header-cell">Date</th>
                    <th className="table-header-cell text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="table-body">
                  {recentTransactions.slice(0, 5).map((transaction, index) => {
                    const totalAmount = transaction.entries?.reduce((sum, entry) => 
                      sum + Math.max(entry.debit || 0, entry.credit || 0), 0) || 0;
                    
                    return (
                      <tr key={index} className="table-row">
                        <td className="table-cell">
                          <div>
                            <div className="font-bold text-black">{transaction.narration}</div>
                            <div className="text-sm text-black font-medium">
                              "{transaction.naturalLanguageInput}"
                            </div>
                          </div>
                        </td>
                        <td className="table-cell text-sm text-black font-medium">
                          {new Date(transaction.date || transaction.timestamp).toLocaleDateString()}
                        </td>
                        <td className="table-cell text-right font-bold text-black">
                          {formatCurrency(totalAmount)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
