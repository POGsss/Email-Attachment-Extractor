import { Router, Request, Response, NextFunction } from 'express';
import { requireAuth } from '../middleware/auth.middleware.js';
import { createError } from '../middleware/errorHandler.js';
import { LarkService } from '../services/lark.service.js';
import { PDFService } from '../services/pdf.service.js';
import { config } from '../config/config.js';

const router = Router();

// All email routes require authentication
router.use(requireAuth);

/**
 * GET /api/emails
 * Fetch emails list with optional filtering
 * Supports pagination and subject keyword filtering
 */
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { filter, page = '1', limit = '50', page_token } = req.query;
    
    if (!req.session.accessToken) {
      return next(createError('Authentication required', 401));
    }

    const larkService = new LarkService(req.session.accessToken);
    
    // Fetch emails from Lark API
    const limitNum = Math.min(parseInt(limit as string, 10) || 50, 100); // Max 100 per page
    const larkResponse = await larkService.fetchEmails({
      limit: limitNum,
      page_token: page_token as string | undefined,
      filter: filter as string | undefined,
    });

    // Transform Lark emails to our format
    let emails = larkResponse.items.map(email => ({
      id: email.message_id,
      subject: email.subject,
      sender: email.sender,
      date: email.date,
      hasAttachments: email.has_attachment,
      attachmentCount: email.attachment_count || 0,
    }));

    // Apply backend filtering if filter provided and not already filtered by API
    if (filter && typeof filter === 'string' && !larkResponse.items.length) {
      // If API doesn't support filtering, filter on backend
      const filterLower = filter.toLowerCase();
      emails = emails.filter(email =>
        email.subject.toLowerCase().includes(filterLower)
      );
    }

    res.json({
      emails,
      total: emails.length,
      page: parseInt(page as string, 10),
      limit: limitNum,
      page_token: larkResponse.page_token,
      has_more: larkResponse.has_more,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/emails/:id
 * Get single email details including attachments
 */
router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    
    if (!req.session.accessToken) {
      return next(createError('Authentication required', 401));
    }

    const larkService = new LarkService(req.session.accessToken);
    const emailDetail = await larkService.getEmailById(id);

    // Transform to our format
    const email = {
      id: emailDetail.message_id,
      subject: emailDetail.subject,
      sender: emailDetail.sender,
      date: emailDetail.date,
      body: emailDetail.body,
      hasAttachments: emailDetail.has_attachment,
      attachments: emailDetail.attachments.map(att => ({
        id: att.attachment_id,
        name: att.name,
        size: att.size,
        contentType: att.content_type,
        isPDF: att.is_pdf,
      })),
    };

    res.json(email);
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/emails/extract
 * Extract and process selected emails
 * Downloads PDF attachments, extracts text, and parses amounts
 */
router.post('/extract', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { emailIds, filterKeyword } = req.body;

    if (!emailIds || !Array.isArray(emailIds) || emailIds.length === 0) {
      return next(createError('emailIds array is required', 400));
    }

    if (!req.session.accessToken) {
      return next(createError('Authentication required', 401));
    }

    const larkService = new LarkService(req.session.accessToken);
    const pdfService = new PDFService();
    const results: any[] = [];

    // Process each email
    for (const emailId of emailIds) {
      try {
        // Get email details
        const emailDetail = await larkService.getEmailById(emailId);
        
        // Filter by keyword if provided
        if (filterKeyword && typeof filterKeyword === 'string') {
          const keywordLower = filterKeyword.toLowerCase();
          if (!emailDetail.subject.toLowerCase().includes(keywordLower)) {
            continue; // Skip emails that don't match filter
          }
        }

        // Process each PDF attachment
        const pdfAttachments = emailDetail.attachments.filter(att => att.is_pdf);
        
        if (pdfAttachments.length === 0) {
          // No PDF attachments
          results.push({
            emailId,
            sender_name: emailDetail.sender.name,
            sender_email: emailDetail.sender.email,
            subject: emailDetail.subject,
            extracted_amount: null,
            attachment_name: null,
            pdfProcessed: false,
            error: 'No PDF attachments found',
            extractedAt: new Date().toISOString(),
          });
          continue;
        }

        // Process first PDF attachment (for MVP)
        const attachment = pdfAttachments[0];
        let extractedAmount: number | null = null;
        let currency: string | null = null;
        let error: string | null = null;

        try {
          // Download PDF attachment
          const pdfBuffer = await larkService.downloadAttachment(emailId, attachment.attachment_id);
          
          // Extract text and amount from PDF
          const pdfResult = await pdfService.processPDF(pdfBuffer);
          extractedAmount = pdfResult.amount;
          currency = pdfResult.currency;
        } catch (pdfError) {
          error = pdfError instanceof Error ? pdfError.message : 'PDF processing failed';
          console.error(`Error processing PDF for email ${emailId}:`, pdfError);
        }

        results.push({
          emailId,
          sender_name: emailDetail.sender.name,
          sender_email: emailDetail.sender.email,
          subject: emailDetail.subject,
          extracted_amount: extractedAmount,
          currency,
          attachment_name: attachment.name,
          pdfProcessed: error === null,
          error,
          extractedAt: new Date().toISOString(),
        });

      } catch (emailError) {
        // Handle errors for individual emails
        results.push({
          emailId,
          sender_name: null,
          sender_email: null,
          subject: null,
          extracted_amount: null,
          attachment_name: null,
          pdfProcessed: false,
          error: emailError instanceof Error ? emailError.message : 'Failed to process email',
          extractedAt: new Date().toISOString(),
        });
      }
    }

    res.json({
      results,
      total: results.length,
      processed: results.filter(r => r.pdfProcessed).length,
      failed: results.filter(r => !r.pdfProcessed).length,
    });
  } catch (error) {
    next(error);
  }
});

export { router as emailRoutes };
