# Amount Extraction Examples

## Extraction Function

The amount extraction is implemented in `backend/src/services/pdf.service.ts` in the `extractAmount()` method.

## Supported Formats

### Currency Formats

1. **USD Formats**:
   - `$1,200.50`
   - `USD 1200.50`
   - `US$ 1200`
   - `$1200.50`

2. **CNY Formats**:
   - `¥1000`
   - `CNY 1000`
   - `RMB 1000`
   - `人民币 1000`

3. **EUR Formats**:
   - `€500`
   - `EUR 500`
   - `欧元 500`

### Keyword-Based Formats

- `Total: $1,200.50`
- `Amount: 1200 USD`
- `Sum: ¥5000`
- `总计: 1000 CNY`
- `金额: 500`

## Example Inputs and Outputs

### Example 1: Standard Invoice
**Input PDF Text**:
```
Invoice #12345
Date: 2024-01-15
Total: $1,234.56
Thank you for your business!
```

**Output**:
```json
{
  "amount": 1234.56,
  "currency": "USD"
}
```

### Example 2: Chinese Invoice
**Input PDF Text**:
```
发票号码: INV-001
日期: 2024-01-15
总计: ¥5,000.00
```

**Output**:
```json
{
  "amount": 5000.00,
  "currency": "CNY"
}
```

### Example 3: European Format
**Input PDF Text**:
```
Invoice Total
Amount: €1,200.50
```

**Output**:
```json
{
  "amount": 1200.50,
  "currency": "EUR"
}
```

### Example 4: Generic Amount
**Input PDF Text**:
```
Payment Receipt
Amount: 999.99
```

**Output**:
```json
{
  "amount": 999.99,
  "currency": null
}
```

### Example 5: Multiple Amounts (Takes Last)
**Input PDF Text**:
```
Subtotal: $100.00
Tax: $10.00
Total: $110.00
```

**Output**:
```json
{
  "amount": 110.00,
  "currency": "USD"
}
```

### Example 6: No Amount Found
**Input PDF Text**:
```
Thank you for your order!
Your order will be shipped soon.
```

**Output**:
```json
{
  "amount": null,
  "currency": null
}
```

### Example 7: Fallback to Largest Number
**Input PDF Text**:
```
Order #12345
Items: 5
Price per item: 50
```

**Output**:
```json
{
  "amount": 50.00,
  "currency": null
}
```

## Extraction Logic

1. **Pattern Matching**: Tries currency-specific patterns first (USD, CNY, EUR)
2. **Keyword Matching**: Looks for "Total", "Amount", "Sum" keywords
3. **Fallback**: If no pattern matches, finds the largest reasonable number
4. **Validation**: Filters out unreasonable numbers (dates, IDs, etc.)
5. **Range Check**: Only accepts amounts between 0.01 and 1,000,000,000

## Code Example

```typescript
import { PDFService } from './services/pdf.service';

const pdfService = new PDFService();

// Extract text from PDF buffer
const pdfBuffer = Buffer.from(/* PDF data */);
const result = await pdfService.processPDF(pdfBuffer);

console.log('Extracted Amount:', result.amount);
console.log('Currency:', result.currency);
console.log('PDF Text:', result.text);
```

## Error Handling

- **Malformed PDFs**: Returns `{ amount: null, currency: null }`
- **No Text Found**: Returns `{ amount: null, currency: null }`
- **Parsing Errors**: Logged and returns null values

## Customization

To add more currency formats or patterns, modify the `patterns` array in `extractAmount()` method:

```typescript
const patterns = [
  // Add your custom pattern here
  { pattern: /YOUR_PATTERN/gi, currency: 'CURRENCY_CODE' },
];
```
