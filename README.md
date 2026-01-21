# Lark Email Attachment Extractor

A full-stack application for extracting and processing email attachments from Lark (ByteDance) using OAuth 2.0 authentication.

## 🎯 Features

- **Secure Lark OAuth 2.0 Login**: Professional OAuth flow with proper state management
- **Email List Management**: View and filter emails from your Lark mailbox
- **Attachment Detection**: Automatically identify emails with attachments
- **Responsive UI**: Clean, modern React interface
- **Session Management**: Secure session-based authentication with 24-hour timeout
- **Error Handling**: Comprehensive error handling with user-friendly messages
- **Development Mode**: Mock data fallback for testing without full Lark API access
- **TypeScript**: Full type safety throughout the application

## 📋 Prerequisites

- Node.js 16 or higher
- npm or yarn
- A Lark (ByteDance) developer account
- Lark OAuth credentials (App ID and App Secret)

## 🚀 Quick Start

### 1. Get Lark OAuth Credentials

1. Visit [Lark Open Platform](https://open.larksuite.com/)
2. Create or select an application
3. Navigate to OAuth & Permissions
4. Add redirect URL: `http://localhost:3000/api/auth/callback`
5. Copy your App ID and App Secret

### 2. Setup & Run

```bash
# Backend setup
cd backend
npm install
# Update .env with your Lark credentials
# LARK_APP_ID=your_app_id
# LARK_APP_SECRET=your_app_secret
npm run dev

# In another terminal - Frontend setup
npm install
npm run dev
```

### 3. Access the Application

Open [http://localhost:5173](http://localhost:5173) in your browser and click "Login with Lark"

## 📁 Project Structure

```
EmailAttachmentExtraction/
├── backend/                          # Express backend server
│   ├── src/
│   │   ├── server.ts                # Main server file
│   │   ├── config/config.ts         # Configuration
│   │   ├── middleware/
│   │   │   ├── auth.middleware.ts   # Auth validation
│   │   │   └── errorHandler.ts      # Global error handler
│   │   ├── routes/
│   │   │   ├── auth.routes.ts       # OAuth endpoints
│   │   │   ├── email.routes.ts      # Email endpoints
│   │   │   └── health.routes.ts     # Health check
│   │   └── services/
│   │       ├── lark.service.ts      # Lark API integration
│   │       └── pdf.service.ts       # PDF processing
│   ├── .env                         # Environment variables
│   └── package.json
├── src/                             # React frontend
│   ├── App.tsx                      # Main component
│   ├── pages/
│   │   ├── LoginPage.tsx            # OAuth login page
│   │   └── DashboardPage.tsx        # Email dashboard
│   ├── services/
│   │   └── api.service.ts          # API client
│   └── main.tsx
├── SETUP_GUIDE.md                  # Detailed setup instructions
├── TROUBLESHOOTING.md              # Common issues & solutions
└── README.md                        # This file
```

## 🔐 Authentication Flow

1. User clicks "Login with Lark"
2. Frontend requests OAuth URL from backend
3. User is redirected to Lark's OAuth consent screen
4. After approval, redirected to backend callback
5. Backend exchanges authorization code for access token
6. Session is established and user redirected to dashboard
7. Frontend uses session for authenticated API calls

## 📡 API Endpoints

### Authentication
- `GET /api/auth/lark-oauth` - Get OAuth authorization URL
- `GET /api/auth/callback` - OAuth callback handler
- `GET /api/auth/status` - Check authentication status
- `GET /api/auth/logout` - Logout user

### Emails
- `GET /api/emails` - List emails (with optional filtering)
- `GET /api/emails/:id` - Get email details
- `POST /api/emails/extract` - Extract from selected emails

### Health
- `GET /api/health` - Server health check

## 🛠️ Configuration

### Backend Environment Variables

```bash
# Server
PORT=3000
NODE_ENV=development

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:5173

# Lark OAuth
LARK_APP_ID=your_app_id_here
LARK_APP_SECRET=your_app_secret_here
LARK_REDIRECT_URI=http://localhost:3000/api/auth/callback

# Session
SESSION_SECRET=your-secret-key-here
```

### Frontend Environment Variables

```bash
# In frontend, backend URL is set to localhost:3000/api by default
# To use different backend, create .env file:
VITE_API_URL=http://localhost:3000/api
```

## 🧪 Testing

### Local Testing
- The app includes mock email data as fallback
- You'll see sample emails like "Invoice #001" if Lark API isn't fully connected
- Perfect for testing the UI without needing full API access

### Testing with Real Lark Data
1. Ensure your Lark app has proper permissions
2. Complete OAuth flow with real Lark credentials
3. Dashboard will fetch real emails from your mailbox

## 📚 Documentation

- **[SETUP_GUIDE.md](SETUP_GUIDE.md)** - Detailed setup instructions
- **[TROUBLESHOOTING.md](TROUBLESHOOTING.md)** - Common issues and solutions
- **[ARCHITECTURE.md](ARCHITECTURE.md)** - System architecture overview

## 🔍 Troubleshooting

### Common Issues

**Error 500 on login button click**
- Verify LARK_APP_ID and LARK_APP_SECRET in backend/.env
- Ensure backend is running on port 3000

**"Invalid state parameter" error**
- Clear browser cookies and try again
- Ensure SESSION_SECRET is set in .env

**CORS errors**
- Verify FRONTEND_URL in backend/.env matches your frontend URL
- Both backend (3000) and frontend (5173) must be running

See [TROUBLESHOOTING.md](TROUBLESHOOTING.md) for more solutions.

## 🚀 Deployment

### Production Checklist

1. **Environment Variables**
   - Set NODE_ENV=production
   - Use strong SESSION_SECRET
   - Update LARK_REDIRECT_URI to production domain

2. **CORS Configuration**
   - Update FRONTEND_URL to production domain
   - Ensure cookies are marked as Secure in production

3. **Session Storage**
   - Replace in-memory session store with Redis or database
   - Configure session timeout appropriately

4. **SSL/TLS**
   - Obtain valid SSL certificate
   - Update all URLs to https://

5. **Database**
   - Optional: Store user sessions in database
   - Optional: Log emails for history

## 📊 Technology Stack

### Backend
- **Express.js** - Web framework
- **TypeScript** - Type safety
- **Dotenv** - Environment management
- **node-fetch** - HTTP client
- **pdf-parse** - PDF text extraction
- **express-session** - Session management

### Frontend
- **React 19** - UI framework
- **TypeScript** - Type safety
- **React Router** - Navigation
- **Axios** - HTTP client
- **Vite** - Build tool

## 🤝 Contributing

Feel free to submit issues and pull requests. Please ensure:
- Code follows existing style
- TypeScript types are properly defined
- Tests pass before submitting
- Documentation is updated

## 📝 License

This project is open source and available under the ISC license.

## 🆘 Support

For issues:
1. Check [TROUBLESHOOTING.md](TROUBLESHOOTING.md)
2. Review backend logs in terminal
3. Check frontend logs in browser console
4. Verify all environment variables are set correctly
5. Check [Lark Open Platform Documentation](https://open.larksuite.com/document/)

## 🎓 Learning Resources

- [Lark OAuth Documentation](https://open.larksuite.com/document/server/oauth-2-1/oauth-introduction)
- [Lark Mail API](https://open.larksuite.com/document/server/im-v1/mail)
- [Express.js Guide](https://expressjs.com/)
- [React Documentation](https://react.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

---

**Last Updated**: January 2026
**Version**: 1.0.0
