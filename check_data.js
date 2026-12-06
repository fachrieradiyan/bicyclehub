const { pool } = require('./config/db');

async function checkData() {
  const connection = await pool.getConnection();
  
  try {
    console.log('🔍 Checking database data...\n');
    
    // 1. Cek jumlah sepeda
    const [countResult] = await connection.query('SELECT COUNT(*) as total FROM bicycles');
    console.log(`📊 Total bicycles: ${countResult[0].total}`);
    
    // 2. Cek semua sepeda
    const [bicycles] = await connection.query(`
      SELECT b.id, b.merek, b.nama_sepeda, b.harga, b.status_stok, b.foto_sepeda, b.seller_id, c.nama_kategori
      FROM bicycles b
      LEFT JOIN categories c ON b.category_id = c.id
      ORDER BY b.id
    `);
    
    console.log('\n📋 List Bicycles:\n');
    bicycles.forEach(bike => {
      console.log(`ID ${bike.id}: [${bike.merek}] ${bike.nama_sepeda}`);
      console.log(`   - Kategori: ${bike.nama_kategori}`);
      console.log(`   - Harga: Rp ${bike.harga.toLocaleString('id-ID')}`);
      console.log(`   - Status: ${bike.status_stok}`);
      console.log(`   - Foto: ${bike.foto_sepeda}`);
      console.log(`   - Seller ID: ${bike.seller_id}`);
      console.log('');
    });
    
    // 3. Cek seller
    const [sellers] = await connection.query("SELECT id, nama, email, role FROM users WHERE role = 'penjual'");
    console.log('👤 Sellers:\n');
    sellers.forEach(seller => {
      console.log(`- ID ${seller.id}: ${seller.nama} (${seller.email})`);
    });
    
    // 4. Test query yang dipakai di API
    console.log('\n\n🔗 Testing API Query (GET /api/bicycles):\n');
    const [apiResult] = await connection.query(`
      SELECT 
        b.id,
        b.merek,
        b.nama_sepeda,
        b.deskripsi,
        b.harga,
        b.kondisi,
        b.foto_sepeda,
        b.status_stok,
        b.created_at,
        c.id as category_id,
        c.nama_kategori,
        u.id as seller_id,
        u.nama as nama_penjual,
        u.no_hp as no_hp_penjual
      FROM bicycles b
      JOIN users u ON b.seller_id = u.id
      JOIN categories c ON b.category_id = c.id
      WHERE b.status_stok = 'tersedia'
      ORDER BY b.created_at DESC
    `);
    
    console.log(`✅ Query result: ${apiResult.length} bicycles found`);
    
    if (apiResult.length > 0) {
      console.log('\nSample data (first item):');
      console.log(JSON.stringify(apiResult[0], null, 2));
    } else {
      console.log('\n❌ NO DATA FOUND! This is why frontend is empty.');
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    connection.release();
    process.exit(0);
  }
}

checkData();
