import React, { useState, useEffect } from 'react'
import { Plus, Search, Filter, Edit, Trash2, Loader } from 'lucide-react'
import { transactionAPI } from '../services/api'

interface Transaction {
  id: string
  description: string
  amount: number
  type: 'income' | 'expense'
  category: string
  date: string
  createdAt: string
  updatedAt: string
}

const Transactions: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all')
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null)

  // Form state
  const [formData, setFormData] = useState({
    description: '',
    amount: '',
    type: 'expense' as 'income' | 'expense',
    category: '',
    date: new Date().toISOString().split('T')[0]
  })

  // Fetch transaction list
  const fetchTransactions = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await transactionAPI.getAllTransactions()
      if (response.success) {
        setTransactions(response.data)
      } else {
        setError(response.message || 'Failed to fetch transaction list')
      }
    } catch (err) {
      setError('Network error, please check server connection')
      console.error('Failed to fetch transactions:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTransactions()
  }, [])

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const transactionData = {
        ...formData,
        amount: parseFloat(formData.amount)
      }

      if (editingTransaction) {
        // Update transaction
        const response = await transactionAPI.updateTransaction(editingTransaction.id, transactionData)
        if (response.success) {
          await fetchTransactions()
          setEditingTransaction(null)
          resetForm()
        } else {
          setError(response.message || 'Failed to update transaction')
        }
      } else {
        // Create new transaction
        const response = await transactionAPI.createTransaction(transactionData)
        if (response.success) {
          await fetchTransactions()
          setShowAddForm(false)
          resetForm()
        } else {
          setError(response.message || 'Failed to create transaction')
        }
      }
    } catch (err) {
      setError('Operation failed, please try again')
      console.error('Submission failed:', err)
    }
  }

  // Delete transaction
  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this transaction?')) return

    try {
      const response = await transactionAPI.deleteTransaction(id)
      if (response.success) {
        await fetchTransactions()
      } else {
        setError(response.message || 'Failed to delete transaction')
      }
    } catch (err) {
      setError('Delete failed, please try again')
      console.error('Delete failed:', err)
    }
  }

  // Start editing
  const handleEdit = (transaction: Transaction) => {
    setEditingTransaction(transaction)
    setFormData({
      description: transaction.description,
      amount: transaction.amount.toString(),
      type: transaction.type,
      category: transaction.category,
      date: transaction.date
    })
    setShowAddForm(true)
  }

  // Reset form
  const resetForm = () => {
    setFormData({
      description: '',
      amount: '',
      type: 'expense',
      category: '',
      date: new Date().toISOString().split('T')[0]
    })
    setEditingTransaction(null)
    setShowAddForm(false)
  }

  // Filter transactions
  const filteredTransactions = transactions.filter(transaction => {
    const matchesSearch = transaction.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         transaction.category.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesType = filterType === 'all' || transaction.type === filterType
    return matchesSearch && matchesType
  })

  return (
    <div className="transactions">
      <div className="page-header">
        <h1>Transaction Management</h1>
        <button 
          className="btn" 
          onClick={() => setShowAddForm(true)}
        >
          <Plus className="btn-icon" />
          Add Transaction
        </button>
      </div>

      {error && (
        <div className="error-message">
          {error}
          <button onClick={() => setError(null)}>×</button>
        </div>
      )}

      <div className="filters">
        <div className="search-box">
          <Search className="search-icon" />
          <input 
            type="text" 
            placeholder="Search transactions..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select 
          value={filterType} 
          onChange={(e) => setFilterType(e.target.value as 'all' | 'income' | 'expense')}
          className="filter-select"
        >
          <option value="all">All</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
      </div>

      {/* Add/Edit form */}
      {showAddForm && (
        <div className="card form-card">
          <h2>{editingTransaction ? 'Edit Transaction' : 'Add Transaction'}</h2>
          <form onSubmit={handleSubmit} className="transaction-form">
            <div className="form-row">
              <div className="form-group">
                <label>Description</label>
                <input
                  type="text"
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Amount</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.amount}
                  onChange={(e) => setFormData({...formData, amount: e.target.value})}
                  required
                />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Type</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({...formData, type: e.target.value as 'income' | 'expense'})}
                >
                  <option value="expense">Expense</option>
                  <option value="income">Income</option>
                </select>
              </div>
              <div className="form-group">
                <label>Category</label>
                <input
                  type="text"
                  value={formData.category}
                  onChange={(e) => setFormData({...formData, category: e.target.value})}
                  required
                />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Date</label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({...formData, date: e.target.value})}
                  required
                />
              </div>
            </div>
            <div className="form-actions">
              <button type="submit" className="btn">
                {editingTransaction ? 'Update' : 'Add'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={resetForm}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="card">
        {loading ? (
          <div className="loading-state">
            <Loader className="loading-icon" />
            <p>Loading transactions...</p>
          </div>
        ) : filteredTransactions.length === 0 ? (
          <div className="empty-state">
            <h3>No transactions found</h3>
            <p>Start adding your first transaction to track your financial status.</p>
            <button className="btn" onClick={() => setShowAddForm(true)}>
              Add Transaction
            </button>
          </div>
        ) : (
          <div className="transactions-list">
            {filteredTransactions.map(transaction => (
              <div key={transaction.id} className="transaction-item">
                <div className="transaction-info">
                  <h4>{transaction.description}</h4>
                  <p className="transaction-category">{transaction.category}</p>
                  <p className="transaction-date">{transaction.date}</p>
                </div>
                <div className="transaction-actions">
                  <div className={`transaction-amount ${transaction.type}`}>
                    {transaction.type === 'income' ? '+' : ''}¥{transaction.amount.toFixed(2)}
                  </div>
                  <div className="action-buttons">
                    <button 
                      className="btn-icon-only" 
                      onClick={() => handleEdit(transaction)}
                      title="Edit"
                    >
                      <Edit className="icon" />
                    </button>
                    <button 
                      className="btn-icon-only delete" 
                      onClick={() => handleDelete(transaction.id)}
                      title="Delete"
                    >
                      <Trash2 className="icon" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Transactions
