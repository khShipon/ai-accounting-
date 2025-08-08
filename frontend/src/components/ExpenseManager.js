import React, { useEffect, useMemo, useState } from 'react';
import {
  ocrExpense,
  addExpense,
  getExpenses,
  getExpenseSummary,
  categorizeTransactionAI,
  formatCurrency,
  formatDateOnly
} from '../services/apiService';
import LoadingSpinner from './LoadingSpinner';

const initialForm = {
  vendor: '',
  date: '',
  amount: '',
  tax: '',
  category: 'Uncategorized',
  description: ''
};

const ExpenseManager = () => {
  const [imageData, setImageData] = useState('');
  const [form, setForm] = useState(initialForm);
  const [aiCategory, setAiCategory] = useState(null); // {category, confidence, explanation}
  const [scanning, setScanning] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadingList, setLoadingList] = useState(false);

  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState({ total_amount: 0, category_breakdown: {}, expense_count: 0 });

  const [filters, setFilters] = useState({
    start_date: '',
    end_date: ''
  });

  const [toast, setToast] = useState({ type: '', message: '' });

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast({ type: '', message: '' }), 3500);
  };

  const onFileChange = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = ev => {
      setImageData(String(ev.target?.result || ''));
    };
    reader.readAsDataURL(f);
  };

  const scanReceipt = async () => {
    if (!imageData) {
      showToast('error', 'Please select a receipt image first.');
      return;
    }
    try {
      setScanning(true);
      const res = await ocrExpense(imageData);
      if (res?.success && res?.data) {
        const { vendor, date, amount, tax, description } = res.data;
        setForm(prev => ({
          ...prev,
          vendor: vendor || prev.vendor,
          date: date || prev.date,
          amount: amount !== undefined ? amount : prev.amount,
          tax: tax !== undefined ? tax : prev.tax,
          description: description || prev.description
        }));

        // Try AI category suggestion
        if ((description || vendor) && (amount || amount === 0)) {
          const text = [vendor, description].filter(Boolean).join(' - ');
          try {
            const ai = await categorizeTransactionAI({ description: text, amount: Number(amount || 0) });
            if (ai?.success) {
              setAiCategory({
                category: ai.category,
                confidence: ai.confidence,
                explanation: ai.explanation
              });
            } else {
              setAiCategory(null);
            }
          } catch {
            setAiCategory(null);
          }
        } else {
          setAiCategory(null);
        }

        showToast('success', 'OCR processed successfully. Please review the extracted fields.');
      } else {
        showToast('error', res?.error || 'Failed to extract data from the receipt.');
      }
    } catch (err) {
      showToast('error', err.message || 'OCR failed.');
    } finally {
      setScanning(false);
    }
  };

  const saveExpense = async () => {
    const payload = {
      vendor: String(form.vendor || '').trim(),
      date: String(form.date || '').trim(),
      amount: Number(form.amount || 0),
      tax: Number(form.tax || 0),
      category: String(form.category || 'Uncategorized'),
      description: String(form.description || '').trim()
    };

    if (!payload.vendor || !payload.date || isNaN(payload.amount)) {
      showToast('error', 'Vendor, Date and Amount are required.');
      return;
    }

    try {
      setSaving(true);
      const res = await addExpense(payload);
      if (res?.success) {
        showToast('success', 'Expense saved.');
        setForm(initialForm);
        setAiCategory(null);
        setImageData('');
        await refreshData();
      } else {
        showToast('error', res?.error || 'Failed to save expense.');
      }
    } catch (err) {
      showToast('error', err.message || 'Failed to save expense.');
    } finally {
      setSaving(false);
    }
  };

  const refreshData = async () => {
    try {
      setLoadingList(true);
      const listParams = {};
      if (filters.start_date) listParams.start_date = filters.start_date;
      if (filters.end_date) listParams.end_date = filters.end_date;

      const [listRes, sumRes] = await Promise.all([
        getExpenses(listParams),
        getExpenseSummary(listParams)
      ]);

      if (listRes?.success) setExpenses(listRes.expenses || []);
      if (sumRes?.success) setSummary(sumRes.summary || { total_amount: 0, category_breakdown: {}, expense_count: 0 });
    } catch (err) {
      showToast('error', 'Failed to load expenses.');
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    refreshData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const categoryChips = useMemo(() => {
    const breakdown = summary.category_breakdown || {};
    return Object.entries(breakdown).map(([cat, amt]) => ({ category: cat, amount: amt }));
  }, [summary.category_breakdown]);

  const acceptAiCategory = () => {
    if (aiCategory) {
      setForm(prev => ({ ...prev, category: aiCategory.category }));
      setAiCategory(null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Expense Manager</h1>
        <p className="text-gray-600">Capture receipts with OCR and manage your expenses</p>
      </div>

      {/* Toast Messages */}
      {toast.message && (
        <div className={`mb-6 p-4 rounded-lg border ${
          toast.type === 'error' 
            ? 'bg-red-50 border-red-200 text-red-700' 
            : 'bg-green-50 border-green-200 text-green-700'
        }`}>
          <div className="flex items-center">
            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
              {toast.type === 'error' ? (
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              ) : (
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              )}
            </svg>
            {toast.message}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Expense Form */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-6">Add New Expense</h2>
            
            {/* OCR Section */}
            <div className="mb-6 p-4 bg-gray-50 rounded-lg">
              <h3 className="text-lg font-medium text-gray-800 mb-4">Receipt OCR</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Upload Receipt Image</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={onFileChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                {imageData && (
                  <div className="mt-4">
                    <img src={imageData} alt="Receipt" className="max-w-full h-48 object-contain border rounded" />
                  </div>
                )}
                <button
                  onClick={scanReceipt}
                  disabled={!imageData || scanning}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center transition-colors disabled:opacity-50"
                >
                  {scanning ? <LoadingSpinner size="sm" /> : (
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  )}
                  {scanning ? 'Processing...' : 'Scan Receipt'}
                </button>
              </div>
            </div>

            {/* AI Category Suggestion */}
            {aiCategory && (
              <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h4 className="font-medium text-blue-800 mb-2">AI Category Suggestion</h4>
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-medium text-blue-700">{aiCategory.category}</span>
                    <span className="text-sm text-blue-600 ml-2">
                      ({Math.round(aiCategory.confidence * 100)}% confidence)
                    </span>
                    {aiCategory.explanation && (
                      <p className="text-sm text-blue-600 mt-1">{aiCategory.explanation}</p>
                    )}
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={acceptAiCategory}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-sm"
                    >
                      Accept
                    </button>
                    <button
                      onClick={() => setAiCategory(null)}
                      className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-3 py-1 rounded text-sm"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Expense Form */}
            <form onSubmit={(e) => { e.preventDefault(); saveExpense(); }} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Vendor *</label>
                  <input
                    type="text"
                    value={form.vendor}
                    onChange={(e) => setForm({...form, vendor: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date *</label>
                  <input
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm({...form, date: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Amount *</label>
                  <input
                    type="number"
                    step="0.01"
                    value={form.amount}
                    onChange={(e) => setForm({...form, amount: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tax</label>
                  <input
                    type="number"
                    step="0.01"
                    value={form.tax}
                    onChange={(e) => setForm({...form, tax: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({...form, category: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Uncategorized">Uncategorized</option>
                    <option value="Office Supplies">Office Supplies</option>
                    <option value="Travel">Travel</option>
                    <option value="Meals">Meals</option>
                    <option value="Equipment">Equipment</option>
                    <option value="Software">Software</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Utilities">Utilities</option>
                    <option value="Professional Services">Professional Services</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <input
                    type="text"
                    value={form.description}
                    onChange={(e) => setForm({...form, description: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              
              <div className="flex space-x-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg flex items-center transition-colors disabled:opacity-50"
                >
                  {saving ? <LoadingSpinner size="sm" /> : (
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                  )}
                  {saving ? 'Saving...' : 'Save Expense'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setForm(initialForm);
                    setAiCategory(null);
                    setImageData('');
                  }}
                  className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-6 py-2 rounded-lg transition-colors"
                >
                  Clear
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Right Column - Summary */}
        <div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sticky top-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Expense Summary</h2>
            
            <div className="space-y-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="text-sm text-blue-600">Total Expenses</div>
                <div className="text-2xl font-bold text-blue-800">
                  {formatCurrency(summary.total_amount)}
                </div>
                <div className="text-sm text-blue-600">{summary.expense_count} expenses</div>
              </div>

              {categoryChips.length > 0 && (
                <div>
                  <h3 className="font-medium text-gray-800 mb-2">By Category</h3>
                  <div className="space-y-2">
                    {categoryChips.map(({ category, amount }) => (
                      <div key={category} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                        <span className="text-sm text-gray-700">{category}</span>
                        <span className="text-sm font-medium text-gray-900">
                          {formatCurrency(amount)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Expenses List */}
      <div className="mt-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold text-gray-800">Recent Expenses</h2>
              <div className="flex space-x-4">
                <input
                  type="date"
                  value={filters.start_date}
                  onChange={(e) => setFilters({...filters, start_date: e.target.value})}
                  className="px-3 py-2 border border-gray-300 rounded-md text-sm"
                  placeholder="Start Date"
                />
                <input
                  type="date"
                  value={filters.end_date}
                  onChange={(e) => setFilters({...filters, end_date: e.target.value})}
                  className="px-3 py-2 border border-gray-300 rounded-md text-sm"
                  placeholder="End Date"
                />
                <button
                  onClick={refreshData}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm transition-colors"
                >
                  Filter
                </button>
              </div>
            </div>
          </div>

          <div className="p-6">
            {loadingList ? (
              <div className="flex justify-center py-8">
                <LoadingSpinner />
              </div>
            ) : expenses.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vendor</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {expenses.map((expense) => (
                      <tr key={expense.id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {formatDateOnly(expense.date)}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900">
                          {expense.vendor}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500">
                          {expense.description || '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            {expense.category}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {formatCurrency(expense.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-12">
                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <h3 className="mt-2 text-lg font-medium text-gray-900">No expenses found</h3>
                <p className="mt-1 text-gray-500">Get started by adding your first expense.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExpenseManager;
