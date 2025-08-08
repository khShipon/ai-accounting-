import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNotification } from '../contexts/NotificationContext';
import { getChartOfAccounts, addManualJournal } from '../services/apiService';

const ManualJournal = () => {
  const { t } = useTranslation();
  const { showSuccess, showError, showWarning } = useNotification();
  const [accounts, setAccounts] = useState([]);
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [entries, setEntries] = useState([
    { account: '', debit: '', credit: '' },
    { account: '', debit: '', credit: '' }
  ]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Transaction linking system
  const [linkedTransactionId, setLinkedTransactionId] = useState('');
  const [transactionReference, setTransactionReference] = useState('');
  const [attachments, setAttachments] = useState([]);
  const [tags, setTags] = useState([]);
  const [newTag, setNewTag] = useState('');

  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    try {
      const response = await getChartOfAccounts();
      if (response.success) {
        setAccounts(response.accounts);
      }
    } catch (error) {
      console.error('Error fetching accounts:', error);
    }
  };

  const addEntry = () => {
    setEntries([...entries, { account: '', debit: '', credit: '' }]);
  };

  const removeEntry = (index) => {
    if (entries.length > 2) {
      const newEntries = entries.filter((_, i) => i !== index);
      setEntries(newEntries);
    }
  };

  // Tag management functions
  const addTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      setTags([...tags, newTag.trim()]);
      setNewTag('');
    }
  };

  const removeTag = (tagToRemove) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  // File attachment handler
  const handleFileAttachment = (event) => {
    const files = Array.from(event.target.files);
    setAttachments([...attachments, ...files]);
  };

  const removeAttachment = (index) => {
    setAttachments(attachments.filter((_, i) => i !== index));
  };

  const updateEntry = (index, field, value) => {
    const newEntries = [...entries];
    newEntries[index][field] = value;
    
    // Clear the opposite field when one is entered
    if (field === 'debit' && value) {
      newEntries[index]['credit'] = '';
    } else if (field === 'credit' && value) {
      newEntries[index]['debit'] = '';
    }
    
    setEntries(newEntries);
  };

  const calculateTotals = () => {
    const totalDebits = entries.reduce((sum, entry) => sum + (parseFloat(entry.debit) || 0), 0);
    const totalCredits = entries.reduce((sum, entry) => sum + (parseFloat(entry.credit) || 0), 0);
    return { totalDebits, totalCredits };
  };

  const validateEntries = () => {
    const { totalDebits, totalCredits } = calculateTotals();
    
    if (Math.abs(totalDebits - totalCredits) > 0.01) {
      return `Total debits (${totalDebits.toFixed(2)}) must equal total credits (${totalCredits.toFixed(2)})`;
    }
    
    for (let i = 0; i < entries.length; i++) {
      const entry = entries[i];
      if (!entry.account) {
        return `Entry ${i + 1}: Account is required`;
      }
      if (!entry.debit && !entry.credit) {
        return `Entry ${i + 1}: Either debit or credit amount is required`;
      }
      if (entry.debit && entry.credit) {
        return `Entry ${i + 1}: Cannot have both debit and credit amounts`;
      }
    }
    
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!description.trim()) {
      setError('Description is required');
      showError(t('error'), 'Description is required');
      return;
    }

    const validationError = validateEntries();
    if (validationError) {
      setError(validationError);
      showError(t('error'), validationError);
      return;
    }
    
    setLoading(true);
    setError('');
    setMessage('');
    
    try {
      const journalData = {
        description: description.trim(),
        date: date,
        entries: entries.map(entry => ({
          account: entry.account,
          debit: parseFloat(entry.debit) || 0,
          credit: parseFloat(entry.credit) || 0
        })),
        // Transaction linking data
        linkedTransactionId: linkedTransactionId || null,
        transactionReference: transactionReference.trim() || null,
        tags: tags,
        attachments: attachments.map(file => ({
          name: file.name,
          size: file.size,
          type: file.type
        }))
      };
      
      const response = await addManualJournal(journalData);
      
      if (response.success) {
        setMessage('Manual journal entry added successfully!');
        showSuccess(
          t('success'),
          'Manual journal entry added successfully!'
        );
        // Reset form
        setDescription('');
        setDate(new Date().toISOString().split('T')[0]);
        setEntries([
          { account: '', debit: '', credit: '' },
          { account: '', debit: '', credit: '' }
        ]);
        // Reset linking data
        setLinkedTransactionId('');
        setTransactionReference('');
        setTags([]);
        setAttachments([]);
        setNewTag('');
      } else {
        const errorMsg = response.error || 'Failed to add journal entry';
        setError(errorMsg);
        showError(t('error'), errorMsg);
      }
    } catch (error) {
      const errorMsg = 'Error adding journal entry: ' + error.message;
      setError(errorMsg);
      showError(t('error'), errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const { totalDebits, totalCredits } = calculateTotals();
  const isBalanced = Math.abs(totalDebits - totalCredits) < 0.01;

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="card">
        <div className="card-header">
          <h2 className="text-2xl font-bold text-gray-900">{t('manualJournalEntry')}</h2>
          <p className="text-gray-600">Create journal entries manually with proper double-entry bookkeeping</p>
        </div>
        
        <div className="card-content">
          {message && (
            <div className="alert alert-success mb-4">
              {message}
            </div>
          )}
          
          {error && (
            <div className="alert alert-error mb-4">
              {error}
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('date')}
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="input"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('description')}
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={t('description')}
                  className="input"
                  required
                />
              </div>
            </div>

            {/* Transaction Linking Section */}
            <div className="bg-blue-50 p-6 rounded-xl border border-blue-200">
              <h3 className="text-lg font-semibold text-blue-900 mb-4 flex items-center">
                🔗 Transaction Linking & References
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Linked Transaction ID
                  </label>
                  <input
                    type="text"
                    value={linkedTransactionId}
                    onChange={(e) => setLinkedTransactionId(e.target.value)}
                    placeholder="Enter transaction ID to link"
                    className="input"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Reference Number
                  </label>
                  <input
                    type="text"
                    value={transactionReference}
                    onChange={(e) => setTransactionReference(e.target.value)}
                    placeholder="Invoice #, Receipt #, etc."
                    className="input"
                  />
                </div>
              </div>

              {/* Tags Section */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tags
                </label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {tags.map((tag, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                    >
                      {tag}
                      <button
                        type="button"
                        onClick={() => removeTag(tag)}
                        className="ml-2 text-blue-600 hover:text-blue-800"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    placeholder="Add a tag..."
                    className="input flex-1"
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                  />
                  <button
                    type="button"
                    onClick={addTag}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Add
                  </button>
                </div>
              </div>

              {/* File Attachments */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Attachments
                </label>
                <input
                  type="file"
                  multiple
                  onChange={handleFileAttachment}
                  className="input"
                  accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx"
                />
                {attachments.length > 0 && (
                  <div className="mt-2 space-y-2">
                    {attachments.map((file, index) => (
                      <div key={index} className="flex items-center justify-between p-2 bg-gray-100 rounded">
                        <span className="text-sm text-gray-700">
                          📎 {file.name} ({(file.size / 1024).toFixed(1)} KB)
                        </span>
                        <button
                          type="button"
                          onClick={() => removeAttachment(index)}
                          className="text-red-600 hover:text-red-800"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Journal Entries</h3>
                <button
                  type="button"
                  onClick={addEntry}
                  className="btn btn-secondary"
                >
                  Add Entry
                </button>
              </div>
              
              <div className="overflow-x-auto">
                <table className="table">
                  <thead className="table-header">
                    <tr>
                      <th className="table-header-cell">Account</th>
                      <th className="table-header-cell">Debit</th>
                      <th className="table-header-cell">Credit</th>
                      <th className="table-header-cell">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="table-body">
                    {entries.map((entry, index) => (
                      <tr key={index} className="table-row">
                        <td className="table-cell">
                          <select
                            value={entry.account}
                            onChange={(e) => updateEntry(index, 'account', e.target.value)}
                            className="input"
                            required
                          >
                            <option value="">Select Account</option>
                            {accounts.map((account, i) => (
                              <option key={i} value={account.accountName}>
                                {account.accountName} ({account.accountType})
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="table-cell">
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            value={entry.debit}
                            onChange={(e) => updateEntry(index, 'debit', e.target.value)}
                            placeholder="0.00"
                            className="input"
                          />
                        </td>
                        <td className="table-cell">
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            value={entry.credit}
                            onChange={(e) => updateEntry(index, 'credit', e.target.value)}
                            placeholder="0.00"
                            className="input"
                          />
                        </td>
                        <td className="table-cell">
                          {entries.length > 2 && (
                            <button
                              type="button"
                              onClick={() => removeEntry(index)}
                              className="text-red-600 hover:text-red-800"
                            >
                              Remove
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t-2 border-gray-300">
                      <td className="table-cell font-semibold">Totals:</td>
                      <td className="table-cell font-semibold text-blue-600">
                        ${totalDebits.toFixed(2)}
                      </td>
                      <td className="table-cell font-semibold text-green-600">
                        ${totalCredits.toFixed(2)}
                      </td>
                      <td className="table-cell">
                        {isBalanced ? (
                          <span className="text-green-600 font-semibold">✓ Balanced</span>
                        ) : (
                          <span className="text-red-600 font-semibold">✗ Not Balanced</span>
                        )}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
            
            <div className="flex justify-end space-x-4">
              <button
                type="button"
                onClick={() => {
                  setDescription('');
                  setDate(new Date().toISOString().split('T')[0]);
                  setEntries([
                    { account: '', debit: '', credit: '' },
                    { account: '', debit: '', credit: '' }
                  ]);
                  setError('');
                  setMessage('');
                }}
                className="btn btn-secondary"
              >
                Reset
              </button>
              <button
                type="submit"
                disabled={loading || !isBalanced}
                className="btn btn-primary"
              >
                {loading ? 'Adding...' : 'Add Journal Entry'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ManualJournal;
