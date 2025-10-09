import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom'
import { DollarSign, TrendingUp, PieChart, Settings, Upload } from 'lucide-react'
import './App.css'

// Components
import Dashboard from './components/Dashboard'
import Transactions from './components/Transactions'
import Analytics from './components/Analytics'
import SettingsPage from './components/Settings'
import FileUpload from './components/FileUpload'

function App() {
  const [serverStatus, setServerStatus] = useState<string>('checking...')

  useEffect(() => {
    // Check server health
    fetch('/api/health')
      .then(res => res.json())
      .then(() => setServerStatus('connected'))
      .catch(() => setServerStatus('disconnected'))
  }, [])

  return (
    <Router>
      <div className="app">
        <header className="app-header">
          <div className="header-content">
            <div className="logo">
              <DollarSign className="logo-icon" />
              <h1>Personal Finance Tracker</h1>
            </div>
            <div className="server-status">
              <div className={`status-indicator ${serverStatus}`}></div>
              <span>Server: {serverStatus}</span>
            </div>
          </div>
        </header>

        <nav className="app-nav">
          <Link to="/" className="nav-link">
            <TrendingUp className="nav-icon" />
            Dashboard
          </Link>
          <Link to="/transactions" className="nav-link">
            <DollarSign className="nav-icon" />
            Transactions
          </Link>
          <Link to="/analytics" className="nav-link">
            <PieChart className="nav-icon" />
            Analytics
          </Link>
          <Link to="/upload" className="nav-link">
            <Upload className="nav-icon" />
            Upload Records
          </Link>
          <Link to="/settings" className="nav-link">
            <Settings className="nav-icon" />
            Settings
          </Link>
        </nav>

        <main className="app-main">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/transactions" element={<Transactions />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/upload" element={<FileUpload />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Routes>
        </main>
      </div>
    </Router>
  )
}

export default App
