import * as FileSystem from 'expo-file-system';
import { Receipt, BusinessPurpose } from '../types/Receipt';

// Claude API configuration
// INSTRUCTIONS: Copy this file to ocr.ts and add your API key below
const ANTHROPIC_API_KEY = ''; // TODO: Add your Anthropic API key from https://console.anthropic.com/
const CLAUDE_API_URL = 'https://api.anthropic.com/v1/messages';
const CLAUDE_MODEL = 'claude-3-5-sonnet-20241022'; // Latest model with vision

export interface OCRResult {
  fullText: string;
  extractedData: Partial<Receipt>;
}

export async function performOCR(imageUri: string): Promise<OCRResult> {
  try {
    // Read image as base64
    const base64Image = await FileSystem.readAsStringAsync(imageUri, {
      encoding: FileSystem.EncodingType.Base64,
    });

    // Determine image type from URI
    let mediaType = 'image/jpeg';
    if (imageUri.toLowerCase().endsWith('.png')) {
      mediaType = 'image/png';
    } else if (imageUri.toLowerCase().endsWith('.webp')) {
      mediaType = 'image/webp';
    } else if (imageUri.toLowerCase().endsWith('.gif')) {
      mediaType = 'image/gif';
    }

    // Call Claude API with vision
    const response = await fetch(CLAUDE_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: CLAUDE_MODEL,
        max_tokens: 1024,
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'image',
                source: {
                  type: 'base64',
                  media_type: mediaType,
                  data: base64Image,
                },
              },
              {
                type: 'text',
                text: `Analyze this Japanese receipt/invoice image and extract the following information. Return ONLY a valid JSON object with these exact fields (use null for missing data):

{
  "date": "YYYY-MM-DD format",
  "time": "HHMM in 24-hour format (e.g., 1430 for 2:30 PM)",
  "address": "full address if visible",
  "name": "name of restaurant, shop, or transportation method",
  "pax": number of people (integer, default to 1 if not found),
  "totalPaid": total amount paid as a number (no currency symbols or commas),
  "taxRate": 8 or 10 (the tax rate percentage),
  "businessPurpose": one of exactly: "Networking Meals & Entertainment", "Client Meals & Entertainment", or "Small Gifts",
  "notes": "any additional relevant information from the receipt"
}

For businessPurpose, analyze the type of establishment and context:
- "Small Gifts" if it's a gift shop, souvenir store, or mentions gifts
- "Client Meals & Entertainment" if it mentions clients, business meetings, or formal dining
- "Networking Meals & Entertainment" as default for general restaurants/meals

Important:
- Return ONLY the JSON object, no markdown formatting, no explanations
- Use null for any field you cannot determine
- Ensure totalPaid is a number without currency symbols
- Ensure date is in YYYY-MM-DD format
- Ensure time is 4 digits in HHMM format (24-hour)`,
              },
            ],
          },
        ],
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('Claude API Error:', errorData);
      throw new Error(`Claude API error: ${response.status}`);
    }

    const result = await response.json();
    const content = result.content?.[0]?.text || '';

    // Extract JSON from the response
    let extractedData: Partial<Receipt> = {};
    let fullText = content;

    try {
      // Try to parse the response as JSON
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsedData = JSON.parse(jsonMatch[0]);

        // Map the parsed data to our Receipt type
        extractedData = {
          date: parsedData.date || undefined,
          time: parsedData.time || undefined,
          address: parsedData.address || '',
          name: parsedData.name || '',
          pax: parsedData.pax || 1,
          totalPaid: parsedData.totalPaid || undefined,
          taxRate: parsedData.taxRate === 8 || parsedData.taxRate === 10
            ? parsedData.taxRate
            : undefined,
          businessPurpose: isValidBusinessPurpose(parsedData.businessPurpose)
            ? parsedData.businessPurpose
            : 'Networking Meals & Entertainment',
          notes: parsedData.notes || '',
        };
      }
    } catch (parseError) {
      console.error('Error parsing Claude response:', parseError);
      // If parsing fails, return empty extracted data
    }

    return {
      fullText,
      extractedData,
    };
  } catch (error) {
    console.error('OCR Error:', error);
    throw new Error('Failed to perform OCR with Claude API');
  }
}

function isValidBusinessPurpose(value: any): value is BusinessPurpose {
  return (
    value === 'Networking Meals & Entertainment' ||
    value === 'Client Meals & Entertainment' ||
    value === 'Small Gifts'
  );
}
