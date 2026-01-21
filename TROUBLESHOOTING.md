# Troubleshooting Guide

## Common Issues and Solutions

### 1. Error 500 on Login Button Click

**Symptoms**: Clicking the login button shows "Failed to initiate login" or error 500

**Solutions**:

1. **Check Backend Configuration**
   ```bash
   cd backend
   # Verify .env file exists and has correct values
   cat .env
   ```
   Ensure these lines are present and filled:
   ```
   LARK_APP_ID=your_actual_app_id
   LARK_APP_SECRET=your_actual_app_secret
   ```

2. **Verify Backend is Running**
   ```bash
   # In another terminal, test the backend
   curl http://localhost:3000/api/health
   ```

3. **Check for Port Conflicts**
   ```bash
   # On Windows PowerShell, find what's using port 3000
   netstat -ano | findstr :3000
   
   # Kill the process if needed
   taskkill /PID <PID> /F
   ```

4. **View Backend Logs**
   - Look for errors in the terminal where you ran `npm run dev`
   - Should see `[Auth] Initiating Lark OAuth flow` when you click login

### 2. "Invalid State Parameter" Error

**Symptoms**: After Lark login, redirected back with "Invalid state parameter" error

**Solutions**:

1. **Clear Browser Cookies**
   - Open DevTools (F12)
   - Go to Application > Cookies
   - Delete all cookies for localhost:3000 and localhost:5173
   - Try login again

2. **Check Session Configuration**
   - Verify `SESSION_SECRET` is set in backend/.env
   - Ensure express-session middleware is configured correctly

3. **Check Callback URL**
   - In Lark console, verify redirect URL matches exactly: `http://localhost:3000/api/auth/callback`
   - No trailing slashes, exactly as shown

### 3. CORS Errors in Browser Console

**Symptoms**: 
```
Access to XMLHttpRequest has been blocked by CORS policy
```

**Solutions**:

1. **Verify FRONTEND_URL in backend/.env**
   ```bash
   # Should match exactly where your frontend is running
   FRONTEND_URL=http://localhost:5173
   ```

2. **Check that both servers are running**
   - Backend: `http://localhost:3000`
   - Frontend: `http://localhost:5173`

3. **Check server.ts CORS configuration**
   - CORS should allow credentials: `credentials: true`
   - Origin should match FRONTEND_URL

### 4. "Connection Refused" or Cannot Reach Backend

**Symptoms**:
```
ERR_CONNECTION_REFUSED
Failed to fetch from http://localhost:3000/api
```

**Solutions**:

1. **Start Backend Server**
   ```bash
   cd backend
   npm run dev
   ```

2. **Check if Backend Started Successfully**
   Look for:
   ```
   Server running on http://localhost:3000
   Environment: development
   ```

3. **Verify Port 3000 is Free**
   ```bash
   # Windows PowerShell
   netstat -ano | findstr :3000
   
   # If occupied, kill the process or use different port
   # Edit backend/.env: PORT=3001
   ```

4. **Check Network Settings**
   - Firewall might be blocking localhost connections
   - Try temporarily disabling firewall to test

### 5. Emails Not Loading on Dashboard

**Symptoms**: Dashboard shows loading spinner indefinitely or "No emails found"

**Solutions**:

1. **Check if Mock Data is Loading**
   - The app should show mock emails like "Invoice #001" as fallback
   - If you see these, the app is working (but Lark API not fully connected)

2. **Verify Lark App Permissions**
   - In Lark console, check if mail:read permission is granted
   - Some apps need specific scopes enabled

3. **Check Backend Logs**
   - Look for `[Email] Fetched emails from Lark API` or `[Email] Failed to fetch from Lark API`
   - If it says "Failed", check the actual error message

4. **Test API Endpoint Directly**
   ```bash
   # Get your session cookie first, or test with curl
   curl -X GET http://localhost:3000/api/emails \
     -H "Content-Type: application/json" \
     -H "Cookie: connect.sid=YOUR_SESSION_ID"
   ```

### 6. "Authentication Required" Error

**Symptoms**: After login, dashboard shows "Authentication required" error

**Solutions**:

1. **Verify Session is Saved**
   - After clicking login, you should be redirected to dashboard
   - Check browser cookies are being saved properly

2. **Check Session Expiry**
   ```bash
   # In backend/.env, session timeout is 24 hours
   # You can extend or reduce it in server.ts
   ```

3. **Logout and Re-login**
   ```bash
   # Click Logout button and try logging in again
   # This ensures fresh session
   ```

### 7. 404 Errors on API Endpoints

**Symptoms**:
```
GET /api/emails 404 (Not Found)
```

**Solutions**:

1. **Verify Routes are Imported**
   - Check backend/src/server.ts has all routes imported:
   ```typescript
   app.use('/api/auth', authRoutes);
   app.use('/api/emails', emailRoutes);
   app.use('/api/health', healthRoutes);
   ```

2. **Check Route Path**
   - Email routes should be at `/api/emails`, not `/api/email`

3. **Restart Backend**
   ```bash
   # Stop the backend (Ctrl+C)
   # Then restart it
   npm run dev
   ```

### 8. SSL/TLS Certificate Errors

**Symptoms**: In production, "ERR_CERT_AUTHORITY_INVALID"

**Solutions**:

1. **Use HTTPS for Lark Redirect URI**
   - Development: `http://localhost:3000/api/auth/callback`
   - Production: `https://yourdomain.com/api/auth/callback`

2. **Update Lark Console**
   - Add production redirect URL to Lark app settings

3. **Install Valid SSL Certificate**
   - Use Let's Encrypt for free certificates
   - Or use your hosting provider's SSL

### 9. "Build Failed" or TypeScript Errors

**Symptoms**:
```
error TS2339: Property 'X' does not exist on type 'Y'
```

**Solutions**:

1. **Reinstall Dependencies**
   ```bash
   cd backend
   rm -r node_modules package-lock.json
   npm install
   
   cd ../
   rm -r node_modules package-lock.json
   npm install
   ```

2. **Update TypeScript**
   ```bash
   npm install -D typescript@latest
   ```

3. **Check tsconfig.json**
   - Ensure strict mode settings are compatible with code

### 10. Docker Deployment Issues

**Symptoms**: App works locally but fails in Docker

**Solutions**:

1. **Update .env for Docker**
   ```bash
   # Use container hostnames
   FRONTEND_URL=http://frontend:5173
   # Or use full domain
   FRONTEND_URL=https://yourdomain.com
   ```

2. **Fix CORS for Docker**
   ```typescript
   // In server.ts, allow docker network
   app.use(cors({
     origin: ['http://localhost:5173', 'http://frontend:5173', process.env.FRONTEND_URL],
     credentials: true,
   }));
   ```

3. **Check Container Logs**
   ```bash
   docker logs <container-id>
   ```

## Performance Issues

### Slow Email Loading

1. **Reduce page size**
   - In `src/pages/DashboardPage.tsx`, change limit from 50 to 10

2. **Implement Pagination**
   - Currently loads all emails at once
   - Add pagination component to load more

3. **Add Caching**
   - Cache email list for faster subsequent loads

### High Memory Usage

1. **Check for Memory Leaks**
   - In DevTools Performance tab
   - Look for growing memory over time

2. **Optimize PDF Processing**
   - Don't process all PDFs immediately
   - Process on-demand when user selects

## Debugging Tips

### Enable Detailed Logging

1. **Backend Logging**
   - Already includes `console.log` statements prefixed with `[Auth]`, `[Email]`, etc.
   - Look for these in backend terminal

2. **Frontend Logging**
   - Open browser DevTools (F12)
   - Check Console tab for `[API]`, `[Login]`, etc.
   - Check Network tab to see actual API calls

### Use Network DevTools

1. **Monitor API Calls**
   - Open DevTools > Network tab
   - Perform login and check calls to `/api/auth/...`
   - Check response status and body

2. **Inspect Session Cookies**
   - DevTools > Application > Cookies
   - Look for `connect.sid` cookie
   - Cookie should persist across page reloads

### Test Endpoints with cURL

```bash
# Test health endpoint
curl -X GET http://localhost:3000/api/health

# Get OAuth URL
curl -X GET http://localhost:3000/api/auth/lark-oauth

# List emails (requires authentication)
curl -X GET http://localhost:3000/api/emails \
  -H "Cookie: connect.sid=YOUR_SESSION_ID"
```

## Getting Help

If issues persist:

1. **Check Lark Documentation**
   - https://open.larksuite.com/document/
   - Look for OAuth and API reference

2. **Review Logs Carefully**
   - Backend: Terminal where `npm run dev` is running
   - Frontend: Browser DevTools Console
   - Both should show detailed error information

3. **Verify Configuration**
   - Double-check all environment variables
   - Ensure no typos in URLs
   - Confirm credentials are correct

4. **Test Individual Components**
   - Test backend API with cURL
   - Test frontend in isolation
   - Test OAuth flow step by step

## Common Error Messages

| Error | Cause | Solution |
|-------|-------|----------|
| `Lark OAuth not configured` | Missing LARK_APP_ID/SECRET | Add to .env |
| `Invalid state parameter` | Session expired or cookies cleared | Clear cookies and re-login |
| `CORS error` | Frontend URL mismatch | Update FRONTEND_URL in .env |
| `Authentication required` | Session not saved | Check cookies in DevTools |
| `404 on /api/emails` | Routes not imported | Restart backend server |
| `Connection refused` | Backend not running | Start backend with `npm run dev` |
| `No emails found` | API not responding | Check backend logs for errors |
