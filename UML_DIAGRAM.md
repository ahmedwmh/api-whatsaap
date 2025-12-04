# UML Diagram - User Management & Messaging App

## System Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER INTERFACE                          │
│                      (index.html + style.css)                    │
└────────────────────────────┬────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      MAIN APPLICATION                           │
│                         (main.js)                               │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  CRUD Operations                                         │  │
│  │  - getAllUsers()                                         │  │
│  │  - addUser()                                             │  │
│  │  - updateUser()                                           │  │
│  │  - deleteUser()                                           │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Display & Filter                                        │  │
│  │  - displayUsers()                                        │  │
│  │  - searchUsers()                                         │  │
│  │  - sortUsers()                                           │  │
│  │  - applyFiltersAndSort()                                 │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Messaging                                               │  │
│  │  - sendMessage()                                         │  │
│  │  - sendBulkMessage()                                     │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  OTP Flow                                                │  │
│  │  - Send OTP (Step 1)                                     │  │
│  │  - Verify OTP (Step 2)                                  │  │
│  │  - Resend OTP                                            │  │
│  └──────────────────────────────────────────────────────────┘  │
└────────────┬───────────────────────────────┬───────────────────┘
             │                               │
             ▼                               ▼
┌──────────────────────────┐    ┌──────────────────────────────┐
│   UTILITY MODULES        │    │      EXTERNAL APIs           │
│                          │    │                              │
│  ┌────────────────────┐  │    │  ┌────────────────────────┐ │
│  │ validation.js      │  │    │  │  JSON Server API       │ │
│  │ - validatePhone()  │  │    │  │  (localhost:3000)      │ │
│  │ - validateName()   │  │    │  │  - GET /users           │ │
│  │ - validateMessage()│ │    │  │  - POST /users           │ │
│  └────────────────────┘  │    │  │  - PUT /users/:id       │ │
│                          │    │  │  - DELETE /users/:id     │ │
│  ┌────────────────────┐  │    │  └────────────────────────┘ │
│  │ security.js        │  │    │                              │
│  │ - checkRateLimit() │  │    │  ┌────────────────────────┐ │
│  │ - escapeHtml()     │  │    │  │  UltraMsg API          │ │
│  │ - sanitizeInput()   │  │    │  │  (WhatsApp Messages)   │ │
│  └────────────────────┘  │    │  │  - Send OTP            │ │
│                          │    │  │  - Send Messages        │ │
│  ┌────────────────────┐  │    │  │  - Bulk Messages       │ │
│  │ otp.js             │  │    │  └────────────────────────┘ │
│  │ - generateOTP()    │  │    │                              │
│  │ - sendOTP()        │  │    └──────────────────────────────┘
│  │ - verifyOTP()      │  │
│  └────────────────────┘  │
└──────────────────────────┘
```

## Data Flow Diagram

### Add User with OTP Flow

```
┌─────────┐
│  User   │
└────┬────┘
     │
     │ 1. Enter Name & Phone
     ▼
┌─────────────────────┐
│  Add User Form      │
│  (index.html)       │
└────┬────────────────┘
     │
     │ 2. Submit Form
     ▼
┌─────────────────────┐
│  main.js           │
│  - validatePhone() │
│  - validateName()  │
│  - checkRateLimit()│
└────┬────────────────┘
     │
     │ 3. Generate OTP
     ▼
┌─────────────────────┐
│  otp.js             │
│  - generateOTP()   │
└────┬────────────────┘
     │
     │ 4. Send OTP
     ▼
┌─────────────────────┐
│  UltraMsg API       │
│  (WhatsApp)         │
└────┬────────────────┘
     │
     │ 5. OTP Sent to Phone
     ▼
┌─────────────────────┐
│  User Receives OTP  │
└────┬────────────────┘
     │
     │ 6. Enter OTP
     ▼
┌─────────────────────┐
│  main.js           │
│  - verifyOTP()     │
└────┬────────────────┘
     │
     │ 7. OTP Verified
     ▼
┌─────────────────────┐
│  main.js           │
│  - addUser()        │
└────┬────────────────┘
     │
     │ 8. POST Request
     ▼
┌─────────────────────┐
│  JSON Server API    │
│  POST /users        │
└────┬────────────────┘
     │
     │ 9. User Added
     ▼
┌─────────────────────┐
│  displayUsers()    │
│  (Refresh List)     │
└─────────────────────┘
```

## Class Diagram (Module Structure)

```
┌─────────────────────────────────────────────────────────────┐
│                        main.js                               │
│                                                              │
│  + API_URL: string                                          │
│  + allUsers: Array                                          │
│  + currentSearchTerm: string                                │
│  + pendingUser: Object                                       │
│                                                              │
│  + getAllUsers(): Promise                                    │
│  + displayUsers(usersToShow): void                          │
│  + addUser(name, phone): Promise                            │
│  + updateUser(id, name, phone): Promise                     │
│  + deleteUser(id): Promise                                  │
│  + editUser(id): void                                       │
│  + sendMessage(phone): void                                 │
│  + sendBulkMessage(message): void                           │
│  + searchUsers(searchTerm): void                           │
│  + sortUsers(users, sortBy): Array                          │
│  + applyFiltersAndSort(): void                              │
│  + toggleBulkForm(): void                                    │
└─────────────────────────────────────────────────────────────┘
                              │
                              │ imports
                              │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
        ▼                     ▼                     ▼
┌───────────────┐   ┌───────────────┐   ┌───────────────┐
│ validation.js│   │  security.js  │   │    otp.js    │
│              │   │               │   │              │
│ +validatePhone│  │ +checkRateLimit│  │ +generateOTP │
│ +validateName │  │ +escapeHtml   │  │ +sendOTP     │
│ +validateMsg  │  │ +sanitizeInput│  │ +verifyOTP   │
└───────────────┘   └───────────────┘   └───────────────┘
```

## Sequence Diagram - Add User with OTP

```
User    Form    main.js    otp.js    UltraMsg    JSON Server
 │        │        │         │          │            │
 │        │        │         │          │            │
 │──1. Submit Form──>│         │          │            │
 │        │        │         │          │            │
 │        │   2. Validate──>│          │            │
 │        │        │         │          │            │
 │        │   3. Generate OTP──>│          │            │
 │        │        │         │          │            │
 │        │   4. Send OTP───────>│          │            │
 │        │        │         │          │            │
 │        │        │         │──5. Send──>│            │
 │        │        │         │          │            │
 │<──6. Show OTP Input───────│          │            │
 │        │        │         │          │            │
 │──7. Enter OTP──>│         │          │            │
 │        │        │         │          │            │
 │        │   8. Verify OTP──>│          │            │
 │        │        │         │          │            │
 │        │<──9. Valid───────│          │            │
 │        │        │         │          │            │
 │        │  10. Add User──────────────────────────>│
 │        │        │         │          │            │
 │        │        │         │          │<──11. Save──│
 │        │        │         │          │            │
 │<──12. Success───────│         │          │            │
 │        │        │         │          │            │
 │        │  13. Refresh List────────────────────────>│
 │        │        │         │          │            │
 │<──14. Updated List─────────────────────────────────│
```

## Component Diagram

```
┌──────────────────────────────────────────────────────────────┐
│                    Frontend Application                       │
│                                                              │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  Presentation Layer (HTML/CSS)                        │ │
│  │  - index.html                                          │ │
│  │  - style.css                                           │ │
│  └────────────────────────────────────────────────────────┘ │
│                          │                                   │
│                          ▼                                   │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  Application Logic (JavaScript)                        │ │
│  │  - main.js (Main Controller)                           │ │
│  │  - Event Handlers                                      │ │
│  │  - State Management                                    │ │
│  └────────────────────────────────────────────────────────┘ │
│                          │                                   │
│                          ▼                                   │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  Utility Layer (Modules)                               │ │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐│ │
│  │  │ validation.js│  │ security.js  │  │   otp.js    ││ │
│  │  └──────────────┘  └──────────────┘  └──────────────┘│ │
│  └────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────┘
                          │
                          │ HTTP Requests
                          │
        ┌─────────────────┴─────────────────┐
        │                                   │
        ▼                                   ▼
┌───────────────┐                  ┌───────────────┐
│ JSON Server  │                  │  UltraMsg API │
│ (Fake API)   │                  │  (WhatsApp)   │
│              │                  │               │
│ - CRUD Ops   │                  │ - Send OTP    │
│ - Data Store │                  │ - Send Msg    │
└───────────────┘                  └───────────────┘
```

## State Diagram - User Addition Process

```
[Start]
  │
  ▼
[Enter Name & Phone]
  │
  ▼
[Validate Input]
  │
  ├─ Invalid ──> [Show Error] ──> [Enter Name & Phone]
  │
  └─ Valid
      │
      ▼
[Generate OTP]
  │
  ▼
[Send OTP via WhatsApp]
  │
  ├─ Failed ──> [Show Error] ──> [Enter Name & Phone]
  │
  └─ Success
      │
      ▼
[Show OTP Input Field]
  │
  ▼
[User Enters OTP]
  │
  ▼
[Verify OTP]
  │
  ├─ Invalid ──> [Show Error] ──> [User Enters OTP]
  │                                    │
  │                                    └─> [Resend OTP] ──> [Send OTP via WhatsApp]
  │
  └─ Valid
      │
      ▼
[Add User to Database]
  │
  ├─ Failed ──> [Show Error] ──> [User Enters OTP]
  │
  └─ Success
      │
      ▼
[Refresh User List]
  │
  ▼
[Show Success Message]
  │
  ▼
[End]
```

## Database Schema

```
┌─────────────────┐
│     users       │
├─────────────────┤
│ id (PK)         │
│ name            │
│ phone           │
└─────────────────┘
```

## Security Flow

```
User Input
    │
    ▼
┌─────────────────┐
│ Rate Limiting   │
│ (security.js)   │
└────┬────────────┘
     │
     ├─ Exceeded ──> [Block Request]
     │
     └─ Allowed
         │
         ▼
┌─────────────────┐
│ Input Validation│
│ (validation.js)│
└────┬────────────┘
     │
     ▼
┌─────────────────┐
│ HTML Escaping   │
│ (security.js)   │
└────┬────────────┘
     │
     ▼
┌─────────────────┐
│ Sanitization    │
│ (security.js)   │
└────┬────────────┘
     │
     ▼
[Process Request]
```

---

## Notes

- **Main.js**: Central controller managing all application logic
- **Utils Modules**: Reusable functions organized by purpose
- **External APIs**: JSON Server for data, UltraMsg for messaging
- **Security**: Multiple layers of protection (rate limiting, validation, sanitization)
- **OTP Flow**: Two-step verification process for user registration
- **State Management**: Simple in-memory storage for users and OTP codes

