// ============================================
// OTP (One-Time Password) Functions
// ============================================

// Store OTPs temporarily (phone -> OTP)
const otpStorage = {};

// OTP expires after 5 minutes
const OTP_EXPIRY_TIME = 5 * 60 * 1000; // 5 minutes in milliseconds

/**
 * Generate a random 6-digit OTP
 */
export function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Send OTP to phone number
 */
export function sendOTP(phone, otp) {
  // Store OTP with timestamp
  otpStorage[phone] = {
    code: otp,
    timestamp: Date.now()
  };

  // Create OTP message
  const message = `Your verification code is: ${otp}. Valid for 5 minutes.`;

  // Send via UltraMsg API
  const myHeaders = new Headers();
  myHeaders.append("Content-Type", "application/x-www-form-urlencoded");

  const urlencoded = new URLSearchParams();
  urlencoded.append("token", "8kj4meso8qz513lj");
  urlencoded.append("to", phone);
  urlencoded.append("body", message);

  const requestOptions = {
    method: 'POST',
    headers: myHeaders,
    body: urlencoded,
    redirect: 'follow'
  };

  return fetch("https://api.ultramsg.com/instance148630/messages/chat", requestOptions)
    .then(response => response.text())
    .then(result => {
      console.log('OTP sent:', result);
      return true;
    })
    .catch(error => {
      console.log('Error sending OTP:', error);
      return false;
    });
}

/**
 * Verify OTP
 */
export function verifyOTP(phone, userEnteredOTP) {
  const storedOTP = otpStorage[phone];

  // Check if OTP exists
  if (!storedOTP) {
    return { valid: false, message: 'No OTP found. Please request a new one.' };
  }

  // Check if OTP expired
  const now = Date.now();
  if (now - storedOTP.timestamp > OTP_EXPIRY_TIME) {
    delete otpStorage[phone]; // Remove expired OTP
    return { valid: false, message: 'OTP expired. Please request a new one.' };
  }

  // Check if OTP matches
  if (storedOTP.code !== userEnteredOTP.trim()) {
    return { valid: false, message: 'Invalid OTP. Please try again.' };
  }

  // OTP is valid - remove it from storage
  delete otpStorage[phone];
  return { valid: true, message: 'OTP verified successfully!' };
}

/**
 * Clear expired OTPs (cleanup function)
 */
export function clearExpiredOTPs() {
  const now = Date.now();
  for (const phone in otpStorage) {
    if (now - otpStorage[phone].timestamp > OTP_EXPIRY_TIME) {
      delete otpStorage[phone];
    }
  }
}

