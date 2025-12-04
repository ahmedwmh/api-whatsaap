# User Management & Messaging App

A simple CRUD application with WhatsApp messaging functionality using UltraMsg API.

## Features

- ✅ Create, Read, Update, Delete users
- ✅ **OTP Verification** - Verify phone numbers before adding users
- ✅ Send individual messages to users
- ✅ Send bulk messages to all users
- ✅ Search and filter users
- ✅ Sort users by name
- ✅ Auto-format phone numbers (+964 prefix)
- ✅ Input validation and sanitization
- ✅ DOS protection (rate limiting)
- ✅ XSS protection (HTML escaping)
- ✅ Simple and clean design
- ✅ Beginner-friendly code with modular structure

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Start JSON Server (Fake API)

Open a terminal and run:

```bash
npm run server
```

This will start the API server on `http://localhost:3000`

### 3. Start Development Server

Open another terminal and run:

```bash
npm run dev
```

This will start the web app (usually on `http://localhost:5173`)

### 4. Open in Browser

Visit `http://localhost:5173` in your browser

## How to Use

1. **Add a User with OTP Verification**:
   - Fill in the name and phone number (phone will auto-format with +964)
   - Click "Send OTP & Add User"
   - System sends 6-digit OTP code to the phone via WhatsApp
   - Enter the OTP code in the input field
   - Click "Verify & Add User" to complete registration
   - If code is wrong, click "Resend OTP" to get a new code
2. **Search Users**: Type in the search box to filter users by name or phone
3. **Sort Users**: Use the dropdown to sort users by name (A-Z or Z-A)
4. **Send Message**: Click "Send Message" button next to any user
5. **Edit User**: Click "Edit" button to update user information
6. **Delete User**: Click "Delete" button to remove a user
7. **Bulk Message**: Click "Send Bulk Message" button to show form, enter message, then click "Send to All Users"

## API Configuration

The app uses UltraMsg API for sending WhatsApp messages. Configuration is in `src/main.js`:

- Token: `8kj4meso8qz513lj`
- Instance: `instance148630`

## Project Structure

```
api-vite/
├── db.json                    # Fake database (JSON Server)
├── index.html                 # Main HTML file
├── src/
│   ├── main.js               # Main application logic
│   ├── style.css             # Styling
│   └── utils/
│       ├── validation.js     # Input validation functions
│       ├── security.js       # Security functions (DOS, XSS protection)
│       └── otp.js            # OTP generation and verification
├── BEGINNER_GUIDE.md         # Step-by-step tutorial
└── package.json              # Dependencies and scripts
```

## Security Features

- **OTP Verification**: Phone numbers verified via 6-digit code before adding users
- **Phone Validation**: Automatically adds +964 prefix if missing
- **Input Sanitization**: Removes dangerous HTML/script tags
- **XSS Protection**: Escapes HTML to prevent cross-site scripting
- **DOS Protection**: Rate limiting (max 5 requests per second)
- **Input Length Limits**: Prevents extremely long inputs
- **OTP Expiry**: OTP codes expire after 5 minutes for security

## Learning Resources

Check out `BEGINNER_GUIDE.md` for a detailed step-by-step tutorial on how to build this project from scratch!

## Technologies Used

- **Vite** - Development server
- **JSON Server** - Fake REST API
- **Vanilla JavaScript** - No frameworks, just pure JS
- **UltraMsg API** - WhatsApp messaging service

