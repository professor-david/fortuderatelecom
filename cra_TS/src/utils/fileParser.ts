/**
 * Utility functions for parsing CSV and Excel files
 */
import * as XLSX from 'xlsx';

export interface ParsedCardData {
  pin: string;
  serial?: string;
  network?: string;
  planId?: string;
  planName?: string;
}

/**
 * Parse CSV file content
 * Expected format: PIN,Serial (optional),Network (optional),PlanID (optional)
 * Supports headers: pin, pin_no, serial, serial_no, network, plan_id, etc.
 */
export const parseCSV = (content: string): ParsedCardData[] => {
  const lines = content.split('\n').filter(line => line.trim() !== '');
  if (lines.length === 0) return [];

  let startIndex = 0;
  let pinIndex = 0;
  let serialIndex = 1;
  let networkIndex = -1;
  let planIdIndex = -1;

  // Check if first line is header and detect column positions
  const firstLine = lines[0].toLowerCase();
  if (firstLine.includes('pin') || firstLine.includes('serial') || firstLine.includes('sqno')) {
    // This is a header row, parse it to find column positions
    const headers = parseCSVLine(lines[0]);
    headers.forEach((header, index) => {
      const headerLower = header.toLowerCase().trim();
      if (headerLower.includes('pin') && !headerLower.includes('serial')) {
        pinIndex = index;
      } else if (headerLower.includes('serial')) {
        serialIndex = index;
      } else if (headerLower.includes('network')) {
        networkIndex = index;
      } else if (headerLower.includes('plan') && (headerLower.includes('id') || headerLower.includes('_id'))) {
        planIdIndex = index;
      }
    });
    startIndex = 1; // Skip header row
  }
  
  const parsed: ParsedCardData[] = [];
  
  for (let i = startIndex; i < lines.length; i++) {
    const line = lines[i].trim();
    
    if (line) {
      // Handle CSV parsing (handles quoted values)
      const values = parseCSVLine(line);
      
      if (values.length > 0) {
        const cardData: ParsedCardData = {
          pin: values[pinIndex]?.trim() || '',
        };

        if (serialIndex >= 0 && values.length > serialIndex && values[serialIndex]) {
          cardData.serial = values[serialIndex].trim();
        }
        if (networkIndex >= 0 && values.length > networkIndex && values[networkIndex]) {
          cardData.network = values[networkIndex].trim().toUpperCase();
        }
        if (planIdIndex >= 0 && values.length > planIdIndex && values[planIdIndex]) {
          cardData.planId = values[planIdIndex].trim();
        }

        // Only add if PIN is present
        if (cardData.pin) {
          parsed.push(cardData);
        }
      }
    }
  }

  return parsed;
};

/**
 * Parse a single CSV line handling quoted values
 */
const parseCSVLine = (line: string): string[] => {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    const nextChar = line[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        // Escaped quote
        current += '"';
        i++; // Skip next quote
      } else {
        // Toggle quote state
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      // End of field
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }

  // Add last field
  result.push(current);

  return result;
};

/**
 * Parse Excel file (XLSX)
 */
export const parseExcel = async (file: File): Promise<ParsedCardData[]> => {
  // If it's a CSV file, use CSV parser
  if (file.name.endsWith('.csv')) {
    const text = await readFileAsText(file);
    return parseCSV(text);
  }

  // Read Excel file as ArrayBuffer
  const arrayBuffer = await readFileAsArrayBuffer(file);
  
  // Parse workbook
  const workbook = XLSX.read(arrayBuffer, { type: 'array' });
  
  // Get first sheet
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) {
    throw new Error('Excel file has no sheets');
  }
  
  const worksheet = workbook.Sheets[firstSheetName];
  
  // Convert to JSON (array of objects)
  const jsonData = XLSX.utils.sheet_to_json(worksheet, { 
    header: 1, // Use array format [row][col]
    defval: '', // Default value for empty cells
    raw: false // Convert numbers to strings
  }) as any[][];

  if (jsonData.length === 0) {
    return [];
  }

  // Find column indices based on headers (first row)
  let pinIndex = 0;
  let serialIndex = 1;
  let networkIndex = -1;
  let planIdIndex = -1;
  let startRowIndex = 0;

  // Check if first row contains headers
  const firstRow = jsonData[0];
  if (firstRow && firstRow.length > 0) {
    const firstRowLower = firstRow.map((cell: any) => String(cell || '').toLowerCase());
    
    // Check if this looks like a header row
    if (firstRowLower.some((cell: string) => 
      cell.includes('pin') || cell.includes('serial') || cell.includes('sqno')
    )) {
      firstRow.forEach((header: any, index: number) => {
        const headerLower = String(header || '').toLowerCase().trim();
        if (headerLower.includes('pin') && !headerLower.includes('serial')) {
          pinIndex = index;
        } else if (headerLower.includes('serial')) {
          serialIndex = index;
        } else if (headerLower.includes('network')) {
          networkIndex = index;
        } else if (headerLower.includes('plan') && (headerLower.includes('id') || headerLower.includes('_id'))) {
          planIdIndex = index;
        }
      });
      startRowIndex = 1; // Skip header row
    }
  }

  // Parse data rows
  const parsed: ParsedCardData[] = [];

  for (let i = startRowIndex; i < jsonData.length; i++) {
    const row = jsonData[i];
    
    if (row && row.length > 0) {
      const pin = String(row[pinIndex] || '').trim();
      
      // Only process rows with PIN
      if (pin) {
        const cardData: ParsedCardData = {
          pin: pin,
        };

        if (serialIndex >= 0 && row.length > serialIndex && row[serialIndex]) {
          cardData.serial = String(row[serialIndex]).trim();
        }
        if (networkIndex >= 0 && row.length > networkIndex && row[networkIndex]) {
          cardData.network = String(row[networkIndex]).trim().toUpperCase();
        }
        if (planIdIndex >= 0 && row.length > planIdIndex && row[planIdIndex]) {
          cardData.planId = String(row[planIdIndex]).trim();
        }

        parsed.push(cardData);
      }
    }
  }

  return parsed;
};

/**
 * Validate parsed card data
 */
export const validateParsedCards = (
  cards: ParsedCardData[],
  requiredFields: string[] = ['pin']
): { valid: ParsedCardData[]; invalid: Array<{ data: ParsedCardData; errors: string[] }> } => {
  const valid: ParsedCardData[] = [];
  const invalid: Array<{ data: ParsedCardData; errors: string[] }> = [];

  cards.forEach((card, index) => {
    const errors: string[] = [];

    if (requiredFields.includes('pin') && !card.pin) {
      errors.push('PIN is required');
    }

    // Only validate PIN length if it's provided and seems too short (less than 8 chars)
    // Some PINs might be shorter, so we'll be lenient
    if (card.pin && card.pin.trim().length > 0 && card.pin.trim().length < 8) {
      errors.push(`PIN appears to be too short (${card.pin.length} characters, expected at least 8)`);
    }

    if (errors.length === 0) {
      valid.push(card);
    } else {
      invalid.push({ data: card, errors });
    }
  });

  return { valid, invalid };
};

/**
 * Read file as text
 */
export const readFileAsText = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      resolve(text);
    };
    reader.onerror = (e) => {
      reject(new Error('Failed to read file'));
    };
    reader.readAsText(file);
  });
};

/**
 * Read file as array buffer (for Excel files)
 */
export const readFileAsArrayBuffer = (file: File): Promise<ArrayBuffer> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const buffer = e.target?.result as ArrayBuffer;
      resolve(buffer);
    };
    reader.onerror = (e) => {
      reject(new Error('Failed to read file'));
    };
    reader.readAsArrayBuffer(file);
  });
};

