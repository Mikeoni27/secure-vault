const express = require('express');
const multer = require('multer');
const crypto = require('crypto');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Set up Multer to store files in memory (RAM) instead of the disk
// This is safer because the unencrypted file never touches the hard drive!
const upload = multer({ storage: multer.memoryStorage() });

// 1. ENCRYPTION ENDPOINT
app.post('/api/encrypt', upload.single('file'), (req, res) => {
  try {
    const file = req.file;
    const password = req.body.password;

    if (!file || !password) {
      return res.status(400).json({ error: 'File and password are required.' });
    }

    // 1. Generate a random salt and initialization vector (IV)
    const salt = crypto.randomBytes(16);
    const iv = crypto.randomBytes(12);

    // 2. Derive a strong 256-bit key from the user's password using scrypt
    const key = crypto.scryptSync(password, salt, 32);

    // 3. Create the cipher using AES-256-GCM
    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);

    // 4. Encrypt the file
    const encryptedBuffer = Buffer.concat([
      cipher.update(file.buffer),
      cipher.final()
    ]);

    // 5. Get the authentication tag (ensures file isn't modified later)
    const authTag = cipher.getAuthTag();

    // 6. Package the salt, iv, authTag, and encrypted data into one file
    const finalBuffer = Buffer.concat([salt, iv, authTag, encryptedBuffer]);

    // Send the file back to the user
    res.setHeader('Content-Disposition', `attachment; filename="${file.originalname}.enc"`);
    res.setHeader('Content-Type', 'application/octet-stream');
    res.send(finalBuffer);

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Encryption failed.' });
  }
});

// 2. DECRYPTION ENDPOINT
app.post('/api/decrypt', upload.single('file'), (req, res) => {
  try {
    const file = req.file;
    const password = req.body.password;

    if (!file || !password) {
      return res.status(400).json({ error: 'File and password are required.' });
    }

    const buffer = file.buffer;

    // 1. Extract the salt (16 bytes), iv (12 bytes), and authTag (16 bytes)
    const salt = buffer.subarray(0, 16);
    const iv = buffer.subarray(16, 28);
    const authTag = buffer.subarray(28, 44);
    const encryptedData = buffer.subarray(44);

    // 2. Re-derive the key using the extracted salt
    const key = crypto.scryptSync(password, salt, 32);

    // 3. Create the decipher
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAuthTag(authTag);

    // 4. Decrypt the file. If the password is wrong, or the file was tampered with, this throws an error.
    const decryptedBuffer = Buffer.concat([
      decipher.update(encryptedData),
      decipher.final()
    ]);

    // Send the original file back
    const originalName = file.originalname.replace('.enc', '');
    res.setHeader('Content-Disposition', `attachment; filename="${originalName}"`);
    res.setHeader('Content-Type', 'application/octet-stream');
    res.send(decryptedBuffer);

  } catch (error) {
    console.error(error);
    res.status(401).json({ error: 'Decryption failed. Incorrect password or tampered file.' });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`🔒 Secure Vault Backend running on http://localhost:${PORT}`);
});