# Project Structure

Complete folder structure for the Email Attachment Extraction MVP.

## Root Directory

```
EmailAttachmentExtraction/
├── backend/                 # Node.js + Express backend
├── src/                     # React frontend (Vite)
├── public/                  # Static assets
├── ARCHITECTURE.md          # Architecture design document
├── PROJECT_STRUCTURE.md     # This file
├── FRONTEND_README.md       # Frontend documentation
├── package.json             # Frontend dependencies
├── tsconfig.json            # TypeScript config (frontend)
├── vite.config.ts           # Vite configuration
└── README.md                # Main project README
```

## Backend Structure

```
backend/
├── src/
│   ├── config/
│   │   └── config.ts              # Environment configuration
│   ├── middleware/
│   │   ├── auth.middleware.ts     # Authentication middleware
│   │   └── errorHandler.ts        # Error handling middleware
│   ├── routes/
│   │   ├── auth.routes.ts         # Authentication routes
│   │   ├── email.routes.ts        # Email routes
│   │   └── health.routes.ts       # Health check route
│   ├── services/
│   │   ├── lark.service.ts        # Lark API integration
│   │   └── pdf.service.ts         # PDF processing service
│   └── server.ts                  # Main server file
├── dist/                          # Compiled output (generated)
├── env.example                    # Environment variables template
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

## Frontend Structure

```
src/
├── pages/
│   ├── LoginPage.tsx              # Login page component
│   ├── LoginPage.css             # Login page styles
│   ├── DashboardPage.tsx         # Dashboard component
│   └── DashboardPage.css         # Dashboard styles
├── services/
│   └── api.service.ts            # API client service
├── assets/                       # Static assets (images, etc.)
├── App.tsx                       # Main app component
├── App.css                       # App-level styles
├── main.tsx                      # Entry point
└── index.css                     # Global styles
```

## Key Files

### Backend

- **`backend/src/server.ts`**: Express server setup and middleware configuration
- **`backend/src/config/config.ts`**: Centralized configuration from environment variables
- **`backend/src/routes/auth.routes.ts`**: OAuth flow and authentication endpoints
- **`backend/src/routes/email.routes.ts`**: Email fetching and extraction endpoints
- **`backend/src/services/lark.service.ts`**: Lark API integration (to be implemented)
- **`backend/src/services/pdf.service.ts`**: PDF text extraction and parsing (to be implemented)

### Frontend

- **`src/App.tsx`**: Main app component with routing and auth state management
- **`src/main.tsx`**: Application entry point with React Router setup
- **`src/services/api.service.ts`**: Centralized API client with axios
- **`src/pages/LoginPage.tsx`**: Login page with Lark OAuth integration
- **`src/pages/DashboardPage.tsx`**: Main dashboard with email list and extraction

## Environment Variables

### Backend (`.env`)

```env
PORT=3000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
LARK_APP_ID=your_lark_app_id
LARK_APP_SECRET=your_lark_app_secret
LARK_REDIRECT_URI=http://localhost:3000/api/auth/callback
SESSION_SECRET=your_random_session_secret
```

### Frontend (`.env`)

```env
VITE_API_URL=http://localhost:3000/api
```

## Development Workflow

1. **Backend Setup**:
   ```bash
   cd backend
   npm install
   cp env.example .env
   # Edit .env with your credentials
   npm run dev
   ```

2. **Frontend Setup**:
   ```bash
   npm install
   npm run dev
   ```

3. **Both servers run simultaneously**:
   - Backend: `http://localhost:3000`
   - Frontend: `http://localhost:5173`

## Next Implementation Steps

1. **Backend**:
   - [ ] Integrate Lark SDK for OAuth and API calls
   - [ ] Add pdf-parse library for PDF text extraction
   - [ ] Implement actual email fetching from Lark API
   - [ ] Implement PDF attachment download and processing
   - [ ] Add amount extraction logic improvements

2. **Frontend**:
   - [ ] Add loading skeletons
   - [ ] Improve error handling UI
   - [ ] Add export functionality (CSV/Excel)
   - [ ] Add pagination for email list
   - [ ] Add real-time processing status updates
