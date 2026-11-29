import { useState } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [file, setFile] = useState(null);
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState('encrypt'); // 'encrypt' or 'decrypt'
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleProcess = async () => {
    if (!file || !password) {
      setStatus('Please select a file and enter a password.');
      return;
    }

    setLoading(true);
    setStatus('Processing...');
    
    const formData = new FormData();
    formData.append('file', file);
    formData.append('password', password);

    try {
      const endpoint = mode === 'encrypt' ? '/api/encrypt' : '/api/decrypt';
      const response = await axios.post(`https://secure-vault-2y1g.onrender.com${endpoint}`, formData, {
        responseType: 'blob', // Important for downloading files
      });

      // Create a download link for the returned file
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      
      const downloadName = mode === 'encrypt' 
        ? `${file.name}.enc` 
        : file.name.replace('.enc', '');
        
      link.setAttribute('download', downloadName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      setStatus(`Success! File ${mode}ed and downloaded.`);
      setFile(null);
      setPassword('');
      document.getElementById('fileInput').value = '';
    } catch (error) {
      setStatus('Error processing file. Wrong password or invalid file.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <h1>🔒 Secure Vault</h1>
      <p className="subtitle">AES-256-GCM File Encryption</p>

      <div className="toggle">
        <button 
          className={mode === 'encrypt' ? 'active' : ''} 
          onClick={() => { setMode('encrypt'); setStatus(''); }}
        >
          Encrypt
        </button>
        <button 
          className={mode === 'decrypt' ? 'active' : ''} 
          onClick={() => { setMode('decrypt'); setStatus(''); }}
        >
          Decrypt
        </button>
      </div>

      <div className="card">
        <input 
          id="fileInput"
          type="file" 
          onChange={handleFileChange} 
          accept={mode === 'decrypt' ? '.enc' : '*'}
        />
        
        <input 
          type="password" 
          placeholder="Enter strong password" 
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button 
          onClick={handleProcess} 
          disabled={loading}
          className="process-btn"
        >
          {loading ? 'Processing...' : `${mode === 'encrypt' ? 'Encrypt' : 'Decrypt'} File`}
        </button>
      </div>

      {status && <p className="status">{status}</p>}
    </div>
  );
}

export default App;