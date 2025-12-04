// ============================================
// Security Functions - DOS Protection
// ============================================

// Rate limiting variables
let lastRequestTime = 0;
let requestCount = 0;
const MAX_REQUESTS_PER_SECOND = 5; // Maximum 5 requests per second
const TIME_WINDOW = 1000; // 1 second

/**
 * Checks if request should be allowed (rate limiting)
 * Prevents too many requests in short time (DOS protection)
 */
export function checkRateLimit() {
  const now = Date.now();
  
  // Reset counter if 1 second has passed
  if (now - lastRequestTime > TIME_WINDOW) {
    requestCount = 0;
    lastRequestTime = now;
  }
  
  // Check if limit exceeded
  if (requestCount >= MAX_REQUESTS_PER_SECOND) {
    return false; // Too many requests
  }
  
  requestCount++;
  return true; // Request allowed
}

/**
 * Sanitizes input to prevent XSS attacks
 */
export function sanitizeInput(input) {
  if (typeof input !== 'string') return input;
  
  // Remove dangerous HTML tags
  let sanitized = input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, ''); // Remove event handlers like onclick=
  
  return sanitized;
}

/**
 * Escapes HTML to prevent XSS
 */
export function escapeHtml(text) {
  if (typeof text !== 'string') return text;
  
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  
  return text.replace(/[&<>"']/g, m => map[m]);
}

