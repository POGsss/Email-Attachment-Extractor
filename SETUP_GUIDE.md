# Lark Email Attachment Extractor - Setup Guide

This guide will help you set up and run the working Lark login and email listing application.

## Prerequisites

- Node.js 16+ installed
- npm or yarn package manager
- A Lark (ByteDance) account with developer access
- Lark Open Platform credentials (App ID and App Secret)

## Step 1: Get Lark OAuth Credentials

1. Go to [Lark Open Platform](https://open.larksuite.com/)
2. Create or select an existing application
3. Navigate to **OAuth & Permissions** section
4. Under **Redirect URLs**, add: `http://localhost:3000/api/auth/callback`
5. Copy your **App ID** and **App Secret**

## Step 2: Configure Backend Environment

1. Open `backend/.env` file
2. Replace the placeholders with your actual credentials:

```bash
LARK_APP_ID=your_app_id_from_lark_console
LARK_APP_SECRET=your_app_secret_from_lark_console
```

Example:
```bash
# Server Configuration
PORT=3000
NODE_ENV=development

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:5173

# Lark OAuth Configuration
LARK_APP_ID=cli_a55d1234567890ab
LARK_APP_SECRET=abcdef1234567890abcdef1234567890
LARK_REDIRECT_URI=http://localhost:3000/api/auth/callback

# Session Configuration
SESSION_SECRET=my-secret-key-for-sessions
```

## Step 3: Install Dependencies

### Backend Setup
```bash
cd backend
npm install
```

### Frontend Setup
```bash
cd ..
npm install
```

## Step 4: Start the Application

### Terminal 1 - Backend Server
```bash
cd backend
npm run dev
```

You should see:
```
Server running on http://localhost:3000
Environment: development
Frontend URL: http://localhost:5173
Configuration loaded: { port: 3000, ... }
```

### Terminal 2 - Frontend Development Server
```bash
npm run dev
```

You should see:
```
  VITE v7.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
```

## Step 5: Access the Application

1. Open your browser to `http://localhost:5173`
2. Click the "Login with Lark" button
3. You will be redirected to Lark's OAuth consent screen
4. Grant the necessary permissions
5. You'll be redirected back to the dashboard with your emails listed

## Troubleshooting

### Error: "Lark OAuth not configured"
- Check that LARK_APP_ID and LARK_APP_SECRET are set in `backend/.env`
- Make sure you didn't add quotes around the values

### Error: "Invalid state parameter"
- Clear your browser cookies for localhost:3000 and localhost:5173
- Try logging in again

### Emails not loading
- The app includes mock data as fallback when Lark API is not fully configured
- If you see mock emails like "Invoice #001", this is expected for development
- To use real emails, ensure your Lark app has proper mail permissions

### CORS errors
- Verify that `FRONTEND_URL` in backend/.env matches where your frontend is running
- Make sure both servers are running (backend on 3000, frontend on 5173)

### Connection refused errors
- Ensure the backend is running on port 3000
- Ensure the frontend can reach the backend at `http://localhost:3000/api`

## Features Implemented

### ✅ Authentication
- Lark OAuth 2.0 login flow
- Secure session management
- Automatic token handling
- Session-based authentication

### ✅ Email Management
- List emails from Lark mailbox
- Filter emails by keyword
- Display sender information
- Show attachment indicators
- Support for pagination

### ✅ Mock Data
- Fallback mock email data for testing without full Lark API access
- Realistic sample emails with attachments

## File Structure

```
backend/
├── src/
│   ├── server.ts              # Express server setup
│   ├── config/config.ts       # Configuration management
│   ├── middleware/
│   │   ├── auth.middleware.ts # Auth validation
│   │   └── errorHandler.ts    # Error handling
│   ├── routes/
│   │   ├── auth.routes.ts     # OAuth and auth endpoints
│   │   └── email.routes.ts    # Email fetching endpoints
│   └── services/
│       ├── lark.service.ts    # Lark API integration
│       └── pdf.service.ts     # PDF processing

src/
├── App.tsx                    # Main app component
├── pages/
│   ├── LoginPage.tsx          # OAuth login page
│   └── DashboardPage.tsx      # Email dashboard
└── services/
    └── api.service.ts        # API client
```

## API Endpoints

### Authentication
- `GET /api/auth/lark-oauth` - Initiate OAuth flow
- `GET /api/auth/callback` - OAuth callback handler
- `GET /api/auth/status` - Check authentication status
- `GET /api/auth/logout` - Logout user

### Emails
- `GET /api/emails` - List emails with optional filtering
- `GET /api/emails/:id` - Get single email details
- `POST /api/emails/extract` - Extract from selected emails

## Session Management

The application uses Express session with the following configuration:
- Session storage: Memory (in development)
- Session timeout: 24 hours
- Secure cookies in production
- CSRF protection via state parameter in OAuth flow

## Next Steps

1. **Production Deployment**: 
   - Update environment variables for production
   - Use a production session store (e.g., Redis)
   - Configure secure cookies
   - Update CORS settings

2. **Enhanced Features**:
   - Add database integration
   - Implement email search functionality
   - Add attachment download/viewing
   - Implement PDF amount extraction
   - Add email templates

3. **Security**:
   - Add rate limiting
   - Implement CSRF tokens
   - Add input validation
   - Set up security headers

## Support

For issues or questions:
1. Check the Lark Open Platform documentation: https://open.larksuite.com/document/
2. Review backend logs for detailed error messages
3. Check browser console for frontend errors
4. Verify network requests in browser DevTools
