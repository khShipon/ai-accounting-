/**
 * Transaction Form Component
 * Allows users to input natural language transaction descriptions
 */

import React, { useState } from 'react';
import { useNotification } from '../contexts/NotificationContext';
import { postTransaction } from '../services/apiService';
import { Send, Loader2, CheckCircle, AlertCircle } from 'lucide-react';

const TransactionForm = ({ onTransactionSuccess }) => {
  const { showSuccess, showError } = useNotification();
  const [text, setText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!text.trim()) {
      setMessage({
        type: 'error',
        content: 'Please enter a transaction description'
      });
      showError('Error', 'Please enter a transaction description');
      return;
    }

    setIsLoading(true);
    setMessage(null);

    try {
      const result = await postTransaction(text.trim());
      
      if (result.success) {
        setMessage({
          type: 'success',
          content: 'Transaction processed successfully!'
        });
        showSuccess('Success', 'Transaction processed successfully!');
        setText('');

        // Notify parent component to refresh data
        if (onTransactionSuccess) {
          onTransactionSuccess(result.transaction);
        }
      } else {
        const errorMsg = result.error || 'Failed to process transaction';
        setMessage({
          type: 'error',
          content: errorMsg
        });
        showError('Error', errorMsg);
      }
    } catch (error) {
      const errorMsg = error.message || 'An error occurred while processing the transaction';
      setMessage({
        type: 'error',
        content: errorMsg
      });
      showError('Error', errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      handleSubmit(e);
    }
  };

  const exampleTransactions = [
    "Bought office supplies for $150",
    "Received payment of $2,500 for consulting services",
    "Paid rent of $1,200 for the office",
    "Purchased computer equipment for $800",
    "Paid electricity bill of $95"
  ];

  const handleExampleClick = (example) => {
    setText(example);
    setMessage(null);
  };

  return (
    <div className="space-y-8">
      {/* Enhanced Header */}
      <div className="card p-8 text-center animate-float">
        <div className="mb-6">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-3xl flex items-center justify-center mx-auto mb-4 animate-pulse-glow">
            <Send className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-3xl font-bold gradient-text mb-2">Add New Transaction</h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            🤖 Describe your transaction in natural language and let our AI handle the accounting magic
          </p>
        </div>
      </div>

      {/* Enhanced Form */}
      <div className="card hover:shadow-2xl transition-all duration-500">
        <div className="card-content p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="transaction-text" className="block text-lg font-semibold text-gray-800 mb-4 flex items-center">
                <span className="mr-2">💬</span>
                Transaction Description
              </label>
              <div className="relative">
                <textarea
                  id="transaction-text"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="e.g., Bought office supplies for $150 from Staples, or Received payment of $2,500 for consulting services..."
                  className="textarea text-lg min-h-[120px] resize-none"
                  rows={4}
                  disabled={isLoading}
                />
                {isLoading && (
                  <div className="absolute inset-0 bg-white/50 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                    <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
                  </div>
                )}
              </div>
              <div className="flex items-center justify-between mt-3">
                <p className="text-sm text-gray-500 flex items-center">
                  <span className="mr-1">⚡</span>
                  Press Ctrl+Enter to submit quickly
                </p>
                <p className="text-sm text-gray-500">
                  {text.length}/500 characters
                </p>
              </div>
            </div>

          {message && (
            <div className={`p-4 rounded-2xl border animate-fade-in ${
              message.type === 'success'
                ? 'glass-effect border-green-300/50 bg-green-100/20 text-green-800'
                : 'glass-effect border-red-300/50 bg-red-100/20 text-red-800'
            }`}>
              <div className="flex items-center">
                <div className={`p-2 rounded-xl mr-3 ${
                  message.type === 'success' ? 'bg-green-100' : 'bg-red-100'
                }`}>
                  {message.type === 'success' ? (
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  ) : (
                    <AlertCircle className="h-5 w-5 text-red-600" />
                  )}
                </div>
                <span className="font-medium">{message.content}</span>
              </div>
            </div>
          )}

          <div className="flex justify-center">
            <button
              type="submit"
              disabled={isLoading || !text.trim()}
              className={`px-12 py-4 rounded-2xl font-bold text-lg transition-all duration-300 transform flex items-center ${
                isLoading || !text.trim()
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'btn-primary hover:scale-105 hover:shadow-2xl animate-pulse-glow'
              }`}
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-6 w-6 mr-3 animate-spin" />
                  🤖 AI Processing...
                </>
              ) : (
                <>
                  <Send className="h-6 w-6 mr-3" />
                  ✨ Process with AI
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>

    {/* Enhanced Example Transactions */}
    <div className="card hover:shadow-xl transition-all duration-500">
      <div className="card-content p-8">
        <div className="text-center mb-6">
          <h3 className="text-2xl font-bold gradient-text mb-2 flex items-center justify-center">
            <span className="mr-2">💡</span>
            Quick Examples
          </h3>
          <p className="text-gray-600">Click any example to try it out</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {exampleTransactions.map((example, index) => (
            <button
              key={index}
              onClick={() => handleExampleClick(example)}
              className="group p-4 text-left glass-effect border border-white/20 rounded-2xl hover:bg-white/50 transition-all duration-300 transform hover:scale-105 hover:shadow-lg"
              disabled={isLoading}
            >
              <div className="flex items-start">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-100 to-purple-100 rounded-xl flex items-center justify-center mr-3 group-hover:scale-110 transition-transform">
                  <span className="text-sm">💰</span>
                </div>
                <div>
                  <p className="text-gray-800 font-medium group-hover:text-blue-600 transition-colors">
                    "{example}"
                  </p>
                  <p className="text-xs text-gray-500 mt-1 group-hover:text-blue-500">
                    Click to use this example
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>
        </div>
      </div>
    </div>
  );
};

export default TransactionForm;
