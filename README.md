# 🔒 Secure Vault: AES-256 File Encryption

A full-stack web application that allows users to securely encrypt and decrypt files locally using the AES-256-GCM standard.

## 🛡️ Security Architecture
- **Encryption Standard:** AES-256-GCM (Galois/Counter Mode), which provides both confidentiality and data integrity.
- **Key Derivation:** Uses Node.js `crypto.scryptSync` to derive a 256-bit key from the user's password with a unique salt, defending against rainbow table attacks.
- **In-Memory Processing:** Uses `multer.memoryStorage()`. Files are never written to the server's disk in plaintext. They exist only in RAM during the encryption process.
- **No Database:** Zero-knowledge architecture. The server does not store the password, the salt, or the file.

## 💻 Tech Stack
- **Frontend:** React, Vite, Axios
- **Backend:** Node.js, Express, Multer, Crypto (Native)

## 🚀 Running Locally
1. Clone the repo
2. Start the backend:
   ```bash
   cd secure-vault-backend
   npm install
   node server.js