# Email Extraction Frontend

React frontend application for the Email Attachment Extraction MVP.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file (optional, defaults are configured):
```bash
VITE_API_URL=http://localhost:3000/api
```

## Development

Run the development server:
```bash
npm run dev
```

The app will be available at `http://localhost:5173`.

## Build

Build for production:
```bash
npm run build
```

Preview production build:
```bash
npm run preview
```

## Project Structure

```
src/
├── pages/              # Page components
│   ├── LoginPage.tsx   # Login page with Lark OAuth
│   └── DashboardPage.tsx # Main dashboard with email list and extraction
├── services/           # API service layer
│   └── api.service.ts  # Centralized API client
├── App.tsx             # Main app component with routing
├── main.tsx            # Entry point
├── App.css             # App-level styles
└── index.css           # Global styles
```

## Features

- **Authentication**: Lark OAuth integration
- **Email List**: Fetch and display emails with filtering
- **Email Selection**: Multi-select emails for extraction
- **Extraction**: Process selected emails and extract PDF amounts
- **Results Table**: Display extracted data in structured format

## API Integration

The frontend communicates with the backend API through the `api.service.ts` module. All API calls are centralized and include:

- Authentication status checking
- OAuth flow initiation
- Email fetching with filtering
- Email extraction and processing

## Next Steps

1. Add loading states and error handling improvements
2. Implement real-time updates for email processing
3. Add export functionality (CSV/Excel)
4. Enhance PDF amount extraction accuracy
5. Add pagination for large email lists
