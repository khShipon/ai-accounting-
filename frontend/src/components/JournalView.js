/**
 * Journal View Component
 * Displays all journal entries in chronological order
 */

import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { getJournal, formatCurrency, formatDate } from '../services/apiService';
import PDFExportButton from './PDFExportButton';
import PDFPreview from './PDFPreview';
import { BookOpen, Loader2, AlertCircle, RefreshCw, Edit, Lock } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const JournalView = ({ refreshTrigger }) => {
  const { t } = useTranslation();
  const { isAdmin, userRole } = useAuth();
  const [entries, setEntries] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchJournalEntries = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const result = await getJournal();
      
      if (result.success) {
        setEntries(result.entries || []);
      } else {
        setError(result.error || 'Failed to fetch journal entries');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchJournalEntries();
  }, [refreshTrigger]);

  const handleRefresh = () => {
    fetchJournalEntries();
  };

  const handleEditEntry = (entry, index) => {
    if (!isAdmin) {
      alert('Only administrators can edit transactions.');
      return;
    }

    // For now, show an alert. In a full implementation, this would open an edit modal
    alert(`Edit Transaction #${index + 1}

This feature would allow admins to:
• Modify transaction description
• Adjust account mappings
• Update amounts
• Change transaction date

Currently showing: ${entry.narration}
Original input: "${entry.naturalLanguageInput}"

Note: This is a demo. Full edit functionality would be implemented here.`);
  };

  if (isLoading) {
    return (
      <div className="card">
        <div className="card-content">
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin mr-2" />
            <span>Loading journal entries...</span>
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

  return (
    <div className="space-y-8">
      {/* Enhanced Header */}
      <div className="card p-8 animate-float">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="flex items-center">
            <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-blue-600 rounded-3xl flex items-center justify-center mr-6 animate-pulse-glow">
              <BookOpen className="h-8 w-8 text-white" />
            </div>
            <div>
              <h2 className="text-3xl font-bold gradient-text mb-2">Journal Entries</h2>
              <p className="text-lg text-gray-600 mb-2">
                Complete record of all transactions in chronological order
              </p>
              {userRole && (
                <div className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium ${
                  isAdmin
                    ? 'bg-green-100 text-green-800'
                    : 'bg-blue-100 text-blue-800'
                }`}>
                  {isAdmin ? (
                    <>
                      <Edit className="w-4 h-4 mr-2" />
                      Admin: Full Access
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4 mr-2" />
                      Manager: View Only
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <PDFExportButton
              reportType="journal"
              reportData={{ entries }}
              variant="secondary"
              className="text-sm px-6 py-3 rounded-2xl"
            />
            <PDFExportButton
              reportType="comprehensive-journal"
              reportData={{ entries }}
              variant="primary"
              className="text-sm px-6 py-3 rounded-2xl bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-medium"
              title="📊 Comprehensive PDF"
            />
            <button onClick={handleRefresh} className="btn-secondary group px-6 py-3 rounded-2xl">
              <RefreshCw className="h-5 w-5 mr-2 group-hover:rotate-180 transition-transform duration-500" />
              Refresh Data
            </button>
          </div>
        </div>
      </div>

      {/* Enhanced Journal Table */}
      <div className="card hover:shadow-2xl transition-all duration-500">
      
        <div className="card-content p-8">
          {entries.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-3xl flex items-center justify-center mx-auto mb-6">
                <BookOpen className="h-12 w-12 text-gray-400" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">No Journal Entries Yet</h3>
              <p className="text-lg text-gray-600 mb-6 max-w-md mx-auto">
                Your transaction history will appear here once you start adding entries
              </p>
              <div className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-100 to-purple-100 rounded-2xl text-blue-800 font-medium">
                <span className="mr-2">💡</span>
                Start by adding your first transaction
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900">
                  {entries.length} Transaction{entries.length !== 1 ? 's' : ''} Found
                </h3>
                <div className="text-sm text-gray-500">
                  Showing all journal entries
                </div>
              </div>

              {entries.map((entry, index) => (
                <div key={index} className="glass-effect border border-white/20 rounded-2xl p-6 hover:shadow-xl hover:scale-[1.02] transition-all duration-300 group">
                  <div className="flex flex-col lg:flex-row lg:justify-between lg:items-start gap-4 mb-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                        {entry.narration}
                      </h3>
                      <div className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                        <span className="mr-1">💬</span>
                        "{entry.naturalLanguageInput}"
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className="text-sm font-medium text-gray-900">
                          {formatDate(entry.date || entry.timestamp)}
                        </div>
                        <div className="text-xs text-gray-500">
                          Entry #{index + 1}
                        </div>
                      </div>

                      {isAdmin ? (
                        <button
                          onClick={() => handleEditEntry(entry, index)}
                          className="px-4 py-2 bg-blue-100 text-blue-700 rounded-xl hover:bg-blue-200 transition-all duration-300 flex items-center font-medium group"
                          title="Edit Transaction (Admin Only)"
                        >
                          <Edit className="w-4 h-4 mr-2 group-hover:rotate-12 transition-transform" />
                          Edit
                        </button>
                      ) : (
                        <div className="px-4 py-2 bg-gray-100 text-gray-500 rounded-xl flex items-center font-medium" title="Only admin can edit transactions">
                          <Lock className="w-4 h-4 mr-2" />
                          View Only
                        </div>
                      )}
                    </div>
                  </div>
                
                <div className="overflow-x-auto">
                  <table className="table">
                    <thead className="table-header">
                      <tr>
                        <th className="table-header-cell">Account</th>
                        <th className="table-header-cell text-right">Debit</th>
                        <th className="table-header-cell text-right">Credit</th>
                      </tr>
                    </thead>
                    <tbody className="table-body">
                      {entry.entries && entry.entries.map((entryLine, entryIndex) => (
                        <tr key={entryIndex} className="table-row">
                          <td className="table-cell font-medium">{entryLine.account}</td>
                          <td className="table-cell text-right">
                            {entryLine.debit > 0 ? (
                              <span className="text-green-600 font-medium">
                                {formatCurrency(entryLine.debit)}
                              </span>
                            ) : (
                              <span className="text-gray-400">—</span>
                            )}
                          </td>
                          <td className="table-cell text-right">
                            {entryLine.credit > 0 ? (
                              <span className="text-blue-600 font-medium">
                                {formatCurrency(entryLine.credit)}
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
                
                {/* Entry totals */}
                {entry.entries && entry.entries.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-gray-100">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium">Totals:</span>
                      <div className="flex space-x-8">
                        <span className="text-green-600 font-medium">
                          Debit: {formatCurrency(
                            entry.entries.reduce((sum, e) => sum + (e.debit || 0), 0)
                          )}
                        </span>
                        <span className="text-blue-600 font-medium">
                          Credit: {formatCurrency(
                            entry.entries.reduce((sum, e) => sum + (e.credit || 0), 0)
                          )}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
        </div>
      </div>

      {/* PDF Preview Section */}
      {entries.length > 0 && (
        <div className="mt-8">
          <PDFPreview
            reportType="comprehensive-journal"
            reportData={{ entries }}
          />
        </div>
      )}
    </div>
  );
};

export default JournalView;
