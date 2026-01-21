import { Router, Request, Response, NextFunction } from 'express';
import { config } from '../config/config.js';
import { createError } from '../middleware/errorHandler.js';
import { LarkService } from '../services/lark.service.js';

const router = Router();

/**
 * GET /api/auth/lark-oauth
 * Initiate Lark OAuth flow
 *
 * Returns the authorization URL for frontend to redirect to
 */
router.get('/lark-oauth', (req: Request, res: Response, next: NextFunction) => {
  try {
    console.log('[Auth] Initiating Lark OAuth flow');
    
    if (!config.lark.appId || !config.lark.appSecret) {
      return next(
        createError(
          'Lark OAuth not configured. Please set LARK_APP_ID and LARK_APP_SECRET in .env',
          500
        )
      );
    }

    // Generate state for CSRF protection
    const state = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    (req.session as any).oauthState = state;

    // Build Lark OAuth authorization URL
    // The /authen/v1/index endpoint is the correct OAuth authorization endpoint
    const authUrl = new URL('https://open.larksuite.com/open-apis/authen/v1/index');
    authUrl.searchParams.append('app_id', config.lark.appId);
    authUrl.searchParams.append('redirect_uri', config.lark.redirectUri);
    authUrl.searchParams.append('state', state);
    authUrl.searchParams.append('response_type', 'code');

    console.log('[Auth] OAuth URL created:', authUrl.toString());

    // Return the URL for the frontend to redirect to
    res.json({
      authUrl: authUrl.toString(),
      state,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/auth/callback
 * Handle Lark OAuth callback
 * Exchange authorization code for access token
 */
router.get('/callback', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { code, state, error } = req.query;
    console.log('[Auth] OAuth callback received:', { code: code ? 'present' : 'missing', state: state ? 'present' : 'missing', error });

    // Check for OAuth errors
    if (error) {
      console.error('[Auth] OAuth error:', error);
      return next(createError(`OAuth error: ${error}`, 400));
    }

    // Validate state (CSRF protection)
    const sessionState = (req.session as any).oauthState;
    if (!state || state !== sessionState) {
      console.error('[Auth] State mismatch. Expected:', sessionState, 'Got:', state);
      return next(createError('Invalid state parameter. Possible CSRF attack.', 400));
    }

    if (!code) {
      return next(createError('Authorization code not provided', 400));
    }

    // Exchange authorization code for access token
    try {
      const tokenData = await LarkService.exchangeCodeForToken(
        code as string,
        config.lark.appId,
        config.lark.appSecret,
        config.lark.redirectUri
      );

      console.log('[Auth] Token exchange successful');

      // Store tokens in session
      (req.session as any).accessToken = tokenData.access_token;
      (req.session as any).refreshToken = tokenData.refresh_token;
      (req.session as any).tokenExpiresAt = Date.now() + (tokenData.expires_in * 1000);
      (req.session as any).userId = 'lark_user';
      (req.session as any).userEmail = 'user@larksuite.com';

      // Clear state after successful exchange
      delete (req.session as any).oauthState;

      // Save session before redirect
      req.session.save((err) => {
        if (err) {
          console.error('[Auth] Session save error:', err);
          return next(createError('Failed to save session', 500));
        }
        console.log('[Auth] Session saved, redirecting to dashboard');
        // Redirect to frontend dashboard
        res.redirect(`${config.frontendUrl}/dashboard`);
      });
    } catch (tokenError) {
      console.error('[Auth] Token exchange error:', tokenError);
      return next(
        createError(
          `Failed to exchange authorization code: ${tokenError instanceof Error ? tokenError.message : 'Unknown error'}`,
          500
        )
      );
    }
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/auth/status
 * Check authentication status
 */
router.get('/status', (req: Request, res: Response) => {
  const sessionData = req.session as any;
  const authenticated = !!sessionData.accessToken;
  
  console.log('[Auth] Status check:', { authenticated });
  
  res.json({
    authenticated,
    user: authenticated
      ? {
          userId: sessionData.userId || 'lark_user',
          email: sessionData.userEmail || 'user@larksuite.com',
        }
      : null,
  });
});

/**
 * GET /api/auth/logout
 * Logout and clear session
 */
router.get('/logout', (req: Request, res: Response) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to logout' });
    }
    res.clearCookie('connect.sid');
    res.json({ message: 'Logged out successfully' });
  });
});

export { router as authRoutes };
