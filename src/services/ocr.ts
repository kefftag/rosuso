import { Receipt, BusinessPurpose } from '../types/Receipt';

// Google Cloud Vision API configuration
const GOOGLE_VISION_API_KEY = ''; // TODO: Add your Google Cloud Vision API key

export interface OCRResult {
  fullText: string;
  extractedData: Partial<Receipt>;
}

export async function performOCR(imageUri: string): Promise<OCRResult> {
  try {
    // Convert image to base64
    const base64Image = await fetch(imageUri)
      .then(res => res.blob())
      .then(blob => {
        return new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            const base64data = (reader.result as string).split(',')[1];
            resolve(base64data);
          };
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        });
      });

    // Call Google Cloud Vision API
    const response = await fetch(
      `https://vision.googleapis.com/v1/images:annotate?key=${GOOGLE_VISION_API_KEY}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          requests: [
            {
              image: {
                content: base64Image,
              },
              features: [
                {
                  type: 'TEXT_DETECTION',
                  maxResults: 1,
                },
              ],
            },
          ],
        }),
      }
    );

    const result = await response.json();
    const fullText = result.responses[0]?.fullTextAnnotation?.text || '';

    // Extract data from the OCR text
    const extractedData = extractReceiptData(fullText);

    return {
      fullText,
      extractedData,
    };
  } catch (error) {
    console.error('OCR Error:', error);
    throw new Error('Failed to perform OCR');
  }
}

function extractReceiptData(text: string): Partial<Receipt> {
  const extracted: Partial<Receipt> = {};

  // Extract date (YYYY-MM-DD, YYYY/MM/DD, or Japanese format)
  const datePatterns = [
    /(\d{4})[年\-\/](\d{1,2})[月\-\/](\d{1,2})[日]?/,
    /(\d{1,2})[月\-\/](\d{1,2})[日]?\s*(\d{4})?/,
  ];

  for (const pattern of datePatterns) {
    const dateMatch = text.match(pattern);
    if (dateMatch) {
      let year, month, day;
      if (pattern === datePatterns[0]) {
        [, year, month, day] = dateMatch;
      } else {
        [, month, day, year] = dateMatch;
        if (!year) year = new Date().getFullYear().toString();
      }
      extracted.date = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
      break;
    }
  }

  // Extract time (HH:MM or HHMM)
  const timeMatch = text.match(/(\d{1,2})[:\：](\d{2})/);
  if (timeMatch) {
    const [, hours, minutes] = timeMatch;
    extracted.time = `${hours.padStart(2, '0')}${minutes}`;
  }

  // Extract total amount (¥, 円, or just numbers)
  const amountPatterns = [
    /合計[^\d]*[¥￥]?[\s]*(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)/,
    /[¥￥][\s]*(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)/,
    /(\d{1,3}(?:,\d{3})*)\s*円/,
  ];

  for (const pattern of amountPatterns) {
    const amountMatch = text.match(pattern);
    if (amountMatch) {
      const amountStr = amountMatch[1].replace(/,/g, '');
      extracted.totalPaid = parseFloat(amountStr);
      break;
    }
  }

  // Extract tax rate (8% or 10%)
  const taxMatch = text.match(/(\d{1,2})%/);
  if (taxMatch) {
    const rate = parseInt(taxMatch[1]);
    if (rate === 8 || rate === 10) {
      extracted.taxRate = rate as 8 | 10;
    }
  }

  // Guess business purpose based on keywords
  extracted.businessPurpose = guessBusinessPurpose(text);

  // Try to extract establishment name (first few lines usually)
  const lines = text.split('\n').filter(line => line.trim().length > 0);
  if (lines.length > 0) {
    extracted.name = lines[0].trim();
  }

  return extracted;
}

function guessBusinessPurpose(text: string): BusinessPurpose {
  const lowerText = text.toLowerCase();

  // Check for gift-related keywords
  if (
    lowerText.includes('gift') ||
    lowerText.includes('お土産') ||
    lowerText.includes('贈り物') ||
    lowerText.includes('プレゼント')
  ) {
    return 'Small Gifts';
  }

  // Check for client-related keywords
  if (
    lowerText.includes('client') ||
    lowerText.includes('顧客') ||
    lowerText.includes('取引先') ||
    lowerText.includes('お客様')
  ) {
    return 'Client Meals & Entertainment';
  }

  // Default to networking
  return 'Networking Meals & Entertainment';
}
