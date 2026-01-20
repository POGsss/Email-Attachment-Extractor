import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiService, Email, ExtractionResult } from '../services/api.service'
import './DashboardPage.css'

export function DashboardPage() {
  const navigate = useNavigate()
  const [emails, setEmails] = useState<Email[]>([])
  const [selectedEmails, setSelectedEmails] = useState<Set<string>>(new Set())
  const [filterKeyword, setFilterKeyword] = useState('')
  const [loading, setLoading] = useState(false)
  const [extracting, setExtracting] = useState(false)
  const [results, setResults] = useState<ExtractionResult[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadEmails()
  }, [])

  const loadEmails = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await apiService.fetchEmails({
        filter: filterKeyword || undefined,
      })
      setEmails(data.emails)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load emails')
    } finally {
      setLoading(false)
    }
  }

  const handleFilter = () => {
    loadEmails()
  }

  const handleSelectEmail = (emailId: string) => {
    const newSelected = new Set(selectedEmails)
    if (newSelected.has(emailId)) {
      newSelected.delete(emailId)
    } else {
      newSelected.add(emailId)
    }
    setSelectedEmails(newSelected)
  }

  const handleSelectAll = () => {
    if (selectedEmails.size === emails.length) {
      setSelectedEmails(new Set())
    } else {
      setSelectedEmails(new Set(emails.map((e) => e.id)))
    }
  }

  const handleExtract = async () => {
    if (selectedEmails.size === 0) {
      setError('Please select at least one email')
      return
    }

    setExtracting(true)
    setError(null)
    setResults([])

    try {
      const data = await apiService.extractEmails({
        emailIds: Array.from(selectedEmails),
        filterKeyword: filterKeyword || undefined,
      })
      setResults(data.results)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to extract emails')
    } finally {
      setExtracting(false)
    }
  }

  const handleLogout = async () => {
    try {
      await apiService.logout()
      navigate('/login')
    } catch (err) {
      console.error('Logout error:', err)
    }
  }

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <h1>Email Attachment Extractor</h1>
        <button className="logout-button" onClick={handleLogout}>
          Logout
        </button>
      </header>

      <main className="dashboard-content">
        <section className="filter-section">
          <div className="filter-controls">
            <input
              type="text"
              placeholder="Filter by subject keyword..."
              value={filterKeyword}
              onChange={(e) => setFilterKeyword(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleFilter()}
              className="filter-input"
            />
            <button onClick={handleFilter} disabled={loading} className="filter-button">
              Filter
            </button>
          </div>
        </section>

        <section className="emails-section">
          <div className="section-header">
            <h2>Emails</h2>
            <div className="email-actions">
              <button
                onClick={handleSelectAll}
                className="select-all-button"
              >
                {selectedEmails.size === emails.length ? 'Deselect All' : 'Select All'}
              </button>
              <button
                onClick={handleExtract}
                disabled={selectedEmails.size === 0 || extracting}
                className="extract-button"
              >
                {extracting ? 'Extracting...' : `Extract (${selectedEmails.size})`}
              </button>
            </div>
          </div>

          {error && <div className="error-message">{error}</div>}

          {loading ? (
            <div className="loading">Loading emails...</div>
          ) : (
            <div className="email-list">
              {emails.length === 0 ? (
                <div className="empty-state">No emails found</div>
              ) : (
                emails.map((email) => (
                  <div
                    key={email.id}
                    className={`email-item ${selectedEmails.has(email.id) ? 'selected' : ''}`}
                    onClick={() => handleSelectEmail(email.id)}
                  >
                    <input
                      type="checkbox"
                      checked={selectedEmails.has(email.id)}
                      onChange={() => handleSelectEmail(email.id)}
                      onClick={(e) => e.stopPropagation()}
                    />
                    <div className="email-info">
                      <div className="email-subject">{email.subject}</div>
                      <div className="email-sender">
                        {email.sender.name} ({email.sender.email})
                      </div>
                      {email.hasAttachments && (
                        <div className="email-attachments">
                          {email.attachmentCount || 0} attachment(s)
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </section>

        {results.length > 0 && (
          <section className="results-section">
            <div className="section-header">
              <h2>Extraction Results</h2>
              <div className="results-summary">
                Total: {results.length} | 
                Processed: {results.filter(r => r.pdfProcessed).length} | 
                Failed: {results.filter(r => !r.pdfProcessed).length}
              </div>
            </div>
            <div className="results-table">
              <table>
                <thead>
                  <tr>
                    <th>Sender</th>
                    <th>Subject</th>
                    <th>Extracted Amount</th>
                    <th>Attachment</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((result) => (
                    <tr key={result.emailId}>
                      <td>
                        <div>{result.sender_name || 'N/A'}</div>
                        <div className="email-address">{result.sender_email || 'N/A'}</div>
                      </td>
                      <td>{result.subject || 'N/A'}</td>
                      <td>
                        {result.extracted_amount !== null
                          ? `${result.currency ? result.currency + ' ' : ''}${result.extracted_amount.toFixed(2)}`
                          : 'No amount found'}
                      </td>
                      <td>{result.attachment_name || 'N/A'}</td>
                      <td>
                        <span
                          className={`status ${result.pdfProcessed ? 'success' : 'error'}`}
                        >
                          {result.pdfProcessed ? 'Success' : result.error || 'Failed'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>
    </div>
  )
}
