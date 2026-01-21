import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Important for session cookies
  headers: {
    'Content-Type': 'application/json',
  },
})

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('[API] Error:', error.response?.status, error.response?.data || error.message)
    if (error.response?.status === 401) {
      // Handle unauthorized - redirect to login
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Types
export interface AuthStatus {
  authenticated: boolean
  user: {
    userId: string
    email: string
  } | null
}

export interface Email {
  id: string
  subject: string
  sender: {
    name: string
    email: string
  }
  date: string
  hasAttachments: boolean
  attachmentCount?: number
}

export interface EmailListResponse {
  emails: Email[]
  total: number
  page: number
  limit: number
}

export interface ExtractionResult {
  emailId: string
  sender_name: string | null
  sender_email: string | null
  subject: string | null
  extracted_amount: number | null
  currency: string | null
  attachment_name: string | null
  pdfProcessed: boolean
  error: string | null
  extractedAt: string
}

export interface ExtractionResponse {
  results: ExtractionResult[]
  total: number
  processed: number
  failed: number
}

export interface LarkOAuthResponse {
  authUrl: string
  state: string
}

// API Service
export const apiService = {
  /**
   * Check authentication status
   */
  async checkAuthStatus(): Promise<AuthStatus> {
    try {
      const response = await apiClient.get<AuthStatus>('/auth/status')
      return response.data
    } catch (error) {
      console.error('[API] Failed to check auth status:', error)
      return { authenticated: false, user: null }
    }
  },

  /**
   * Initiate Lark OAuth flow
   */
  async initiateLarkOAuth(): Promise<LarkOAuthResponse> {
    const response = await apiClient.get<LarkOAuthResponse>('/auth/lark-oauth')
    return response.data
  },

  /**
   * Logout
   */
  async logout(): Promise<void> {
    await apiClient.get('/auth/logout')
  },

  /**
   * Fetch emails list
   */
  async fetchEmails(params?: {
    filter?: string
    page?: number
    limit?: number
  }): Promise<EmailListResponse> {
    const response = await apiClient.get<EmailListResponse>('/emails', {
      params,
    })
    return response.data
  },

  /**
   * Get email details by ID
   */
  async getEmailById(emailId: string): Promise<Email> {
    const response = await apiClient.get<Email>(`/emails/${emailId}`)
    return response.data
  },

  /**
   * Extract and process selected emails
   */
  async extractEmails(data: {
    emailIds: string[]
    filterKeyword?: string
  }): Promise<ExtractionResponse> {
    const response = await apiClient.post<ExtractionResponse>(
      '/emails/extract',
      data
    )
    return response.data
  },
}
