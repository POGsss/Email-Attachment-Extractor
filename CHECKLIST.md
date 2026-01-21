# ✅ Pre-Launch Checklist

Use this checklist to verify everything is set up correctly before running the application.

## 📋 Prerequisites

- [ ] Node.js 16+ installed
  ```bash
  node --version  # Should be v16 or higher
  ```

- [ ] npm installed
  ```bash
  npm --version
  ```

- [ ] Lark account created
  - [ ] Visited https://open.larksuite.com/

## 🔐 Lark OAuth Setup

- [ ] Created or selected Lark app
  - [ ] App ID: _________________ (save this)
  - [ ] App Secret: _________________ (save this)

- [ ] Added redirect URL in Lark console
  - [ ] URL: `http://localhost:3000/api/auth/callback`
  - [ ] Saved/Applied changes

- [ ] Have valid Lark credentials ready
  - [ ] App ID is valid (not "cli_a9e5a935daf81eef")
  - [ ] App Secret is valid (not "your_app_secret")

## ⚙️ Backend Configuration

- [ ] Backend folder exists and accessible
  ```bash
  ls backend/
  ```

- [ ] Dependencies installed
  ```bash
  cd backend
  npm install
  ```

- [ ] .env file exists and configured
  ```bash
  cat backend/.env
  ```

- [ ] Verified .env contents
  - [ ] LARK_APP_ID is set (no "your_" prefix)
  - [ ] LARK_APP_SECRET is set (no "your_" prefix)
  - [ ] SESSION_SECRET is set
  - [ ] PORT=3000
  - [ ] NODE_ENV=development

- [ ] No sensitive data committed to git
  - [ ] .env is in .gitignore
  - [ ] Never include real credentials in code

## 🎨 Frontend Configuration

- [ ] Frontend dependencies installed
  ```bash
  npm install
  ```

- [ ] Frontend can access backend
  - [ ] Backend should be on http://localhost:3000
  - [ ] Frontend should be on http://localhost:5173

## 🚀 Running the Application

### Backend Server

- [ ] Terminal 1 open in backend folder
  ```bash
  cd backend
  npm run dev
  ```

- [ ] Backend started successfully
  - [ ] See "Server running on http://localhost:3000"
  - [ ] See "Environment: development"
  - [ ] No errors in console

- [ ] Backend health check works
  ```bash
  curl http://localhost:3000/api/health
  ```
  Should return: `{"status":"ok","message":"Server is running",...}`

### Frontend Server

- [ ] Terminal 2 open in root folder
  ```bash
  npm run dev
  ```

- [ ] Frontend started successfully
  - [ ] See "VITE v7.x.x ready"
  - [ ] See "Local: http://localhost:5173"
  - [ ] No errors in console

## 🌐 Browser Access

- [ ] Opened http://localhost:5173 in browser
  - [ ] Should see Login page
  - [ ] "Email Attachment Extractor" title visible
  - [ ] "Login with Lark" button visible

- [ ] Browser console is open (F12)
  - [ ] No CORS errors
  - [ ] Ready to see logs when clicking login

## 🔓 OAuth Login Test

- [ ] Clicked "Login with Lark" button
  - [ ] Page says "Connecting..."
  - [ ] Redirected to Lark's OAuth consent screen

- [ ] Backend logs show OAuth flow
  - [ ] See `[Auth] Initiating Lark OAuth flow`
  - [ ] See `[Auth] OAuth URL created: ...`

- [ ] Lark consent screen
  - [ ] Shows app name (your Lark app name)
  - [ ] Asking for permission to access emails
  - [ ] Has "Authorize" button

- [ ] Approved permissions on Lark
  - [ ] Clicked authorize/approve
  - [ ] Redirected back to application

- [ ] Backend logs show successful exchange
  - [ ] See `[Auth] OAuth callback received`
  - [ ] See `[Auth] Token exchange successful`
  - [ ] See `[Auth] Session saved, redirecting to dashboard`

- [ ] Redirected to dashboard
  - [ ] See "Email Attachment Extractor" title
  - [ ] See "Logout" button (top right)
  - [ ] See email list below
  - [ ] See filter and extract buttons

## 📧 Email List Test

- [ ] Emails are displayed
  - [ ] At least one email visible
  - [ ] Email shows sender name and email
  - [ ] Subject line is displayed

- [ ] Email items are clickable/selectable
  - [ ] Checkbox appears on each email
  - [ ] Can click to select/deselect

- [ ] Filter functionality works
  - [ ] Can type in search box
  - [ ] Can click "Filter" button
  - [ ] Email list filters by subject

- [ ] Extract functionality works
  - [ ] Select button(s) become enabled when emails selected
  - [ ] Can click "Extract" button
  - [ ] Shows results or processes emails

## 🔐 Session Test

- [ ] Refresh page (F5)
  - [ ] Still logged in
  - [ ] Dashboard still shows (not redirected to login)
  - [ ] Emails still displayed

- [ ] Open DevTools → Application → Cookies
  - [ ] See "connect.sid" cookie
  - [ ] Cookie value is long hex string
  - [ ] Cookie marked as HttpOnly

## 🚪 Logout Test

- [ ] Click "Logout" button
  - [ ] Redirected to login page
  - [ ] See "Login with Lark" button again

- [ ] Try accessing dashboard directly
  - [ ] Redirected to login page (not allowed)

- [ ] Verify session cleared
  - [ ] "connect.sid" cookie removed from browser

## 🐛 Debugging Ready

- [ ] Backend terminal visible
  - [ ] Can see logs with [Auth], [Email] prefixes
  - [ ] No errors showing

- [ ] Browser DevTools open (F12)
  - [ ] Console tab accessible
  - [ ] Can see [API], [Login] logs
  - [ ] Network tab shows API calls

- [ ] Can check console.log messages
  - [ ] Backend: Terminal shows logs
  - [ ] Frontend: Browser console shows logs

## ✨ Optional Enhancements

- [ ] Customized error messages (if needed)
- [ ] Modified mock data for testing
- [ ] Changed styling in .css files
- [ ] Adjusted session timeout (if needed)

## 🎉 Ready to Deploy

Before production:

- [ ] Updated LARK_APP_ID and LARK_APP_SECRET
- [ ] Set NODE_ENV=production (when deploying)
- [ ] Updated FRONTEND_URL for production domain
- [ ] Updated LARK_REDIRECT_URI for production domain
- [ ] Configured SSL/HTTPS
- [ ] Set strong SESSION_SECRET
- [ ] Configured proper session store (Redis/DB)

## 📊 Verification Summary

**Total Items**: 60+
**Items Checked**: _____ / 60+

### ✅ If All Checked
🎉 **Congratulations!** Your application is fully configured and working!

### ⚠️ If Some Unchecked
1. Review the unchecked items
2. See TROUBLESHOOTING.md for specific issues
3. Check SETUP_GUIDE.md for detailed instructions

## 🆘 Getting Help

**If something fails:**

1. Find the section where it failed
2. Check the error message carefully
3. Search TROUBLESHOOTING.md for that error
4. Follow the suggested solutions

**Common issues:**

| Issue | Solution |
|-------|----------|
| Error 500 | Check .env has real credentials |
| Connection refused | Make sure backend is running |
| CORS error | Verify FRONTEND_URL in .env |
| No emails | Try mock data (it's a fallback) |
| Login button doesn't work | Check backend logs for errors |

---

**Status**: Ready for testing? Answer YES ✅ to proceed!

All set! Your Lark Email Attachment Extractor is ready to go! 🚀
