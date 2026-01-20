# Email Extraction Backend

Backend API server for the Email Attachment Extraction MVP.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Copy `.env.example` to `.env` and configure:
```bash
cp .env.example .env
```

3. Update `.env` with your Lark app credentials and other configuration.

## Development

Run the development server with hot reload:
```bash
npm run dev
```

The server will start on `http://localhost:3000` (or the port specified in `.env`).

## Build

Build for production:
```bash
npm run build
```

Start production server:
```bash
npm start
```

## API Endpoints

### Health Check
- `GET /api/health` - Server health check

### Authentication
- `GET /api/auth/lark-oauth` - Initiate Lark OAuth flow
- `GET /api/auth/callback` - OAuth callback handler
- `GET /api/auth/status` - Check authentication status
- `GET /api/auth/logout` - Logout

### Emails
- `GET /api/emails` - Fetch emails list (requires auth)
- `GET /api/emails/:id` - Get email details (requires auth)
- `POST /api/emails/extract` - Extract and process emails (requires auth)

## Project Structure

```
backend/
├── src/
│   ├── config/          # Configuration files
│   ├── middleware/       # Express middleware
│   ├── routes/          # API routes
│   ├── services/        # Business logic services
│   └── server.ts        # Main server file
├── dist/                # Compiled output (generated)
├── .env.example        # Environment variables template
├── package.json
├── tsconfig.json
└── README.md
```

## Next Steps

1. Integrate Lark SDK for OAuth and API calls
2. Add PDF parsing library (pdf-parse or pdfjs-dist)
3. Implement actual email fetching logic
4. Add database for persistent storage (optional for MVP)
5. Add rate limiting and additional security measures
