const { pool } = require('../config/db');
const fs = require('fs');

// Upload bukti pembayaran (Khusus Pembeli)
const uploadPaymentProof = async (req, res) => {
  const connection = await pool.getConnection();
  
  try {
    await connection.beginTransaction();
    
    const { order_id } = req.body;
    const buyerId = req.user.id;
    
    // Validasi input
    if (!order_id) {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        message: 'order_id harus diisi'
      });
    }
    
    // Validasi file bukti pembayaran
    if (!req.file) {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        message: 'Bukti pembayaran harus diupload'
      });
    }
    
    // Cek apakah order ada dan milik pembeli ini
    const [orders] = await connection.query(
      'SELECT id, buyer_id, status_pesanan FROM orders WHERE id = ?',
      [order_id]
    );
    
    if (orders.length === 0) {
      await connection.rollback();
      // Hapus file yang sudah diupload
      if (req.file) {
        fs.unlink(req.file.path, (err) => {
          if (err) console.error('Error menghapus file:', err);
        });
      }
      return res.status(404).json({
        success: false,
        message: 'Pesanan tidak ditemukan'
      });
    }
    
    const order = orders[0];
    
    if (order.buyer_id !== buyerId) {
      await connection.rollback();
      // Hapus file yang sudah diupload
      if (req.file) {
        fs.unlink(req.file.path, (err) => {
          if (err) console.error('Error menghapus file:', err);
        });
      }
      return res.status(403).json({
        success: false,
        message: 'Anda tidak memiliki akses untuk pesanan ini'
      });
    }
    
    if (order.status_pesanan !== 'menunggu_pembayaran') {
      await connection.rollback();
      // Hapus file yang sudah diupload
      if (req.file) {
        fs.unlink(req.file.path, (err) => {
          if (err) console.error('Error menghapus file:', err);
        });
      }
      return res.status(400).json({
        success: false,
        message: 'Status pesanan tidak memungkinkan untuk upload pembayaran. Status: ' + order.status_pesanan
      });
    }
    
    // Path bukti pembayaran relatif
    const buktiPath = req.file.path.replace(/\\/g, '/');
    
    // Cek apakah sudah ada pembayaran untuk order ini
    const [existingPayments] = await connection.query(
      'SELECT id, bukti_pembayaran FROM payments WHERE order_id = ?',
      [order_id]
    );
    
    if (existingPayments.length > 0) {
      // Update pembayaran yang sudah ada
      const oldBuktiPath = existingPayments[0].bukti_pembayaran;
      
      await connection.query(
        'UPDATE payments SET bukti_pembayaran = ?, status_pembayaran = ?, uploaded_at = NOW() WHERE order_id = ?',
        [buktiPath, 'pending', order_id]
      );
      
      // Hapus file lama jika ada
      if (oldBuktiPath && fs.existsSync(oldBuktiPath)) {
        fs.unlink(oldBuktiPath, (err) => {
          if (err) console.error('Error menghapus bukti pembayaran lama:', err);
        });
      }
    } else {
      // Insert pembayaran baru
      await connection.query(
        `INSERT INTO payments 
        (order_id, bukti_pembayaran, status_pembayaran, uploaded_at) 
        VALUES (?, ?, 'pending', NOW())`,
        [order_id, buktiPath]
      );
    }
    
    // Update status order
    await connection.query(
      'UPDATE orders SET status_pesanan = ? WHERE id = ?',
      ['menunggu_verifikasi_admin', order_id]
    );
    
    await connection.commit();
    
    return res.status(201).json({
      success: true,
      message: 'Bukti pembayaran berhasil diupload. Menunggu verifikasi admin.',
      data: {
        order_id: parseInt(order_id),
        bukti_pembayaran: buktiPath,
        status_pembayaran: 'pending'
      }
    });
    
  } catch (error) {
    await connection.rollback();
    
    // Hapus file jika ada error
    if (req.file) {
      fs.unlink(req.file.path, (err) => {
        if (err) console.error('Error menghapus file:', err);
      });
    }
    
    console.error('Error saat upload bukti pembayaran:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat upload bukti pembayaran',
      error: error.message
    });
  } finally {
    connection.release();
  }
};

// Get semua pembayaran yang perlu verifikasi (Khusus Admin)
const getAllPayments = async (req, res) => {
  try {
    const [payments] = await pool.query(`
      SELECT 
        p.id as payment_id,
        p.bukti_pembayaran,
        p.status_pembayaran,
        p.uploaded_at,
        p.verified_at,
        o.id as order_id,
        o.total_harga,
        o.status_pesanan,
        o.created_at as order_created_at,
        b.id as bicycle_id,
        b.nama_sepeda,
        b.foto_sepeda,
        c.nama_kategori,
        buyer.nama as nama_pembeli,
        buyer.email as email_pembeli,
        buyer.no_hp as no_hp_pembeli,
        seller.nama as nama_penjual,
        seller.email as email_penjual,
        seller.no_hp as no_hp_penjual
      FROM payments p
      JOIN orders o ON p.order_id = o.id
      JOIN bicycles b ON o.bicycle_id = b.id
      JOIN categories c ON b.category_id = c.id
      JOIN users buyer ON o.buyer_id = buyer.id
      JOIN users seller ON b.seller_id = seller.id
      ORDER BY p.uploaded_at DESC
    `);
    
    return res.status(200).json({
      success: true,
      message: 'Data pembayaran berhasil diambil',
      data: payments
    });
    
  } catch (error) {
    console.error('Error saat mengambil data pembayaran:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat mengambil data pembayaran',
      error: error.message
    });
  }
};

// Verifikasi pembayaran oleh admin (Khusus Admin)
const verifyPayment = async (req, res) => {
  const connection = await pool.getConnection();
  
  try {
    await connection.beginTransaction();
    
    const { id } = req.params;
    const { status } = req.body;
    
    // Validasi input
    if (!status || !['valid', 'ditolak'].includes(status)) {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        message: 'Status harus "valid" atau "ditolak"'
      });
    }
    
    // Cek apakah payment ada
    const [payments] = await connection.query(
      'SELECT id, order_id, status_pembayaran FROM payments WHERE id = ?',
      [id]
    );
    
    if (payments.length === 0) {
      await connection.rollback();
      return res.status(404).json({
        success: false,
        message: 'Data pembayaran tidak ditemukan'
      });
    }
    
    const payment = payments[0];
    
    if (payment.status_pembayaran === 'valid') {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        message: 'Pembayaran sudah diverifikasi sebelumnya'
      });
    }
    
    if (status === 'valid') {
      // Update status pembayaran menjadi valid
      await connection.query(
        'UPDATE payments SET status_pembayaran = ?, verified_at = NOW() WHERE id = ?',
        ['valid', id]
      );
      
      // Update status order menjadi diproses_dikirim
      await connection.query(
        'UPDATE orders SET status_pesanan = ? WHERE id = ?',
        ['diproses_dikirim', payment.order_id]
      );
      
      await connection.commit();
      
      return res.status(200).json({
        success: true,
        message: 'Pembayaran berhasil diverifikasi. Pesanan akan diproses.'
      });
      
    } else if (status === 'ditolak') {
      // Update status pembayaran menjadi ditolak
      await connection.query(
        'UPDATE payments SET status_pembayaran = ?, verified_at = NOW() WHERE id = ?',
        ['ditolak', id]
      );
      
      // Kembalikan status order ke menunggu_pembayaran
      await connection.query(
        'UPDATE orders SET status_pesanan = ? WHERE id = ?',
        ['menunggu_pembayaran', payment.order_id]
      );
      
      await connection.commit();
      
      return res.status(200).json({
        success: true,
        message: 'Pembayaran ditolak. Pembeli perlu mengupload ulang bukti pembayaran yang valid.'
      });
    }
    
  } catch (error) {
    await connection.rollback();
    console.error('Error saat verifikasi pembayaran:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat verifikasi pembayaran',
      error: error.message
    });
  } finally {
    connection.release();
  }
};

module.exports = {
  uploadPaymentProof,
  getAllPayments,
  verifyPayment
};
