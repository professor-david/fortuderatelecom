/**
 * Normalize search queries so Nigerian phone numbers match regardless of
 * how they were stored (0806…, 234806…, or 806…).
 *
 * SQL LIKE is substring-based, so searching the last 10 significant digits
 * matches all common storage formats.
 */
export function normalizeSearchQuery(query: string): string {
  const trimmed = (query || '').trim();
  if (!trimmed) return '';

  const digits = trimmed.replace(/\D/g, '');

  // Likely a phone number (local 10–11, or with 234 country code)
  if (/^\+?\d[\d\s\-()]*$/.test(trimmed) && digits.length >= 10 && digits.length <= 14) {
    return digits.slice(-10);
  }

  return trimmed;
}

export default normalizeSearchQuery;
