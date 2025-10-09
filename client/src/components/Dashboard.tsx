import React, { useState, useEffect } from 'react'
import { TrendingUp, DollarSign, CreditCard, PieChart, Loader } from 'lucide-react'
import { transactionAPI } from '../services/api'

interface FinancialStats {
  totalIncome: number
  totalExpenses: number
  balance: number
  savingsRate: number
  transactionCount: number
}

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<FinancialStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchFinancialStats()
  }, [])

  const fetchFinancialStats = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await transactionAPI.getFinancialStats()
      if (response.success) {
        setStats(response.data)
      } else {
        setError(response.message || 'Failed to fetch financial data')
      }
    } catch (err) {
      setError('Network error, please check server connection')
      console.error('Failed to fetch financial statistics:', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="dashboard">
        <h1>Dashboard</h1>
        <div className="loading-state">
          <Loader className="loading-icon" />
          <p>Loading financial data...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="dashboard">
        <h1>Dashboard</h1>
        <div className="error-message">
          {error}
          <button onClick={fetchFinancialStats}>Retry</button>
        </div>
      </div>
    )
  }

  if (!stats) {
    return (
      <div className="dashboard">
        <h1>Dashboard</h1>
        <div className="empty-state">
          <h3>No financial data available</h3>
          <p>Start adding transactions to view your financial overview.</p>
        </div>
      </div>
    )
  }

  const statsData = [
    { 
      title: 'Total Balance', 
      value: `¥${stats.balance.toFixed(2)}`, 
      change: stats.balance >= 0 ? 'Positive' : 'Negative', 
      icon: DollarSign, 
      color: stats.balance >= 0 ? 'green' : 'red' 
    },
    { 
      title: 'Total Income', 
      value: `¥${stats.totalIncome.toFixed(2)}`, 
      change: `${stats.transactionCount} transactions`, 
      icon: TrendingUp, 
      color: 'blue' 
    },
    { 
      title: 'Total Expenses', 
      value: `¥${stats.totalExpenses.toFixed(2)}`, 
      change: 'This month', 
      icon: CreditCard, 
      color: 'red' 
    },
    { 
      title: 'Savings Rate', 
      value: `${stats.savingsRate.toFixed(1)}%`, 
      change: stats.savingsRate >= 20 ? 'Good' : 'Needs improvement', 
      icon: PieChart, 
      color: stats.savingsRate >= 20 ? 'green' : 'orange' 
    },
  ]

  return (
    <div className="dashboard">
      <h1>Dashboard</h1>
      
      <div className="stats-grid">
        {statsData.map((stat, index) => {
          const IconComponent = stat.icon
          return (
            <div key={index} className="card stat-card">
              <div className="stat-header">
                <IconComponent className={`stat-icon ${stat.color}`} />
                <span className="stat-title">{stat.title}</span>
              </div>
              <div className="stat-value">{stat.value}</div>
              <div className={`stat-change ${stat.color}`}>
                {stat.change}
              </div>
            </div>
          )
        })}
      </div>

      <div className="dashboard-content">
        <div className="card">
          <h2>Recent Transactions</h2>
          <p>View complete transaction records. <a href="/transactions">Manage Transactions</a></p>
        </div>

        <div className="card">
          <h2>Quick Actions</h2>
          <div className="quick-actions">
            <button className="btn" onClick={() => window.location.href = '/transactions'}>
              Add Income
            </button>
            <button className="btn" onClick={() => window.location.href = '/transactions'}>
              Add Expense
            </button>
            <button className="btn btn-secondary" onClick={() => window.location.href = '/analytics'}>
              View Reports
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
