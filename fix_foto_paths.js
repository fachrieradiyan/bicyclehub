const { pool } = require('./config/db');
const path = require('path');

/**
 * Script untuk memperbaiki foto_sepeda yang tersimpan dengan full path
 * Menjadi hanya nama file saja
 */

async function fixFotoPaths() {
  try {
    console.log('🔧 Starting foto_sepeda path fix...\n');
    
    // Get all bicycles
    const [bicycles] = await pool.query('SELECT id, foto_sepeda FROM bicycles WHERE foto_sepeda IS NOT NULL');
    
    console.log(`📊 Found ${bicycles.length} bicycles with foto_sepeda\n`);
    
    let updated = 0;
    let skipped = 0;
    
    for (const bicycle of bicycles) {
      const oldPath = bicycle.foto_sepeda;
      
      // Jika sudah berupa filename saja (tidak ada slash/backslash), skip
      if (!oldPath.includes('/') && !oldPath.includes('\\')) {
        console.log(`✓ ID ${bicycle.id}: Already correct (${oldPath})`);
        skipped++;
        continue;
      }
      
      // Extract filename dari path
      const filename = path.basename(oldPath);
      
      // Update database
      await pool.query('UPDATE bicycles SET foto_sepeda = ? WHERE id = ?', [filename, bicycle.id]);
      
      console.log(`✓ ID ${bicycle.id}: Fixed`);
      console.log(`  Old: ${oldPath}`);
      console.log(`  New: ${filename}\n`);
      
      updated++;
    }
    
    console.log('='.repeat(50));
    console.log('✅ Fix completed!');
    console.log(`   Updated: ${updated}`);
    console.log(`   Skipped: ${skipped}`);
    console.log(`   Total: ${bicycles.length}`);
    console.log('='.repeat(50));
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

// Run the fix
fixFotoPaths();
