import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || '3000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  
  // Lark OAuth Configuration
  lark: {
    appId: process.env.LARK_APP_ID || '',
    appSecret: process.env.LARK_APP_SECRET || '',
    redirectUri: process.env.LARK_REDIRECT_URI || 'http://localhost:3000/api/auth/callback',
  },
  
  // Session Configuration
  sessionSecret: process.env.SESSION_SECRET || 'dev-session-secret-change-in-production',
};

// Log configuration in development
if (config.nodeEnv === 'development') {
  console.log('Configuration loaded:', {
    port: config.port,
    nodeEnv: config.nodeEnv,
    frontendUrl: config.frontendUrl,
    lark: {
      appId: config.lark.appId ? '***' : 'NOT SET',
      appSecret: config.lark.appSecret ? '***' : 'NOT SET',
      redirectUri: config.lark.redirectUri,
    },
  });
}

// Validate required environment variables in production
if (config.nodeEnv === 'production') {
  const requiredVars = ['LARK_APP_ID', 'LARK_APP_SECRET', 'SESSION_SECRET'];
  const missingVars = requiredVars.filter(varName => !process.env[varName]);
  
  if (missingVars.length > 0) {
    console.error(`Missing required environment variables: ${missingVars.join(', ')}`);
    process.exit(1);
  }
}
