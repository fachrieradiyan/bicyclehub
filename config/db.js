const mysql = require('mysql2/promise');
require('dotenv').config();

// Konfigurasi connection pool
const poolConfig = {
  host: process.env.DB_HOST,
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
  connectTimeout: parseInt(process.env.DB_CONNECT_TIMEOUT) || 60000, // 60 detik
  acquireTimeout: parseInt(process.env.DB_ACQUIRE_TIMEOUT) || 60000,
  timeout: parseInt(process.env.DB_TIMEOUT) || 60000,
};

// Tambahkan konfigurasi SSL jika diperlukan (untuk Aiven MySQL)
if (process.env.DB_SSL === 'true') {
  poolConfig.ssl = {
    rejectUnauthorized: false  // Set false untuk self-signed certificate dari Aiven
  };
}

// Buat connection pool
const pool = mysql.createPool(poolConfig);

// Test koneksi database
const testConnection = async () => {
  try {
    console.log('🔄 Testing database connection...');
    console.log('Config:', {
      host: process.env.DB_HOST,
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER,
      database: process.env.DB_NAME,
      ssl: process.env.DB_SSL === 'true',
      timeout: parseInt(process.env.DB_CONNECT_TIMEOUT) || 60000
    });
    
    const connection = await pool.getConnection();
    console.log('✅ Database connected successfully');
    connection.release();
  } catch (error) {
    console.error('❌ Database connection failed:');
    console.error('Error Code:', error.code);
    console.error('Error Message:', error.message);
    
    // Jangan exit, biarkan backend tetap jalan
    // process.exit(1);
    console.log('⚠️  Backend akan tetap berjalan, tapi database tidak tersedia');
  }
};

module.exports = { pool, testConnection };
