import React, { useState, useEffect } from 'react';
import { transactionAPI } from '../services/api';
import { 
  TrendingUp, 
  TrendingDown, 
  CreditCard, 
  PieChart, 
  BarChart3, 
  Brain,
  DollarSign,
  Calendar,
  Target
} from 'lucide-react';

interface CategoryStats {
  category: string;
  income: number;
  expense: number;
  netAmount: number;
  transactionCount: number;
}

interface CardStats {
  cardName: string;
  income: number;
  expense: number;
  netAmount: number;
  transactionCount: number;
}

interface MonthlyTrend {
  month: string;
  income: number;
  expense: number;
  netAmount: number;
  transactionCount: number;
}

interface ConfidenceAnalysis {
  confidenceRanges: Array<{
    range: string;
    count: number;
    percentage: number;
  }>;
  averageConfidence: number;
  totalTransactions: number;
  highConfidenceCount: number;
  lowConfidenceCount: number;
}

const Analytics: React.FC = () => {
  const [categoryStats, setCategoryStats] = useState<CategoryStats[]>([]);
  const [cardStats, setCardStats] = useState<CardStats[]>([]);
  const [monthlyTrends, setMonthlyTrends] = useState<MonthlyTrend[]>([]);
  const [confidenceAnalysis, setConfidenceAnalysis] = useState<ConfidenceAnalysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'categories' | 'cards' | 'trends' | 'confidence'>('categories');

  useEffect(() => {
    loadAnalyticsData();
  }, []);

  const loadAnalyticsData = async () => {
    try {
      setLoading(true);
      const [categoriesRes, cardsRes, trendsRes, confidenceRes] = await Promise.all([
        transactionAPI.getCategoryStats(),
        transactionAPI.getCardStats(),
        transactionAPI.getMonthlyTrends(),
        transactionAPI.getConfidenceAnalysis()
      ]);

      setCategoryStats(categoriesRes.data || []);
      setCardStats(cardsRes.data || []);
      setMonthlyTrends(trendsRes.data || []);
      setConfidenceAnalysis(confidenceRes.data || null);
    } catch (error) {
      console.error('Failed to load analytics data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  if (loading) {
    return (
      <div className="analytics">
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading analytics data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="analytics">
      <div className="analytics-header">
        <h2>
          <BarChart3 className="icon" />
          Financial Analysis
        </h2>
        <p>Deep insights into your financial status and AI classification effectiveness</p>
      </div>

      {/* Tab navigation */}
      <div className="analytics-tabs">
        <button 
          className={`tab ${activeTab === 'categories' ? 'active' : ''}`}
          onClick={() => setActiveTab('categories')}
        >
          <PieChart className="icon" />
          Category Statistics
        </button>
        <button 
          className={`tab ${activeTab === 'cards' ? 'active' : ''}`}
          onClick={() => setActiveTab('cards')}
        >
          <CreditCard className="icon" />
          Credit Card Statistics
        </button>
        <button 
          className={`tab ${activeTab === 'trends' ? 'active' : ''}`}
          onClick={() => setActiveTab('trends')}
        >
          <TrendingUp className="icon" />
          Monthly Trends
        </button>
        <button 
          className={`tab ${activeTab === 'confidence' ? 'active' : ''}`}
          onClick={() => setActiveTab('confidence')}
        >
          <Brain className="icon" />
          AI Confidence
        </button>
      </div>

      {/* Category statistics */}
      {activeTab === 'categories' && (
        <div className="analytics-content">
          <div className="section-header">
            <h3>
              <PieChart className="icon" />
              Expense Category Statistics
            </h3>
            <p>Analyze your expense distribution by category</p>
          </div>
          
          <div className="stats-grid">
            {categoryStats.map((stat, index) => (
              <div key={stat.category} className="stat-card">
                <div className="stat-header">
                  <h4>{stat.category}</h4>
                  <span className="transaction-count">{stat.transactionCount} transactions</span>
                </div>
                <div className="stat-amounts">
                  <div className="amount-item expense">
                    <TrendingDown className="icon" />
                    <span>Expense: {formatCurrency(stat.expense)}</span>
                  </div>
                  <div className="amount-item income">
                    <TrendingUp className="icon" />
                    <span>Income: {formatCurrency(stat.income)}</span>
                  </div>
                  <div className="amount-item net">
                    <DollarSign className="icon" />
                    <span>Net: {formatCurrency(stat.netAmount)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Credit card statistics */}
      {activeTab === 'cards' && (
        <div className="analytics-content">
          <div className="section-header">
            <h3>
              <CreditCard className="icon" />
              Credit Card Usage Statistics
            </h3>
            <p>Analysis of spending patterns by credit card</p>
          </div>
          
          <div className="stats-grid">
            {cardStats.map((stat, index) => (
              <div key={stat.cardName} className="stat-card">
                <div className="stat-header">
                  <h4>{stat.cardName}</h4>
                  <span className="transaction-count">{stat.transactionCount} transactions</span>
                </div>
                <div className="stat-amounts">
                  <div className="amount-item expense">
                    <TrendingDown className="icon" />
                    <span>Expense: {formatCurrency(stat.expense)}</span>
                  </div>
                  <div className="amount-item income">
                    <TrendingUp className="icon" />
                    <span>Income: {formatCurrency(stat.income)}</span>
                  </div>
                  <div className="amount-item net">
                    <DollarSign className="icon" />
                    <span>Net: {formatCurrency(stat.netAmount)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Monthly trends */}
      {activeTab === 'trends' && (
        <div className="analytics-content">
          <div className="section-header">
            <h3>
              <Calendar className="icon" />
              Monthly Financial Trends
            </h3>
            <p>Observe trends in your financial status changes</p>
          </div>
          
          <div className="trends-container">
            {monthlyTrends.map((trend, index) => (
              <div key={trend.month} className="trend-card">
                <div className="trend-header">
                  <h4>{trend.month}</h4>
                  <span className="transaction-count">{trend.transactionCount} 笔交易</span>
                </div>
                <div className="trend-amounts">
                  <div className="amount-item income">
                    <TrendingUp className="icon" />
                    <span>收入: {formatCurrency(trend.income)}</span>
                  </div>
                  <div className="amount-item expense">
                    <TrendingDown className="icon" />
                    <span>支出: {formatCurrency(trend.expense)}</span>
                  </div>
                  <div className={`amount-item net ${trend.netAmount >= 0 ? 'positive' : 'negative'}`}>
                    <DollarSign className="icon" />
                    <span>净额: {formatCurrency(trend.netAmount)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* AI confidence analysis */}
      {activeTab === 'confidence' && confidenceAnalysis && (
        <div className="analytics-content">
          <div className="section-header">
            <h3>
              <Brain className="icon" />
              AI Classification Confidence Analysis
            </h3>
            <p>Understand the accuracy of AI transaction classification</p>
          </div>
          
          <div className="confidence-overview">
            <div className="confidence-stats">
              <div className="confidence-stat">
                <Target className="icon" />
                <div>
                  <h4>Average Confidence</h4>
                  <span className="confidence-value">{confidenceAnalysis.averageConfidence}%</span>
                </div>
              </div>
              <div className="confidence-stat">
                <TrendingUp className="icon" />
                <div>
                  <h4>High Confidence Transactions</h4>
                  <span className="confidence-value">{confidenceAnalysis.highConfidenceCount}</span>
                </div>
              </div>
              <div className="confidence-stat">
                <TrendingDown className="icon" />
                <div>
                  <h4>Low Confidence Transactions</h4>
                  <span className="confidence-value">{confidenceAnalysis.lowConfidenceCount}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="confidence-distribution">
            <h4>Confidence Distribution</h4>
            <div className="confidence-bars">
              {confidenceAnalysis.confidenceRanges.map((range, index) => (
                <div key={range.range} className="confidence-bar">
                  <div className="bar-label">
                    <span>{range.range}</span>
                    <span>{range.count} transactions ({formatPercentage(range.percentage)})</span>
                  </div>
                  <div className="bar-container">
                    <div 
                      className="bar-fill" 
                      style={{ width: `${range.percentage}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="confidence-explanation">
            <h4>About Confidence</h4>
            <div className="explanation-content">
              <p>
                <strong>Confidence</strong> indicates the AI's certainty level for transaction classification:
              </p>
              <ul>
                <li><strong>90-100%</strong>: Very certain, extremely high classification accuracy</li>
                <li><strong>80-89%</strong>: Quite certain, high classification accuracy</li>
                <li><strong>70-79%</strong>: Generally certain, moderate classification accuracy</li>
                <li><strong>60-69%</strong>: Somewhat uncertain, manual review recommended</li>
                <li><strong>50-59%</strong>: Uncertain, manual confirmation needed</li>
                <li><strong>0-49%</strong>: Very uncertain, manual review strongly recommended</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Analytics;