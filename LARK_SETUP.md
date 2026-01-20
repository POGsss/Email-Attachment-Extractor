# Lark Open Platform Setup Guide

## Required Environment Variables

Configure these in your `backend/.env` file:

### Required Variables

```env
# Lark App Configuration
LARK_APP_ID=your_lark_app_id_here
LARK_APP_SECRET=your_lark_app_secret_here
LARK_REDIRECT_URI=http://localhost:3000/api/auth/callback
```

### Where to Configure

1. **Lark App ID & Secret**:
   - Go to [Lark Open Platform](https://open.larksuite.com/)
   - Create a new app or select an existing app
   - Navigate to **Credentials & Basic Info**
   - Copy the **App ID** and **App Secret**

2. **Redirect URI**:
   - In your Lark app settings, go to **Security Settings**
   - Add redirect URI: `http://localhost:3000/api/auth/callback`
   - For production, add your production URL: `https://yourdomain.com/api/auth/callback`
   - **Important**: The redirect URI must exactly match what's configured in Lark

## Required OAuth Scopes

When configuring your Lark app, ensure you request these scopes:

- **`mail:read`** - Read email messages
- **`mail:read:basic`** - Basic email reading permissions

### How to Configure Scopes

1. In Lark Open Platform, go to your app
2. Navigate to **Permissions & Scopes**
3. Enable the following permissions:
   - Mail: Read emails
   - Mail: Read basic email information
4. Submit for review if required (some scopes may need approval)

## OAuth Flow

The application uses OAuth 2.0 authorization code flow:

1. User clicks "Login with Lark"
2. Redirected to Lark authorization page
3. User authorizes the app
4. Lark redirects back with authorization code
5. Backend exchanges code for access token
6. Access token stored in session
7. User redirected to dashboard

## API Endpoints Used

### Authentication
- **Authorization**: `https://open.larksuite.com/open-apis/authen/v1/oidc/authorize`
- **Token Exchange**: `https://open.larksuite.com/open-apis/authen/v1/oidc/access_token`
- **Token Refresh**: `https://open.larksuite.com/open-apis/authen/v1/oidc/refresh_access_token`

### Mail API
- **List Emails**: `https://open.larksuite.com/open-apis/mail/v1/messages`
- **Get Email**: `https://open.larksuite.com/open-apis/mail/v1/messages/{message_id}`
- **Download Attachment**: `https://open.larksuite.com/open-apis/mail/v1/messages/{message_id}/attachments/{attachment_id}/download`

**Note**: The exact Mail API endpoints may vary. Check Lark's latest API documentation and update the `LarkService` accordingly.

## Testing

1. Start backend server: `cd backend && npm run dev`
2. Start frontend: `npm run dev`
3. Navigate to `http://localhost:5173`
4. Click "Login with Lark"
5. Authorize the app
6. You should be redirected back to the dashboard

## Troubleshooting

### "Invalid redirect_uri"
- Ensure the redirect URI in `.env` exactly matches the one configured in Lark app settings
- Check for trailing slashes or protocol differences (http vs https)

### "Invalid app_id or app_secret"
- Verify your App ID and App Secret are correct
- Ensure there are no extra spaces in `.env` file
- Check that credentials are from the correct Lark environment (sandbox vs production)

### "Insufficient permissions"
- Verify required scopes are enabled in Lark app settings
- Some scopes may require app review/approval

### Token Exchange Fails
- Check that your app is in the correct state (development/production)
- Verify redirect URI matches exactly
- Ensure authorization code hasn't expired (codes expire quickly)

## Production Considerations

1. **HTTPS**: Use HTTPS in production for secure token transmission
2. **Session Security**: Use secure session cookies in production
3. **Token Storage**: Consider more secure token storage for production (e.g., encrypted database)
4. **Rate Limiting**: Implement rate limiting for API calls
5. **Error Handling**: Add comprehensive error logging and monitoring
