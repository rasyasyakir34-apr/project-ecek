// Import library yang dibutuhin
const express = require('express');
const cors = require('cors');
require('dotenv').config();

// Bikin aplikasi Express
const app = express();
const PORT = process.env.PORT || 5000;

// Middleware - ini biar bisa terima data JSON
app.use(cors());
app.use(express.json());



// Route pertama - ini endpoint API sederhana
app.get('/api/hello', (req, res) => {
  res.json({ 
    message: 'Halo dari Backend!',
    timestamp: new Date().toISOString()
  });
});

// Route untuk get data users (contoh)
app.get('/api/users', (req, res) => {
  const users = [
    { id: 1, name: 'Budi', email: 'budi@email.com' },
    { id: 2, name: 'Siti', email: 'siti@email.com' },
    { id: 3, name: 'Andi', email: 'andi@email.com' }
  ];
  res.json(users);
});

// Route untuk create data (POST)
app.post('/api/users', (req, res) => {
  const newUser = req.body;
  console.log('Data user baru:', newUser);
  res.json({ 
    success: true, 
    message: 'User berhasil ditambahkan!',
    data: newUser 
  });
});

// Jalanin server
app.listen(PORT, () => {
  console.log(`🚀 Server jalan di http://localhost:${PORT}`);
});