/**
 * Sanitizes input strings to protect against XSS by escaping HTML special characters.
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

/**
 * Validates CPF check digits.
 */
export function isValidCpf(value: string): boolean {
  if (!value) return false;
  
  const cleanCpf = value.replace(/\D/g, "");
  if (cleanCpf.length !== 11 || /^(\d)\1{10}$/.test(cleanCpf)) {
    return false;
  }
  
  const cpfDigits = cleanCpf.split("").map(Number);
  
  let sum = cpfDigits.slice(0, 9).reduce((total, digit, index) => total + digit * (10 - index), 0);
  let digit = (sum * 10) % 11;
  if (digit === 10 || digit === 11) digit = 0;
  if (digit !== cpfDigits[9]) return false;
  
  sum = cpfDigits.slice(0, 10).reduce((total, digit, index) => total + digit * (11 - index), 0);
  digit = (sum * 10) % 11;
  if (digit === 10 || digit === 11) digit = 0;
  
  return digit === cpfDigits[10];
}
