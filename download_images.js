const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');

// Pastikan folder uploads ada
if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads');
}

// Gambar sepeda dari placeholder/unsplash
const images = [
  {
    name: 'roadbike-1.jpg',
    url: 'https://images.unsplash.com/photo-1485965120184-e220f721d03e?w=800&q=80'
  },
  {
    name: 'roadbike-2.jpg',
    url: 'https://images.unsplash.com/photo-1532298229144-0ec0c57515c7?w=800&q=80'
  },
  {
    name: 'roadbike-3.jpg',
    url: 'https://images.unsplash.com/photo-1507035895480-2b3156c31fc8?w=800&q=80'
  },
  {
    name: 'gravel-1.jpg',
    url: 'https://images.unsplash.com/photo-1576435728678-68d0fbf94e91?w=800&q=80'
  },
  {
    name: 'mtb-1.jpg',
    url: 'https://images.unsplash.com/photo-1544191696-102dbdaeeaa0?w=800&q=80'
  },
  {
    name: 'mtb-2.jpg',
    url: 'https://images.unsplash.com/photo-1575792968308-6c0d26e9eac8?w=800&q=80'
  },
  {
    name: 'fixie-1.jpg',
    url: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?w=800&q=80'
  },
  {
    name: 'folding-1.jpg',
    url: 'https://images.unsplash.com/photo-1559589689-577aabd1db4f?w=800&q=80'
  },
  {
    name: 'folding-2.jpg',
    url: 'https://images.unsplash.com/photo-1571333250630-f0230c320b6d?w=800&q=80'
  },
  {
    name: 'bmx-1.jpg',
    url: 'https://images.unsplash.com/photo-1620839673814-209cced67ab9?w=800&q=80'
  }
];

function downloadImage(url, filepath) {
  return new Promise((resolve, reject) => {
    const protocol = url.startsWith('https') ? https : http;
    const file = fs.createWriteStream(filepath);
    
    protocol.get(url, (response) => {
      response.pipe(file);
      file.on('finish', () => {
        file.close();
        console.log(`✅ Downloaded: ${path.basename(filepath)}`);
        resolve();
      });
    }).on('error', (err) => {
      fs.unlink(filepath, () => {});
      console.error(`❌ Error downloading ${path.basename(filepath)}:`, err.message);
      reject(err);
    });
  });
}

async function downloadAllImages() {
  console.log('📥 Downloading bicycle images from Unsplash...\n');
  
  for (const img of images) {
    try {
      await downloadImage(img.url, path.join('uploads', img.name));
      // Delay 500ms untuk tidak overload Unsplash
      await new Promise(resolve => setTimeout(resolve, 500));
    } catch (error) {
      console.error(`Failed to download ${img.name}`);
    }
  }
  
  console.log('\n🎉 All images downloaded successfully!');
}

downloadAllImages();
