# Secure Contact Form System

A comprehensive MERN stack application implementing enterprise-grade security features including multi-factor authentication, encryption, digital signatures, access control, and more.

## 🔒 Security Features Implemented

### 1. Authentication (NIST SP 800-63-2 Compliant)
- **Single-Factor Authentication:** Username/password-based login
- **Multi-Factor Authentication (MFA):** Email-based OTP verification
- **Account Lockout:** After 5 failed login attempts (15-minute lockout)
- **Password Requirements:** Minimum 8 characters (NIST guidelines)

### 2. Authorization & Access Control
- **Access Control Model:** Role-Based Access Control (RBAC)
- **Subjects:** Admin, Manager, User
- **Objects:** Contacts, Users, Settings
- **Permissions:** Create, Read, Update, Delete, Manage
- **Implementation:** Middleware-based enforcement with Access Control List (ACL)

### 3. Encryption
- **Symmetric Encryption:** AES-256-CBC for message encryption
- **Key Exchange:** Server-generated encryption keys
- **Initialization Vector (IV):** Unique IV for each encrypted message
- **Hybrid Approach:** Capability for RSA + AES hybrid encryption

### 4. Hashing & Digital Signatures
- **Password Hashing:** Bcrypt with individual salts (12 rounds)
- **Salt Generation:** Cryptographically secure random salts
- **Message Integrity:** SHA-256 hashing
- **Digital Signatures:** HMAC-SHA256 for message authentication
- **Verification:** Automatic signature validation on message retrieval

### 5. Encoding
- **Base64 Encoding:** For data transmission
- **QR Code Generation:** Contact metadata encoding
- **URL-Safe Encoding:** For token transmission
- **Hex Encoding:** For cryptographic data

## 📋 Prerequisites

- Node.js (v16 or higher)
- MongoDB (v5 or higher)
- npm or yarn

## 🚀 Installation

### Backend Setup

1. Navigate to server directory:
```bash