const { pool } = require('./config/db');
const bcrypt = require('bcryptjs');

async function seedData() {
  const connection = await pool.getConnection();
  
  try {
    console.log('🌱 Starting seed data...');
    
    await connection.beginTransaction();
    
    // 1. Hash password untuk penjual
    const hashedPassword = await bcrypt.hash('password123', 10);
    
    // 2. Insert akun penjual
    console.log('📝 Creating seller account...');
    const [sellerResult] = await connection.query(
      `INSERT INTO users (nama, email, password, no_hp, alamat, role, created_at) 
       VALUES (?, ?, ?, ?, ?, 'penjual', NOW())`,
      [
        'Toko Sepeda Jaya',
        'penjual@bicyclehub.com',
        hashedPassword,
        '081234567890',
        'Jl. Raya Sepeda No. 123, Jakarta Selatan'
      ]
    );
    
    const sellerId = sellerResult.insertId;
    console.log(`✅ Seller created with ID: ${sellerId}`);
    
    // 3. Insert sepeda-sepeda
    console.log('🚴 Creating bicycles...');
    
    const bicycles = [
      {
        category_id: 1,
        nama: 'Polygon Strattos S7',
        desc: 'Roadbike carbon frame dengan groupset Shimano 105. Kondisi sangat terawat, baru pakai 6 bulan. Full carbon frame, ringan dan aerodinamis. Cocok untuk touring dan race.',
        harga: 8500000,
        kondisi: 'bekas_baik',
        foto: 'uploads/roadbike-1.jpg'
      },
      {
        category_id: 1,
        nama: 'Giant TCR Advanced',
        desc: 'Roadbike Giant TCR dengan full carbon frame. Shimano Ultegra groupset. Kondisi mulus, semua komponen original. Sudah upgrade wheelset carbon.',
        harga: 12500000,
        kondisi: 'bekas_baik',
        foto: 'uploads/roadbike-2.jpg'
      },
      {
        category_id: 2,
        nama: 'Polygon Bend RV',
        desc: 'Gravel bike serbaguna untuk adventure. Ban lebar 700x40c, bisa dipakai di aspal dan tanah. Shimano GRX groupset. Cocok untuk bikepacking.',
        harga: 9500000,
        kondisi: 'bekas_baik',
        foto: 'uploads/gravel-1.jpg'
      },
      {
        category_id: 5,
        nama: 'Thrill Vanquish 3.0',
        desc: 'MTB full suspension dengan travel 120mm. Shimano Deore 12 speed. Ban 27.5 inch. Cocok untuk trail dan XC. Service rutin, kondisi prima.',
        harga: 7500000,
        kondisi: 'bekas_baik',
        foto: 'uploads/mtb-1.jpg'
      },
      {
        category_id: 5,
        nama: 'Polygon Xtrada 6',
        desc: 'Hardtail MTB 29 inch dengan Shimano Alivio groupset. Fork suspensi 100mm travel. Cocok untuk pemula dan trail ringan. Kondisi sangat baik.',
        harga: 4500000,
        kondisi: 'bekas_baik',
        foto: 'uploads/mtb-2.jpg'
      },
      {
        category_id: 3,
        nama: 'Fixed Gear Custom Build',
        desc: 'Sepeda fixie custom dengan frame steel chromoly. Flip-flop hub bisa freewheel dan fixed. Warna hitam matte, minimalis dan stylish. Cocok untuk urban cycling.',
        harga: 3500000,
        kondisi: 'bekas_baik',
        foto: 'uploads/fixie-1.jpg'
      },
      {
        category_id: 6,
        nama: 'Polygon Urbano 3',
        desc: 'Sepeda lipat 20 inch dengan 8 speed Shimano. Mudah dilipat dan dibawa. Cocok untuk commuting dan mudah disimpan. Kondisi terawat.',
        harga: 3200000,
        kondisi: 'bekas_baik',
        foto: 'uploads/folding-1.jpg'
      },
      {
        category_id: 6,
        nama: 'Dahon Boardwalk D7',
        desc: 'Folding bike premium dari Dahon dengan 7 speed. Ringan dan compact. Frame aluminium. Sangat cocok untuk dibawa ke kantor atau ke dalam mobil.',
        harga: 4800000,
        kondisi: 'bekas_baik',
        foto: 'uploads/folding-2.jpg'
      },
      {
        category_id: 4,
        nama: 'BMX Freestyle 20 inch',
        desc: 'BMX untuk freestyle dan street. Frame chromoly kuat, pegs 4 buah. Cocok untuk belajar trick dan jumping. Kondisi siap pakai.',
        harga: 2500000,
        kondisi: 'bekas_baik',
        foto: 'uploads/bmx-1.jpg'
      },
      {
        category_id: 1,
        nama: 'Roadbike Entry Level',
        desc: 'Roadbike untuk pemula dengan harga terjangkau. Shimano Claris 8 speed. Frame alloy. Cocok untuk mulai belajar cycling. Kondisi baik dan siap pakai.',
        harga: 4200000,
        kondisi: 'bekas_baik',
        foto: 'uploads/roadbike-3.jpg'
      }
    ];
    
    for (const bike of bicycles) {
      await connection.query(
        `INSERT INTO bicycles (category_id, seller_id, nama_sepeda, deskripsi, harga, kondisi, foto_sepeda, status_stok, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'tersedia', NOW())`,
        [bike.category_id, sellerId, bike.nama, bike.desc, bike.harga, bike.kondisi, bike.foto]
      );
      console.log(`  ✅ ${bike.nama}`);
    }
    
    await connection.commit();
    
    console.log('\n🎉 Seed data completed successfully!');
    console.log('='.repeat(50));
    console.log('📧 Seller Account:');
    console.log('   Email: penjual@bicyclehub.com');
    console.log('   Password: password123');
    console.log(`   Total bicycles: ${bicycles.length}`);
    console.log('='.repeat(50));
    
  } catch (error) {
    await connection.rollback();
    console.error('❌ Error seeding data:', error);
  } finally {
    connection.release();
    process.exit(0);
  }
}

// Run seed
seedData();
