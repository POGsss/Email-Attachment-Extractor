import pdfParse from 'pdf-parse';

/**
 * PDF Service
 * Handles PDF text extraction and parsing
 */

export interface PDFExtractionResult {
  text: string;
  pageCount: number;
  metadata?: {
    title?: string;
    author?: string;
    creator?: string;
  };
}

export class PDFService {
  /**
   * Extract text from PDF buffer
   */
  async extractText(pdfBuffer: Buffer): Promise<PDFExtractionResult> {
    try {
      const data = await pdfParse(pdfBuffer);
      
      return {
        text: data.text,
        pageCount: data.numpages,
        metadata: {
          title: data.info?.Title,
          author: data.info?.Author,
          creator: data.info?.Creator,
        },
      };
    } catch (error) {
      // Handle malformed PDFs gracefully
      if (error instanceof Error) {
        throw new Error(`PDF parsing failed: ${error.message}`);
      }
      throw new Error('PDF parsing failed: Unknown error');
    }
  }

  /**
   * Extract amount from PDF text
   * Looks for currency patterns and numeric values
   */
  extractAmount(text: string): { amount: number | null; currency: string | null } {
    if (!text || text.trim().length === 0) {
      return { amount: null, currency: null };
    }

    // Common currency patterns - ordered by specificity
    const patterns = [
      // USD patterns
      { pattern: /(?:USD|US\$|\$)\s*([\d,]+\.?\d*)/gi, currency: 'USD' },
      { pattern: /\$\s*([\d,]+\.?\d*)/g, currency: 'USD' },
      
      // CNY patterns
      { pattern: /(?:CNY|¥|RMB|人民币)\s*([\d,]+\.?\d*)/gi, currency: 'CNY' },
      { pattern: /¥\s*([\d,]+\.?\d*)/g, currency: 'CNY' },
      
      // EUR patterns
      { pattern: /(?:EUR|€|欧元)\s*([\d,]+\.?\d*)/gi, currency: 'EUR' },
      { pattern: /€\s*([\d,]+\.?\d*)/g, currency: 'EUR' },
      
      // Generic patterns with keywords
      { pattern: /(?:Total|Amount|Sum|总计|金额|总计)[:\s]+(?:USD|US\$|\$|CNY|¥|EUR|€)?\s*([\d,]+\.?\d*)/gi, currency: null },
      { pattern: /(?:Total|Amount|Sum|总计|金额)[:\s]+([\d,]+\.?\d*)/gi, currency: null },
    ];

    // Try patterns in order
    for (const { pattern, currency } of patterns) {
      const matches = Array.from(text.matchAll(pattern));
      if (matches.length > 0) {
        // Get the last match (often the final total)
        const lastMatch = matches[matches.length - 1];
        const amountStr = lastMatch[1].replace(/,/g, '');
        const amount = parseFloat(amountStr);
        
        if (!isNaN(amount) && amount > 0 && amount < 1000000000) {
          return { 
            amount, 
            currency: currency || this.detectCurrency(text, lastMatch[0]) 
          };
        }
      }
    }

    // Fallback: find largest number that looks like an amount
    const numbers = text.match(/[\d,]+\.?\d*/g);
    if (numbers) {
      const amounts = numbers
        .map(n => parseFloat(n.replace(/,/g, '')))
        .filter(n => !isNaN(n) && n > 0 && n < 1000000000 && n >= 0.01);
      
      if (amounts.length > 0) {
        // Prefer amounts that look like currency (have decimal places)
        const decimalAmounts = amounts.filter(a => a % 1 !== 0);
        const candidates = decimalAmounts.length > 0 ? decimalAmounts : amounts;
        const maxAmount = Math.max(...candidates);
        
        // Only return if it's a reasonable amount (not a date, ID, etc.)
        if (maxAmount >= 0.01 && maxAmount < 1000000000) {
          return { 
            amount: maxAmount, 
            currency: this.detectCurrency(text) 
          };
        }
      }
    }

    return { amount: null, currency: null };
  }

  /**
   * Detect currency from text context
   */
  private detectCurrency(text: string, matchContext?: string): string | null {
    const context = matchContext || text;
    const upperContext = context.toUpperCase();
    
    if (upperContext.includes('USD') || upperContext.includes('US$') || upperContext.includes('$')) {
      return 'USD';
    }
    if (upperContext.includes('CNY') || upperContext.includes('¥') || upperContext.includes('RMB') || upperContext.includes('人民币')) {
      return 'CNY';
    }
    if (upperContext.includes('EUR') || upperContext.includes('€') || upperContext.includes('欧元')) {
      return 'EUR';
    }
    
    return null;
  }

  /**
   * Process PDF and extract amount
   */
  async processPDF(pdfBuffer: Buffer): Promise<{ 
    text: string; 
    amount: number | null; 
    currency: string | null;
    pageCount: number;
  }> {
    try {
      const extraction = await this.extractText(pdfBuffer);
      const { amount, currency } = this.extractAmount(extraction.text);
      
      return {
        text: extraction.text,
        amount,
        currency,
        pageCount: extraction.pageCount,
      };
    } catch (error) {
      console.error('Error processing PDF:', error);
      return { 
        text: '', 
        amount: null, 
        currency: null,
        pageCount: 0,
      };
    }
  }
}
