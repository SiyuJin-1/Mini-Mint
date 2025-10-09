import React, { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Upload, FileText, Brain, CheckCircle, AlertCircle, Loader, X, Eye } from 'lucide-react'
import { transactionAPI } from '../services/api'

interface ParsedTransaction {
  description: string
  amount: number
  date: string
  rawData: any
  classification?: {
    category: string
    type: 'income' | 'expense'
    confidence: number
    reasoning: string
  }
}

interface UploadStep {
  step: 'upload' | 'parse' | 'classify' | 'import' | 'complete'
  message: string
  progress: number
}

const FileUpload: React.FC = () => {
  const navigate = useNavigate()
  const [file, setFile] = useState<File | null>(null)
  const [selectedCard, setSelectedCard] = useState<string>('')
  const [parsedTransactions, setParsedTransactions] = useState<ParsedTransaction[]>([])
  const [classifiedTransactions, setClassifiedTransactions] = useState<ParsedTransaction[]>([])
  const [uploadStep, setUploadStep] = useState<UploadStep>({
    step: 'upload',
    message: 'Please select a file to upload',
    progress: 0
  })
  const [error, setError] = useState<string | null>(null)
  const [showPreview, setShowPreview] = useState(false)
  const [isImporting, setIsImporting] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Credit card options (sorted alphabetically)
  const cardOptions = [
    { value: '', label: 'Please select a credit card' },
    { value: 'amex_hilton', label: 'AMEX Hilton Aspire' },
    { value: 'amex_platinum', label: 'AMEX Platinum' },
    { value: 'boa_credit', label: 'BOA Credit Card' },
    { value: 'boa_credit_siyu', label: 'Siyu BOA Credit Card' },
    { value: 'chase_checking', label: 'Chase checking' },
    { value: 'chase_freedom', label: 'Chase Freedom' },
    { value: 'chase_sapphire', label: 'Chase Sapphire Preferred' },
    { value: 'uar', label: 'UAR' },
    { value: 'us_bank_checking', label: 'US bank checking' },
    { value: 'venmo', label: 'Venmo' }
  ]

  // Supported file types
  const supportedFormats = ['.csv', '.xlsx', '.xls']
  const maxFileSize = 10 * 1024 * 1024 // 10MB

  // Handle file selection
  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0]
    if (!selectedFile) return

    // Validate file type
    const fileExtension = '.' + selectedFile.name.split('.').pop()?.toLowerCase()
    if (!supportedFormats.includes(fileExtension)) {
      setError('Only CSV and Excel file formats are supported')
      return
    }

    // Validate file size
    if (selectedFile.size > maxFileSize) {
      setError('File size cannot exceed 10MB')
      return
    }

    setFile(selectedFile)
    setError(null)
    setUploadStep({
      step: 'upload',
      message: `File selected: ${selectedFile.name}`,
      progress: 20
    })
  }

  // Parse file
  const handleParse = async () => {
    if (!file) return

    try {
      setUploadStep({
        step: 'parse',
        message: 'Parsing file...',
        progress: 40
      })

      const formData = new FormData()
      formData.append('file', file)
      formData.append('cardName', selectedCard)

      console.log('Starting file upload:', file.name, 'Credit card:', selectedCard)
      const response = await fetch('/api/upload/parse', {
        method: 'POST',
        body: formData
      })

      console.log('Upload response status:', response.status)
      const result = await response.json()
      console.log('Parse result:', result)

      if (result.success) {
        setParsedTransactions(result.data.transactions)
        setUploadStep({
          step: 'classify',
          message: `Parsing completed, found ${result.data.total} transaction records`,
          progress: 60
        })
      } else {
        throw new Error(result.message || 'Parsing failed')
      }
    } catch (err) {
      console.error('File parsing error:', err)
      const errorMessage = err instanceof Error ? err.message : 'File parsing failed'
      setError(errorMessage)
      setUploadStep({
        step: 'upload',
        message: `Parsing failed: ${errorMessage}`,
        progress: 0
      })
    }
  }

  // AI classification
  const handleClassify = async () => {
    if (parsedTransactions.length === 0) return

    try {
      setUploadStep({
        step: 'classify',
        message: 'AI is analyzing transaction records...',
        progress: 80
      })

      const response = await fetch('/api/upload/classify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ transactions: parsedTransactions })
      })

      const result = await response.json()

      if (result.success) {
        setClassifiedTransactions(result.data.transactions)
        setUploadStep({
          step: 'import',
          message: `AI classification completed, ready to import ${result.data.total} transactions`,
          progress: 90
        })
        setShowPreview(true)
      } else {
        throw new Error(result.message || 'AI classification failed')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'AI classification failed')
    }
  }

  // Import transactions
  const handleImport = async () => {
    if (classifiedTransactions.length === 0) return

    try {
      setIsImporting(true)
      setError(null) // Clear previous errors
      setUploadStep({
        step: 'import',
        message: 'Importing transaction records...',
        progress: 95
      })

      console.log('Starting transaction import, count:', classifiedTransactions.length)
      
      const response = await fetch('/api/upload/import', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ 
          transactions: classifiedTransactions.map(t => ({
            description: t.description,
            amount: t.amount,
            type: t.classification?.type || 'expense',
            category: t.classification?.category || 'Other',
            date: t.date,
            cardName: selectedCard
          }))
        })
      })

      console.log('Import response status:', response.status)
      const result = await response.json()
      console.log('Import result:', result)

      if (result.success) {
        const { successCount, duplicateCount, errorCount, total } = result.data
        setUploadStep({
          step: 'complete',
          message: `Import completed! Success: ${successCount}, Duplicates: ${duplicateCount}, Failed: ${errorCount}`,
          progress: 100
        })
        
        // Show deduplication details
        if (duplicateCount > 0) {
          console.log('Duplicate transaction details:', result.data.duplicates)
        }
        
        // Ensure UI state is updated correctly
        setTimeout(() => {
          console.log('Import completed, state updated')
          // Force re-render
          setShowPreview(true)
        }, 100)
      } else {
        throw new Error(result.message || 'Import failed')
      }
    } catch (err) {
      console.error('Import error:', err)
      setError(err instanceof Error ? err.message : 'Import failed')
      // Reset to import step when import fails
      setUploadStep({
        step: 'import',
        message: 'Import failed, please try again',
        progress: 90
      })
    } finally {
      setIsImporting(false)
    }
  }

  // Reset upload state
  const handleReset = () => {
    setFile(null)
    setSelectedCard('')
    setParsedTransactions([])
    setClassifiedTransactions([])
    setError(null)
    setShowPreview(false)
    setIsImporting(false)
    setUploadStep({
      step: 'upload',
      message: 'Please select a file to upload',
      progress: 0
    })
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
    console.log('Upload state has been reset')
  }

  // Get step icon
  const getStepIcon = (step: string) => {
    switch (step) {
      case 'upload': return <Upload className="step-icon" />
      case 'parse': return <FileText className="step-icon" />
      case 'classify': return <Brain className="step-icon" />
      case 'import': return <CheckCircle className="step-icon" />
      case 'complete': return <CheckCircle className="step-icon success" />
      default: return <Upload className="step-icon" />
    }
  }

  return (
    <div className="file-upload">
      <div className="upload-header">
        <h1>Credit Card Transaction Upload</h1>
        <p>Supports CSV and Excel formats with AI automatic classification</p>
      </div>

      {error && (
        <div className="error-message">
          <AlertCircle className="error-icon" />
          {error}
          <button onClick={() => setError(null)}>
            <X className="close-icon" />
          </button>
        </div>
      )}

      <div className="upload-container">
        {/* File selection area */}
        <div className="upload-area">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.xlsx,.xls"
            onChange={handleFileSelect}
            className="file-input"
            id="file-upload"
          />
          <label htmlFor="file-upload" className="upload-label">
            <Upload className="upload-icon" />
            <span>Select file or drag and drop here</span>
            <small>Supports CSV, Excel formats, max 10MB</small>
          </label>
        </div>

        {/* Credit card selection */}
        <div className="card-selection">
          <label htmlFor="card-select" className="card-label">
            <span>Select Credit Card:</span>
          </label>
          <select
            id="card-select"
            value={selectedCard}
            onChange={(e) => setSelectedCard(e.target.value)}
            className="card-select"
            disabled={uploadStep.step !== 'upload'}
          >
            {cardOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Progress display */}
        <div className="upload-progress">
          <div className="progress-bar">
            <div 
              className="progress-fill" 
              style={{ width: `${uploadStep.progress}%` }}
            />
          </div>
          <div className="progress-info">
            {getStepIcon(uploadStep.step)}
            <span>{uploadStep.message}</span>
          </div>
        </div>

        {/* Success message */}
        {uploadStep.step === 'classify' && parsedTransactions.length > 0 && (
          <div className="success-message">
            <CheckCircle className="success-icon" />
            <div>
              <h4>File parsing successful!</h4>
              <p>Found {parsedTransactions.length} transaction records, click the button below for AI intelligent classification</p>
            </div>
          </div>
        )}

        {uploadStep.step === 'import' && classifiedTransactions.length > 0 && (
          <div className="success-message">
            <CheckCircle className="success-icon" />
            <div>
              <h4>AI classification completed!</h4>
              <p>Classified {classifiedTransactions.length} transaction records, click the button below to import into the system</p>
            </div>
          </div>
        )}

        {uploadStep.step === 'complete' && (
          <div className="success-message">
            <CheckCircle className="success-icon" />
            <div>
              <h4>Import completed!</h4>
              <p>{uploadStep.message}</p>
              <p>All unique transaction records have been successfully imported into the system. You can view them in the "Transactions" page</p>
              <div style={{ marginTop: '1rem', fontSize: '0.9rem', color: '#666' }}>
                <p>💡 Tip: If the page is not responding, please click the "View Transactions" button or refresh the page</p>
              </div>
            </div>
          </div>
        )}

        {/* Action buttons */}
        <div className="upload-actions">
          {uploadStep.step === 'upload' && file && (
            <button 
              className="btn btn-primary" 
              onClick={handleParse}
              disabled={!selectedCard}
            >
              <FileText className="btn-icon" />
              Parse File
            </button>
          )}
          
          {uploadStep.step === 'classify' && parsedTransactions.length > 0 && (
            <button className="btn btn-primary" onClick={handleClassify}>
              <Brain className="btn-icon" />
              AI Smart Classification
            </button>
          )}
          
          {uploadStep.step === 'import' && classifiedTransactions.length > 0 && (
            <button 
              className="btn btn-primary" 
              onClick={handleImport}
              disabled={isImporting}
            >
              {isImporting ? (
                <>
                  <Loader className="btn-icon" />
                  Importing...
                </>
              ) : (
                <>
                  <CheckCircle className="btn-icon" />
                  Import Transactions
                </>
              )}
            </button>
          )}
          
          {uploadStep.step === 'complete' && (
            <div className="complete-actions">
              <button 
                className="btn btn-primary" 
                onClick={() => {
                  // Use React Router navigation
                  navigate('/transactions')
                }}
              >
                <Eye className="btn-icon" />
                View Transactions
              </button>
              <button className="btn btn-secondary" onClick={handleReset}>
                <Upload className="btn-icon" />
                Upload Again
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Preview area */}
      {showPreview && classifiedTransactions.length > 0 && (
        <div className="preview-container">
          <h3>Transaction Preview ({classifiedTransactions.length} items)</h3>
          <div className="preview-table">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Description</th>
                  <th>Amount</th>
                  <th>Type</th>
                  <th>Category</th>
                  <th>Credit Card</th>
                  <th>Confidence</th>
                </tr>
              </thead>
              <tbody>
                {classifiedTransactions.slice(0, 10).map((transaction, index) => (
                  <tr key={index}>
                    <td>{transaction.date}</td>
                    <td>{transaction.description}</td>
                    <td className={transaction.amount >= 0 ? 'amount-positive' : 'amount-negative'}>
                      ¥{transaction.amount.toFixed(2)}
                    </td>
                    <td>
                      <span className={`type-badge ${transaction.classification?.type}`}>
                        {transaction.classification?.type === 'income' ? 'Income' : 'Expense'}
                      </span>
                    </td>
                    <td>{transaction.classification?.category}</td>
                    <td>
                      <span className="card-badge">
                        {cardOptions.find(card => card.value === selectedCard)?.label || 'Not selected'}
                      </span>
                    </td>
                    <td>
                      <span className={`confidence-badge ${transaction.classification && transaction.classification.confidence >= 80 ? 'high' : 'medium'}`}>
                        {transaction.classification?.confidence}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {classifiedTransactions.length > 10 && (
              <p className="preview-more">
                {classifiedTransactions.length - 10} more transactions...
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default FileUpload
