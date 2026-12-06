const { pool } = require('../config/db');

// Create order baru (Khusus Pembeli)
const createOrder = async (req, res) => {
  const connection = await pool.getConnection();
  
  try {
    await connection.beginTransaction();
    
    const { bicycle_id } = req.body;
    const buyerId = req.user.id;
    
    // Validasi input
    if (!bicycle_id) {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        message: 'bicycle_id harus diisi'
      });
    }
    
    // Cek apakah sepeda ada dan tersedia
    const [bicycles] = await connection.query(
      'SELECT id, seller_id, harga, status_stok FROM bicycles WHERE id = ?',
      [bicycle_id]
    );
    
    if (bicycles.length === 0) {
      await connection.rollback();
      return res.status(404).json({
        success: false,
        message: 'Sepeda tidak ditemukan'
      });
    }
    
    const bicycle = bicycles[0];
    
    if (bicycle.status_stok !== 'tersedia') {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        message: 'Sepeda tidak tersedia untuk dipesan'
      });
    }
    
    // Validasi: pembeli tidak bisa memesan sepeda sendiri
    if (bicycle.seller_id === buyerId) {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        message: 'Anda tidak dapat memesan sepeda sendiri'
      });
    }
    
    // Ambil harga sepeda sebagai total_harga
    const totalHarga = bicycle.harga;
    
    // Insert order baru
    const [result] = await connection.query(
      `INSERT INTO orders 
      (bicycle_id, buyer_id, total_harga, status_pesanan, created_at) 
      VALUES (?, ?, ?, 'menunggu_konfirmasi_penjual', NOW())`,
      [bicycle_id, buyerId, totalHarga]
    );
    
    await connection.commit();
    
    return res.status(201).json({
      success: true,
      message: 'Pesanan berhasil dibuat. Menunggu konfirmasi penjual.',
      data: {
        order_id: result.insertId,
        bicycle_id: parseInt(bicycle_id),
        buyer_id: buyerId,
        total_harga: parseFloat(totalHarga),
        status_pesanan: 'menunggu_konfirmasi_penjual'
      }
    });
    
  } catch (error) {
    await connection.rollback();
    console.error('Error saat membuat pesanan:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat membuat pesanan',
      error: error.message
    });
  } finally {
    connection.release();
  }
};

// Get pesanan pembeli (Khusus Pembeli)
const getBuyerOrders = async (req, res) => {
  try {
    const buyerId = req.user.id;
    
    const [orders] = await pool.query(`
      SELECT 
        o.id as order_id,
        o.total_harga,
        o.status_pesanan,
        o.created_at as order_created_at,
        b.id as bicycle_id,
        b.nama_sepeda,
        b.foto_sepeda,
        b.kondisi,
        b.status_stok,
        c.nama_kategori,
        u.nama as nama_penjual,
        u.no_hp as no_hp_penjual,
        u.alamat as alamat_penjual,
        p.id as payment_id,
        p.bukti_pembayaran,
        p.status_pembayaran,
        p.verified_at
      FROM orders o
      JOIN bicycles b ON o.bicycle_id = b.id
      JOIN categories c ON b.category_id = c.id
      JOIN users u ON b.seller_id = u.id
      LEFT JOIN payments p ON o.id = p.order_id
      WHERE o.buyer_id = ?
      ORDER BY o.created_at DESC
    `, [buyerId]);
    
    return res.status(200).json({
      success: true,
      message: 'Data pesanan berhasil diambil',
      data: orders
    });
    
  } catch (error) {
    console.error('Error saat mengambil pesanan pembeli:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat mengambil data pesanan',
      error: error.message
    });
  }
};

// Get pesanan masuk untuk penjual (Khusus Penjual)
const getSellerOrders = async (req, res) => {
  try {
    const sellerId = req.user.id;
    
    const [orders] = await pool.query(`
      SELECT 
        o.id as order_id,
        o.total_harga,
        o.status_pesanan,
        o.created_at as order_created_at,
        b.id as bicycle_id,
        b.nama_sepeda,
        b.foto_sepeda,
        b.kondisi,
        b.status_stok,
        c.nama_kategori,
        buyer.id as buyer_id,
        buyer.nama as nama_pembeli,
        buyer.no_hp as no_hp_pembeli,
        buyer.alamat as alamat_pembeli,
        p.id as payment_id,
        p.bukti_pembayaran,
        p.status_pembayaran,
        p.verified_at
      FROM orders o
      JOIN bicycles b ON o.bicycle_id = b.id
      JOIN categories c ON b.category_id = c.id
      JOIN users buyer ON o.buyer_id = buyer.id
      LEFT JOIN payments p ON o.id = p.order_id
      WHERE b.seller_id = ?
      ORDER BY o.created_at DESC
    `, [sellerId]);
    
    return res.status(200).json({
      success: true,
      message: 'Data pesanan masuk berhasil diambil',
      data: orders
    });
    
  } catch (error) {
    console.error('Error saat mengambil pesanan penjual:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat mengambil data pesanan',
      error: error.message
    });
  }
};

// Konfirmasi pesanan oleh penjual (Khusus Penjual)
const confirmOrder = async (req, res) => {
  const connection = await pool.getConnection();
  
  try {
    await connection.beginTransaction();
    
    const { id } = req.params;
    const sellerId = req.user.id;
    
    // Cek apakah order ada dan milik penjual ini
    const [orders] = await connection.query(`
      SELECT o.id, o.bicycle_id, o.status_pesanan, b.seller_id
      FROM orders o
      JOIN bicycles b ON o.bicycle_id = b.id
      WHERE o.id = ?
    `, [id]);
    
    if (orders.length === 0) {
      await connection.rollback();
      return res.status(404).json({
        success: false,
        message: 'Pesanan tidak ditemukan'
      });
    }
    
    const order = orders[0];
    
    if (order.seller_id !== sellerId) {
      await connection.rollback();
      return res.status(403).json({
        success: false,
        message: 'Anda tidak memiliki akses untuk mengkonfirmasi pesanan ini'
      });
    }
    
    if (order.status_pesanan !== 'menunggu_konfirmasi_penjual') {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        message: 'Pesanan tidak dapat dikonfirmasi. Status saat ini: ' + order.status_pesanan
      });
    }
    
    // Update status order
    await connection.query(
      'UPDATE orders SET status_pesanan = ? WHERE id = ?',
      ['menunggu_pembayaran', id]
    );
    
    // Update status stok sepeda
    await connection.query(
      'UPDATE bicycles SET status_stok = ? WHERE id = ?',
      ['dipesan', order.bicycle_id]
    );
    
    await connection.commit();
    
    return res.status(200).json({
      success: true,
      message: 'Pesanan berhasil dikonfirmasi. Menunggu pembayaran dari pembeli.'
    });
    
  } catch (error) {
    await connection.rollback();
    console.error('Error saat mengkonfirmasi pesanan:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat mengkonfirmasi pesanan',
      error: error.message
    });
  } finally {
    connection.release();
  }
};

// Pembeli menyelesaikan pesanan (Khusus Pembeli)
const completeOrder = async (req, res) => {
  const connection = await pool.getConnection();
  
  try {
    await connection.beginTransaction();
    
    const { id } = req.params;
    const buyerId = req.user.id;
    
    // Cek apakah order milik pembeli ini
    const [orders] = await connection.query(
      'SELECT id, bicycle_id, buyer_id, status_pesanan FROM orders WHERE id = ?',
      [id]
    );
    
    if (orders.length === 0) {
      await connection.rollback();
      return res.status(404).json({
        success: false,
        message: 'Pesanan tidak ditemukan'
      });
    }
    
    const order = orders[0];
    
    if (order.buyer_id !== buyerId) {
      await connection.rollback();
      return res.status(403).json({
        success: false,
        message: 'Anda tidak memiliki akses untuk menyelesaikan pesanan ini'
      });
    }
    
    if (order.status_pesanan !== 'diproses_dikirim') {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        message: 'Pesanan belum dapat diselesaikan. Status saat ini: ' + order.status_pesanan
      });
    }
    
    // Update status order
    await connection.query(
      'UPDATE orders SET status_pesanan = ? WHERE id = ?',
      ['selesai', id]
    );
    
    // Update status stok sepeda
    await connection.query(
      'UPDATE bicycles SET status_stok = ? WHERE id = ?',
      ['terjual', order.bicycle_id]
    );
    
    await connection.commit();
    
    return res.status(200).json({
      success: true,
      message: 'Pesanan berhasil diselesaikan. Terima kasih atas transaksinya!'
    });
    
  } catch (error) {
    await connection.rollback();
    console.error('Error saat menyelesaikan pesanan:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat menyelesaikan pesanan',
      error: error.message
    });
  } finally {
    connection.release();
  }
};

module.exports = {
  createOrder,
  getBuyerOrders,
  getSellerOrders,
  confirmOrder,
  completeOrder
};
