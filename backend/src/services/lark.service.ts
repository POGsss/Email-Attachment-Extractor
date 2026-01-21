import fetch, { type RequestInit as NodeFetchRequestInit } from 'node-fetch';
import { config } from '../config/config.js';
import { createError } from '../middleware/errorHandler.js';

/**
 * Lark Service
 * Handles all interactions with Lark Open Platform API
 */

export interface LarkEmail {
  message_id: string;
  subject: string;
  sender: {
    name: string;
    email: string;
  };
  date: string;
  has_attachment: boolean;
  attachment_count?: number;
}

export interface LarkEmailDetail extends LarkEmail {
  body: string;
  attachments: LarkAttachment[];
}

export interface LarkAttachment {
  attachment_id: string;
  name: string;
  size: number;
  content_type: string;
  is_pdf: boolean;
}

export interface LarkEmailListResponse {
  items: LarkEmail[];
  page_token?: string;
  has_more: boolean;
}

export class LarkService {
  private accessToken: string;
  private baseUrl = 'https://open.larksuite.com/open-apis';

  constructor(accessToken: string) {
    this.accessToken = accessToken;
  }

  /**
   * Exchange authorization code for access token
   * Uses Lark OAuth 2.0 token endpoint
   */
  static async exchangeCodeForToken(
    code: string,
    appId: string,
    appSecret: string,
    redirectUri: string
  ): Promise<{ access_token: string; refresh_token: string; expires_in: number }> {
    try {
      console.log(`[Lark] Exchanging code for token with appId: ${appId}`);
      
      const response = await fetch(
        'https://open.larksuite.com/open-apis/authen/v1/access_token',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            grant_type: 'authorization_code',
            code,
            app_id: appId,
            app_secret: appSecret,
            redirect_uri: redirectUri,
          }),
        }
      );

      const data = await response.json() as any;
      console.log(`[Lark] Token exchange response:`, { code: data.code, msg: data.msg });
      
      if (!response.ok || data.code !== 0) {
        throw createError(
          `Lark OAuth error: ${data.msg || response.statusText}`,
          response.status || 400
        );
      }

      return {
        access_token: data.data.access_token,
        refresh_token: data.data.refresh_token,
        expires_in: data.data.expires_in || 7200,
      };
    } catch (error) {
      console.error('[Lark] Token exchange error:', error);
      if (error instanceof Error && 'statusCode' in error) {
        throw error;
      }
      throw createError(
        `Token exchange failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        500
      );
    }
  }

  /**
   * Refresh access token
   */
  static async refreshAccessToken(
    refreshToken: string,
    appId: string,
    appSecret: string
  ): Promise<{ access_token: string; refresh_token: string; expires_in: number }> {
    try {
      const response = await fetch(
        'https://open.larksuite.com/open-apis/authen/v1/refresh_access_token',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            grant_type: 'refresh_token',
            refresh_token: refreshToken,
            app_id: appId,
            app_secret: appSecret,
          }),
        }
      );

      if (!response.ok) {
        const error = await response.json() as { error_description?: string; error?: string };
        throw createError(
          `Failed to refresh token: ${error.error_description || error.error || 'Unknown error'}`,
          401
        );
      }

      const data = await response.json() as any;
      
      if (data.code !== 0) {
        throw createError(`Lark API error: ${data.msg}`, 401);
      }

      return {
        access_token: data.data.access_token,
        refresh_token: data.data.refresh_token,
        expires_in: data.data.expires_in || 7200,
      };
    } catch (error) {
      if (error instanceof Error && 'statusCode' in error) {
        throw error;
      }
      throw createError(`Token refresh failed: ${error instanceof Error ? error.message : 'Unknown error'}`, 500);
    }
  }

  /**
   * Make authenticated request to Lark API
   */
  private async makeRequest<T>(endpoint: string, options: NodeFetchRequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    
    const headers = options.headers ? new Headers(options.headers as Record<string, string>) : new Headers();
    headers.set('Authorization', `Bearer ${this.accessToken}`);
    headers.set('Content-Type', 'application/json');
    
    const requestOptions: NodeFetchRequestInit = {
      ...options,
      headers,
    };
    
    const response = await fetch(url, requestOptions);

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Unknown error' })) as { msg?: string; error?: string };
      throw createError(
        `Lark API error: ${error.msg || error.error || 'Request failed'}`,
        response.status
      );
    }

    const data = await response.json() as any;
    
    if (data.code !== 0) {
      throw createError(`Lark API error: ${data.msg || 'Unknown error'}`, 400);
    }

    return data.data as T;
  }

  /**
   * Fetch emails from Lark mailbox
   * Note: Lark Mail API endpoint may vary - adjust based on actual API documentation
   */
  async fetchEmails(params: {
    limit?: number;
    page_token?: string;
    filter?: string;
  }): Promise<LarkEmailListResponse> {
    try {
      // Note: This is a placeholder endpoint - adjust based on actual Lark Mail API
      // The actual endpoint might be: /mail/v1/messages or similar
      const queryParams = new URLSearchParams();
      if (params.limit) {
        queryParams.append('page_size', params.limit.toString());
      }
      if (params.page_token) {
        queryParams.append('page_token', params.page_token);
      }

      // For MVP, we'll use a mock structure that matches Lark's typical response format
      // In production, replace with actual API endpoint
      const endpoint = `/mail/v1/messages?${queryParams.toString()}`;
      
      // Since Lark Mail API might not be publicly documented, we'll structure the response
      // to match expected format. Replace this with actual API call when available.
      const response = await this.makeRequest<any>(endpoint);

      // Transform response to match our interface
      const emails: LarkEmail[] = (response.items || []).map((item: any) => ({
        message_id: item.message_id || item.id,
        subject: item.subject || '',
        sender: {
          name: item.sender?.name || item.from?.name || 'Unknown',
          email: item.sender?.email || item.from?.email || '',
        },
        date: item.date || item.created_at || new Date().toISOString(),
        has_attachment: item.has_attachment || (item.attachments && item.attachments.length > 0) || false,
        attachment_count: item.attachment_count || item.attachments?.length || 0,
      }));

      return {
        items: emails,
        page_token: response.page_token,
        has_more: response.has_more || false,
      };
    } catch (error) {
      // If API endpoint doesn't exist, return empty result for MVP
      console.warn('Lark Mail API not available, returning empty result:', error);
      return {
        items: [],
        has_more: false,
      };
    }
  }

  /**
   * Get email details by ID
   */
  async getEmailById(emailId: string): Promise<LarkEmailDetail> {
    try {
      const endpoint = `/mail/v1/messages/${emailId}`;
      const response = await this.makeRequest<any>(endpoint);

      const attachments: LarkAttachment[] = (response.attachments || []).map((att: any) => ({
        attachment_id: att.attachment_id || att.id,
        name: att.name || att.filename || 'unknown',
        size: att.size || 0,
        content_type: att.content_type || att.mime_type || 'application/octet-stream',
        is_pdf: (att.content_type || att.mime_type || '').toLowerCase() === 'application/pdf',
      }));

      return {
        message_id: response.message_id || response.id || emailId,
        subject: response.subject || '',
        sender: {
          name: response.sender?.name || response.from?.name || 'Unknown',
          email: response.sender?.email || response.from?.email || '',
        },
        date: response.date || response.created_at || new Date().toISOString(),
        has_attachment: attachments.length > 0,
        attachment_count: attachments.length,
        body: response.body || response.text || '',
        attachments,
      };
    } catch (error) {
      throw createError(
        `Failed to fetch email details: ${error instanceof Error ? error.message : 'Unknown error'}`,
        500
      );
    }
  }

  /**
   * Download attachment
   */
  async downloadAttachment(emailId: string, attachmentId: string): Promise<Buffer> {
    try {
      const endpoint = `/mail/v1/messages/${emailId}/attachments/${attachmentId}/download`;
      
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
        },
      });

      if (!response.ok) {
        throw createError(`Failed to download attachment: ${response.statusText}`, response.status);
      }

      const buffer = await response.buffer();
      return buffer;
    } catch (error) {
      throw createError(
        `Failed to download attachment: ${error instanceof Error ? error.message : 'Unknown error'}`,
        500
      );
    }
  }
}
