const { pool } = require('./config/db');

async function alterTable() {
  const connection = await pool.getConnection();
  
  try {
    console.log('🔧 Altering table bicycles...');
    
    // Cek apakah kolom merek sudah ada
    const [columns] = await connection.query(
      "SHOW COLUMNS FROM bicycles LIKE 'merek'"
    );
    
    if (columns.length > 0) {
      console.log('⚠️  Kolom merek sudah ada, skip alter table');
    } else {
      // Tambah kolom merek
      await connection.query(
        'ALTER TABLE bicycles ADD COLUMN merek VARCHAR(50) NOT NULL AFTER category_id'
      );
      console.log('✅ Kolom merek berhasil ditambahkan');
    }
    
    // Update merek untuk data yang sudah ada
    console.log('🔄 Updating existing data...');
    await connection.query("UPDATE bicycles SET merek = 'Polygon' WHERE nama_sepeda LIKE '%Polygon%'");
    await connection.query("UPDATE bicycles SET merek = 'Giant' WHERE nama_sepeda LIKE '%Giant%'");
    await connection.query("UPDATE bicycles SET merek = 'Thrill' WHERE nama_sepeda LIKE '%Thrill%'");
    await connection.query("UPDATE bicycles SET merek = 'Dahon' WHERE nama_sepeda LIKE '%Dahon%'");
    await connection.query("UPDATE bicycles SET merek = 'Custom' WHERE nama_sepeda LIKE '%Custom%'");
    await connection.query("UPDATE bicycles SET merek = 'BMX' WHERE nama_sepeda LIKE '%BMX%'");
    await connection.query("UPDATE bicycles SET merek = 'Generic' WHERE nama_sepeda LIKE '%Entry Level%'");
    
    console.log('✅ Data merek updated successfully!');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    connection.release();
    process.exit(0);
  }
}

alterTable();
