const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Koneksi ke MySQL
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',        // default XAMPP
  password: '',        // default XAMPP kosong
  database: 'bansos_app'
});

// Test koneksi database
db.connect((err) => {
  if (err) {
    console.error('❌ Gagal koneksi ke database:', err);
    return;
  }
  console.log('✅ Berhasil koneksi ke MySQL database!');
});

// ============ ENDPOINT CEK BANSOS ============
app.post('/api/cek-bansos', (req, res) => {
  const { nik } = req.body;
  
  const query = 'SELECT * FROM penerima_bansos WHERE nik = ?';
  
  db.query(query, [nik], (err, results) => {
    if (err) {
      return res.status(500).json({ 
        success: false, 
        message: 'Error database' 
      });
    }
    
    if (results.length > 0) {
      res.json({ 
        success: true, 
        message: 'Data ditemukan!',
        data: results[0]
      });
    } else {
      res.json({ 
        success: false, 
        message: 'NIK tidak terdaftar sebagai penerima bansos' 
      });
    }
  });
});

// ============ ENDPOINT DAFTAR BANSOS BARU ============
app.post('/api/daftar-bansos', (req, res) => {
  const { nik, nama, alamat, no_hp } = req.body;
  
  // Validasi input
  if (!nik || !nama || !alamat || !no_hp) {
    return res.json({ 
      success: false, 
      message: 'Semua field harus diisi!' 
    });
  }
  
  // Cek apakah NIK sudah terdaftar
  const cekQuery = 'SELECT * FROM penerima_bansos WHERE nik = ?';
  
  db.query(cekQuery, [nik], (err, results) => {
    if (err) {
      return res.status(500).json({ 
        success: false, 
        message: 'Error database' 
      });
    }
    
    if (results.length > 0) {
      return res.json({ 
        success: false, 
        message: 'NIK sudah terdaftar sebelumnya!' 
      });
    }
    
    // Insert data baru
    const insertQuery = 'INSERT INTO penerima_bansos (nik, nama, alamat, no_hp) VALUES (?, ?, ?, ?)';
    
    db.query(insertQuery, [nik, nama, alamat, no_hp], (err, result) => {
      if (err) {
        return res.status(500).json({ 
          success: false, 
          message: 'Gagal menyimpan data' 
        });
      }
      
      res.json({ 
        success: true, 
        message: 'Pendaftaran berhasil! Menunggu verifikasi dari admin.' 
      });
    });
  });
});

// ============ ENDPOINT LIHAT SEMUA DATA ============
app.get('/api/semua-bansos', (req, res) => {
  const query = 'SELECT * FROM penerima_bansos ORDER BY tanggal_daftar DESC';
  
  db.query(query, (err, results) => {
    if (err) {
      return res.status(500).json({ 
        success: false, 
        message: 'Error database' 
      });
    }
    
    res.json({ 
      success: true, 
      data: results 
    });
  });
});
// ============ ENDPOINT UPDATE STATUS (APPROVE/REJECT) ============
app.post('/api/update-status', (req, res) => {
  const { nik, status } = req.body;
  
  // Validasi status
  if (!['Terdaftar', 'Ditolak', 'Menunggu Verifikasi'].includes(status)) {
    return res.json({ 
      success: false, 
      message: 'Status tidak valid' 
    });
  }
  
  const query = 'UPDATE penerima_bansos SET status = ? WHERE nik = ?';
  
  db.query(query, [status, nik], (err, result) => {
    if (err) {
      return res.status(500).json({ 
        success: false, 
        message: 'Error database' 
      });
    }
    
    if (result.affectedRows > 0) {
      res.json({ 
        success: true, 
        message: `Status berhasil diubah menjadi: ${status}` 
      });
    } else {
      res.json({ 
        success: false, 
        message: 'Data tidak ditemukan' 
      });
    }
  });
});

// ============ ENDPOINT HAPUS DATA ============
app.delete('/api/hapus-data', (req, res) => {
  const { nik } = req.body;
  
  const query = 'DELETE FROM penerima_bansos WHERE nik = ?';
  
  db.query(query, [nik], (err, result) => {
    if (err) {
      return res.status(500).json({ 
        success: false, 
        message: 'Error database' 
      });
    }
    
    if (result.affectedRows > 0) {
      res.json({ 
        success: true, 
        message: 'Data berhasil dihapus' 
      });
    } else {
      res.json({ 
        success: false, 
        message: 'Data tidak ditemukan' 
      });
    }
  });
});
// Jalankan server
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server bansos running di http://localhost:${PORT}`);
});