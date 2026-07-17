/**
 * Sanitizes input strings in the frontend to protect against XSS by escaping HTML special characters.
 */
export function sanitizeInput(value: string): string {
  if (!value) return value;
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;")
    .replace(/\//g, "&#x2F;");
}
