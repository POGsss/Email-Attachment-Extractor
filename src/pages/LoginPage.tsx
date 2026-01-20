import { useState } from 'react'
import { apiService } from '../services/api.service'
import './LoginPage.css'

interface LoginPageProps {
  onLoginSuccess: () => void
}

export function LoginPage({ onLoginSuccess }: LoginPageProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleLogin = async () => {
    setLoading(true)
    setError(null)

    try {
      const { authUrl } = await apiService.initiateLarkOAuth()
      // Redirect to Lark OAuth page
      window.location.href = authUrl
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to initiate login')
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-header">
          <h1>Email Attachment Extractor</h1>
          <p>Extract and process email attachments with ease</p>
        </div>

        <div className="login-content">
          {error && <div className="error-message">{error}</div>}

          <button
            className="login-button"
            onClick={handleLogin}
            disabled={loading}
          >
            {loading ? 'Connecting...' : 'Login with Lark'}
          </button>

          <div className="login-info">
            <p>You will be redirected to Lark to authorize this application.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
