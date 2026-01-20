# Email Automation MVP - Architecture Design

## 1. Architecture Diagram (Text-Based)

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND (React)                         │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Components:                                              │   │
│  │  - LoginPage (Lark OAuth)                                │   │
│  │  - EmailList (with filter by subject keyword)            │   │
│  │  - EmailTable (display extracted results)                │   │
│  │  - FilterBar (subject keyword input)                     │   │
│  │  - ExtractButton (trigger extraction)                     │   │
│  └──────────────────────────────────────────────────────────┘   │
└──────────────────────────────┬──────────────────────────────────┘
                               │ HTTPS/REST API
                               │
┌──────────────────────────────▼──────────────────────────────────┐
│                    BACKEND (Node.js + Express)                   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  API Routes:                                              │   │
│  │  - POST /api/auth/lark-oauth (initiate OAuth)            │   │
│  │  - GET  /api/auth/callback (OAuth callback)             │   │
│  │  - GET  /api/emails (fetch emails)                       │   │
│  │  - POST /api/emails/extract (extract & process)          │   │
│  └──────────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Services:                                                │   │
│  │  - LarkService (OAuth, email fetching)                   │   │
│  │  - EmailService (email filtering, processing)             │   │
│  │  - PDFService (PDF text extraction)                      │   │
│  │  - AmountParserService (extract numeric amounts)         │   │
│  └──────────────────────────────────────────────────────────┘   │
└──────────────────────────────┬──────────────────────────────────┘
                               │
                ┌──────────────┼──────────────┐
                │              │              │
┌───────────────▼───┐  ┌───────▼───────┐  ┌─▼──────────────────┐
│  Lark Open        │  │  PDF Parser   │  │  Session Store     │
│  Platform API     │  │  (pdf-parse/  │  │  (in-memory/      │
│  - OAuth 2.0      │  │  pdfjs-dist)  │  │  Redis optional)  │
│  - Mail API       │  │               │  │                   │
│  - Attachment API │  └───────────────┘  └───────────────────┘
└───────────────────┘
```

## 2. Tech Stack Choices

### Frontend
- **React 19** (already in project)
  - Modern React with hooks for state management
  - Component-based architecture
  
- **React Router** (to be added)
  - Client-side routing for navigation between pages
  
- **Axios** (to be added)
  - HTTP client for API communication
  
- **React Query / TanStack Query** (optional, recommended)
  - Server state management and caching
  - Automatic refetching and error handling

- **UI Library** (choose one):
  - **Material-UI (MUI)** - Comprehensive component library
  - **Ant Design** - Enterprise-grade UI components
  - **Tailwind CSS** - Utility-first CSS framework
  - **Chakra UI** - Simple and modular component library

### Backend
- **Node.js** (v18+)
  - JavaScript runtime for server-side logic
  
- **Express.js** (to be added)
  - Web framework for REST API endpoints
  - Middleware for authentication, CORS, body parsing
  
- **Lark SDK** (to be added)
  - Official Lark Open Platform SDK for Node.js
  - Handles OAuth flow and API calls
  
- **PDF Processing Libraries**:
  - **pdf-parse** (primary choice)
    - Simple, lightweight PDF text extraction
    - Good for structured PDFs
  - **pdfjs-dist** (alternative/fallback)
    - Mozilla's PDF.js for more complex PDFs
    - Better handling of scanned PDFs (with OCR integration)
  
- **Amount Extraction**:
  - **Regular Expressions** (built-in)
    - Pattern matching for currency formats
    - Customizable for different formats (USD, CNY, etc.)
  - **Natural Language Processing** (optional)
    - **compromise** or **natural** libraries for advanced parsing

### Authentication & Security
- **OAuth 2.0** (via Lark Open Platform)
  - Secure authentication flow
  - Token management and refresh
  
- **express-session** (to be added)
  - Session management for user state
  - Cookie-based sessions
  
- **dotenv** (to be added)
  - Environment variable management
  - Secure storage of API keys and secrets

### Data Storage (MVP - Optional)
- **In-Memory Storage** (for MVP)
  - Store OAuth tokens in session
  - Cache email data temporarily
  
- **Database** (for production - not in MVP)
  - PostgreSQL/MongoDB for persistent storage
  - Redis for session storage and caching

### Development Tools
- **Vite** (already in project)
  - Fast build tool and dev server
  
- **ESLint** (already configured)
  - Code quality and consistency
  
- **Nodemon** (to be added for backend)
  - Auto-restart server during development

## 3. API Flow Summary

### 3.1 Authentication Flow (Lark OAuth)

```
1. User clicks "Login with Lark" button
   → Frontend: Redirects to /api/auth/lark-oauth
   
2. Backend initiates OAuth flow
   → Backend: Generates OAuth URL with:
      - Client ID (from Lark app)
      - Redirect URI (callback URL)
      - State (CSRF token)
   → Backend: Redirects user to Lark authorization page
   
3. User authorizes app on Lark
   → Lark: Redirects to callback URL with authorization code
   
4. Backend exchanges code for tokens
   → Backend: POST to Lark token endpoint
      - Authorization code
      - Client ID & Secret
   → Lark: Returns access_token and refresh_token
   
5. Backend stores tokens in session
   → Backend: Save tokens to session storage
   → Backend: Redirect to frontend dashboard
   
6. Frontend receives authentication status
   → Frontend: Display authenticated state
```

### 3.2 Email Fetching Flow

```
1. User navigates to email list page
   → Frontend: GET /api/emails?filter=keyword (optional)
   
2. Backend validates session and retrieves tokens
   → Backend: Check session for valid access_token
   → Backend: If expired, refresh using refresh_token
   
3. Backend fetches emails from Lark API
   → Backend: GET Lark Mail API endpoint
      - Authorization: Bearer {access_token}
      - Query params: limit, offset, filter (if applicable)
   → Lark: Returns email list with metadata
   
4. Backend filters emails by subject keyword (if provided)
   → Backend: Filter emails where subject contains keyword
   
5. Backend returns filtered email list
   → Backend: Response JSON
      {
        emails: [
          {
            id: "email_id",
            subject: "Invoice #12345",
            sender: { name: "John Doe", email: "john@example.com" },
            date: "2024-01-15T10:30:00Z",
            hasAttachments: true,
            attachmentCount: 1
          },
          ...
        ],
        total: 50,
        page: 1
      }
   
6. Frontend displays email list
   → Frontend: Render email list with checkboxes for selection
```

### 3.3 Email Extraction & Processing Flow

```
1. User selects emails and clicks "Extract" button
   → Frontend: POST /api/emails/extract
      {
        emailIds: ["id1", "id2", "id3"],
        filterKeyword: "invoice" (optional)
      }
   
2. Backend validates request and retrieves tokens
   → Backend: Verify session and access_token
   
3. Backend fetches selected emails with attachments
   → Backend: For each emailId:
      a. GET Lark Mail API: /mail/v1/messages/{emailId}
      b. GET Lark Attachment API: /mail/v1/attachments/{attachmentId}
      c. Download PDF attachment to temporary storage
   
4. Backend processes PDF attachments
   → Backend: For each PDF:
      a. Extract text using pdf-parse library
      b. Parse text to find numeric "amount" values
         - Look for currency patterns: $123.45, ¥1000, etc.
         - Look for keywords: "Total", "Amount", "Sum", etc.
         - Extract largest numeric value (likely the total)
      c. Store extracted data
   
5. Backend aggregates results
   → Backend: Build response array
      [
        {
          emailId: "id1",
          sender: { name: "John Doe", email: "john@example.com" },
          subject: "Invoice #12345",
          amount: 1234.56,
          extractedAt: "2024-01-15T10:35:00Z",
          pdfProcessed: true
        },
        {
          emailId: "id2",
          sender: { name: "Jane Smith", email: "jane@example.com" },
          subject: "Payment Receipt",
          amount: null,  // No amount found or no PDF
          extractedAt: "2024-01-15T10:35:01Z",
          pdfProcessed: false
        },
        ...
      ]
   
6. Backend returns structured results
   → Backend: Response JSON with all extracted data
   
7. Frontend displays results in table
   → Frontend: Render table with columns:
      - Sender Name/Email
      - Subject
      - Extracted Amount
      - Status (Success/Error)
   → Frontend: Allow export to CSV/Excel (optional)
```

### 3.4 Error Handling Flow

```
1. Token Expiration
   → Backend: Detect expired access_token
   → Backend: Automatically refresh using refresh_token
   → Backend: Retry failed request with new token
   → If refresh fails: Return 401, redirect to login

2. PDF Processing Errors
   → Backend: Catch PDF parsing errors
   → Backend: Log error, mark email as failed
   → Backend: Continue processing other emails
   → Backend: Return partial results with error flags

3. Network Errors
   → Backend: Retry logic for Lark API calls
   → Backend: Return appropriate error messages
   → Frontend: Display user-friendly error messages
```

## 4. API Endpoints Summary

### Authentication Endpoints
- `GET  /api/auth/lark-oauth` - Initiate OAuth flow
- `GET  /api/auth/callback` - OAuth callback handler
- `GET  /api/auth/logout` - Logout and clear session
- `GET  /api/auth/status` - Check authentication status

### Email Endpoints
- `GET  /api/emails` - Fetch emails list
  - Query params: `filter` (subject keyword), `page`, `limit`
- `POST /api/emails/extract` - Extract and process selected emails
  - Body: `{ emailIds: string[], filterKeyword?: string }`
- `GET  /api/emails/:id` - Get single email details

### Health Check
- `GET  /api/health` - Server health check

## 5. Data Models

### Email Model
```javascript
{
  id: string,
  subject: string,
  sender: {
    name: string,
    email: string
  },
  date: ISO8601 string,
  body: string,
  hasAttachments: boolean,
  attachments: [
    {
      id: string,
      name: string,
      size: number,
      contentType: string,
      isPDF: boolean
    }
  ]
}
```

### Extraction Result Model
```javascript
{
  emailId: string,
  sender: {
    name: string,
    email: string
  },
  subject: string,
  amount: number | null,
  currency: string | null,
  extractedAt: ISO8601 string,
  pdfProcessed: boolean,
  error: string | null
}
```

## 6. Security Considerations

1. **OAuth Token Storage**
   - Store tokens in HTTP-only cookies (not localStorage)
   - Implement token refresh mechanism
   - Never expose tokens to frontend

2. **Session Management**
   - Use secure session cookies
   - Implement session expiration
   - CSRF protection for state parameter

3. **API Security**
   - Validate all user inputs
   - Rate limiting on API endpoints
   - CORS configuration for frontend domain only

4. **PDF Processing**
   - Validate file types before processing
   - Limit PDF file size
   - Sanitize extracted text before parsing

## 7. Deployment Considerations

### Environment Variables Required
```
LARK_APP_ID=your_app_id
LARK_APP_SECRET=your_app_secret
LARK_REDIRECT_URI=http://localhost:3000/api/auth/callback
SESSION_SECRET=random_secret_string
NODE_ENV=development|production
FRONTEND_URL=http://localhost:5173
BACKEND_PORT=3000
```

### Production Checklist
- [ ] HTTPS enabled
- [ ] Environment variables configured
- [ ] Session store (Redis) for scalability
- [ ] Error logging and monitoring
- [ ] Rate limiting configured
- [ ] CORS properly configured
- [ ] Database for persistent storage (if needed)
