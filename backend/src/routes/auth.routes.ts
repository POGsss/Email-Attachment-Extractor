import { Router, Request, Response, NextFunction } from 'express';
import { config } from '../config/config.js';
import { createError } from '../middleware/errorHandler.js';
import { LarkService } from '../services/lark.service.js';

const router = Router();

/**
 * GET /api/auth/lark-oauth
 * Initiate Lark OAuth flow
 *
 * Required OAuth Scopes (configure in Lark console):
 * - mail:read
 * - mail:read:basic
 *
 * Note: The correct authorize endpoint is `/authen/v1/index`.
 */
router.get('/lark-oauth', (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!config.lark.appId || !config.lark.appSecret) {
      return next(createError('Lark OAuth not configured. Please set LARK_APP_ID and LARK_APP_SECRET', 500));
    }

    // Generate state for CSRF protection
    const state = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    req.session.state = state;

    // Build Lark OAuth authorization URL (correct endpoint)
    const authUrl = new URL('https://open.larksuite.com/open-apis/authen/v1/index');
    authUrl.searchParams.append('app_id', config.lark.appId);
    authUrl.searchParams.append('redirect_uri', config.lark.redirectUri);
    authUrl.searchParams.append('state', state);
    authUrl.searchParams.append('response_type', 'code');
    // Scopes may be optional depending on app config, but include them if needed
    authUrl.searchParams.append('scope', 'mail:read mail:read:basic');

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

    // Check for OAuth errors
    if (error) {
      return next(createError(`OAuth error: ${error}`, 400));
    }

    // Validate state (CSRF protection)
    if (!state || state !== req.session.state) {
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

      // Store tokens in session
      req.session.accessToken = tokenData.access_token;
      req.session.refreshToken = tokenData.refresh_token;
      req.session.tokenExpiresAt = Date.now() + (tokenData.expires_in * 1000);

      // Try to get user info (optional - depends on Lark API)
      // For MVP, we'll store basic info
      req.session.userId = 'lark_user';
      req.session.userEmail = 'user@lark.com';

      // Clear state after successful exchange
      delete req.session.state;

      // Redirect to frontend dashboard
      res.redirect(`${config.frontendUrl}/dashboard`);
    } catch (tokenError) {
      console.error('Token exchange error:', tokenError);
      return next(createError(
        `Failed to exchange authorization code: ${tokenError instanceof Error ? tokenError.message : 'Unknown error'}`,
        500
      ));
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
  res.json({
    authenticated: !!req.session.accessToken,
    user: req.session.accessToken ? {
      userId: req.session.userId,
      email: req.session.userEmail,
    } : null,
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
