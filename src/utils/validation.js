// ============================================
// Phone Number Validation
// ============================================

/**
 * Validates and formats phone number
 * Automatically adds +964 if missing
 */
export function validatePhone(phone) {
  if (!phone) return '';
  
  // Remove all spaces and special characters except +
  let cleaned = phone.trim().replace(/\s+/g, '');
  
  // If phone doesn't start with +964, add it
  if (!cleaned.startsWith('+964')) {
    // Remove leading + if exists
    if (cleaned.startsWith('+')) {
      cleaned = cleaned.substring(1);
    }
    // Remove leading 0 if exists
    if (cleaned.startsWith('0')) {
      cleaned = cleaned.substring(1);
    }
    // Add +964 prefix
    cleaned = '+964' + cleaned;
  }
  
  return cleaned;
}

/**
 * Validates name - removes dangerous characters
 */
export function validateName(name) {
  if (!name) return '';
  
  // Remove HTML tags and dangerous characters
  let cleaned = name.trim();
  
  // Remove script tags and dangerous patterns
  cleaned = cleaned.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
  cleaned = cleaned.replace(/[<>]/g, '');
  
  // Limit length
  if (cleaned.length > 100) {
    cleaned = cleaned.substring(0, 100);
  }
  
  return cleaned;
}

/**
 * Validates message text
 */
export function validateMessage(message) {
  if (!message) return '';
  
  let cleaned = message.trim();
  
  // Remove script tags
  cleaned = cleaned.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
  
  // Limit length
  if (cleaned.length > 1000) {
    cleaned = cleaned.substring(0, 1000);
  }
  
  return cleaned;
}

