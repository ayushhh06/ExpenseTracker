import React, { useState } from 'react';
import { API_BASE_URL } from '../services/api';

export default function ExpenseForm({ onExpenseAdded }) {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('FOOD');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!description || !amount) {
      setError('Please fill in all fields');
      return;
    }

    const transactionPayload = {
      description: description,
      amount: parseFloat(amount),
      category: category.toUpperCase(),
      date: date
    };

    setIsSubmitting(true);
    try {
      // ✅ GET TOKEN FROM LOCALSTORAGE
      const userStr = localStorage.getItem('fintrack_user');
      const user = userStr ? JSON.parse(userStr) : null;
      const token = user?.token || user?.jwt || user?.accessToken;

      if (!token) {
        throw new Error('No authentication token found. Please login again.');
      }

      const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`  // ✅ SEND TOKEN
      };

      // ✅ POST WITH AUTHENTICATION
      const response = await fetch(`${API_BASE_URL}/api/expenses`, {
        method: 'POST',
        headers: headers,
        body: JSON.stringify(transactionPayload)
      });

      if (response.ok) {
        // ✅ SUCCESS - Clear form
        setDescription('');
        setAmount('');
        setCategory('FOOD');
        setDate(new Date().toISOString().split('T')[0]);
        if (onExpenseAdded) onExpenseAdded();
      } else {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Error: ${response.status}`);
      }
    } catch (error) {
      console.error("Error adding expense:", error);
      setError(error.message || 'Failed to add expense');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col space-y-4">

      {/* Error Message */}
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 font-medium">
          ❌ {error}
        </div>
      )}

      {/* Description */}
      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
          Description
        </label>
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="e.g., Cloud Server Subscription"
          className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
          required
          disabled={isSubmitting}
        />
      </div>

      {/* Amount & Category */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
            Amount (INR)
          </label>
          <input
            type="number"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
            required
            disabled={isSubmitting}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
            Category
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
            disabled={isSubmitting}
          >
            <option value="FOOD">Food</option>
            <option value="UTILITIES">Utilities</option>
            <option value="GADGETS">Gadgets</option>
            <option value="ENTERTAINMENT">Entertainment</option>
            <option value="TRAVEL">Travel</option>
          </select>
        </div>
      </div>

      {/* Date */}
      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
          Date
        </label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
          required
          disabled={isSubmitting}
        />
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full mt-2 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-400 text-white font-medium py-2.5 px-4 rounded-xl text-sm shadow-sm transition-colors"
      >
        {isSubmitting ? 'Adding...' : 'Add Transaction'}
      </button>
    </form>
  );
}