# Deployment Guide - Bicycle Hub API

Panduan deployment aplikasi Bicycle Hub REST API ke berbagai platform.

## 📋 Daftar Isi

1. [Persiapan](#persiapan)
2. [Setup Database (Aiven MySQL)](#setup-database-aiven-mysql)
3. [Deployment ke VPS](#deployment-ke-vps)
4. [Deployment ke Heroku](#deployment-ke-heroku)
5. [Deployment ke Railway](#deployment-ke-railway)
6. [Production Checklist](#production-checklist)

---

## Persiapan

### 1. Build & Test Lokal

```bash
# Install dependencies
npm install

# Setup environment variables
cp .env.example .env

# Edit .env dengan kredensial database Anda
nano .env

# Setup database
# Import database.sql ke MySQL server Anda

# Test aplikasi
npm start
```

### 2. Pastikan Semua Berfungsi

- ✅ Database terkoneksi
- ✅ Semua endpoint berfungsi
- ✅ Upload file berfungsi
- ✅ Authentication & Authorization berjalan

---

## Setup Database (Aiven MySQL)

### 1. Buat MySQL Service di Aiven

1. Login ke [Aiven Console](https://console.aiven.io/)
2. Klik "Create Service"
3. Pilih "MySQL"
4. Pilih cloud provider & region
5. Pilih plan (Startup-4 untuk development)
6. Beri nama service, misal: `bicycle-hub-mysql`
7. Klik "Create Service"

### 2. Download SSL Certificate

1. Di service overview, klik tab "Overview"
2. Download "CA Certificate" (ca.pem)
3. Simpan di folder project (optional untuk koneksi SSL)

### 3. Get Connection Info

Dari Aiven Console, copy:
- **Host**: `xxx-xxx.aivencloud.com`
- **Port**: `12345`
- **User**: `avnadmin`
- **Password**: `xxxxxxxxxxxxx`
- **Database**: `defaultdb`

### 4. Update .env

```env
DB_HOST=your-service.aivencloud.com
DB_PORT=12345
DB_USER=avnadmin
DB_PASSWORD=your-password
DB_NAME=defaultdb
DB_SSL=true
```

### 5. Import Database Schema

Gunakan MySQL client atau Aiven Console:

```bash
# Via mysql client
mysql -h your-service.aivencloud.com -P 12345 -u avnadmin -p defaultdb < database.sql

# Atau via MySQL Workbench/DBeaver dengan kredensial di atas
```

---

## Deployment ke VPS

### 1. Setup VPS (Ubuntu 20.04/22.04)

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install PM2
sudo npm install -g pm2

# Install Nginx
sudo apt install -y nginx

# Setup firewall
sudo ufw allow 'Nginx Full'
sudo ufw allow OpenSSH
sudo ufw enable
```

### 2. Clone & Setup Project

```bash
# Clone repository
cd /var/www
sudo git clone <repository-url> bicycle-hub-api
cd bicycle-hub-api

# Install dependencies
sudo npm install --production

# Setup environment
sudo nano .env
# Paste konfigurasi production Anda

# Create uploads directory
sudo mkdir -p uploads
sudo chmod 755 uploads
```

### 3. Setup PM2

```bash
# Start aplikasi dengan PM2
sudo pm2 start server.js --name bicycle-hub-api

# Setup PM2 startup
sudo pm2 startup
sudo pm2 save

# Monitor aplikasi
pm2 status
pm2 logs bicycle-hub-api
```

### 4. Setup Nginx Reverse Proxy

```bash
# Buat konfigurasi Nginx
sudo nano /etc/nginx/sites-available/bicycle-hub
```

Isi dengan:

```nginx
server {
    listen 80;
    server_name api.bicyclehub.com;  # Ganti dengan domain Anda

    client_max_body_size 10M;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    location /uploads {
        alias /var/www/bicycle-hub-api/uploads;
        expires 7d;
        add_header Cache-Control "public, immutable";
    }
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/bicycle-hub /etc/nginx/sites-enabled/

# Test konfigurasi
sudo nginx -t

# Restart Nginx
sudo systemctl restart nginx
```

### 5. Setup SSL dengan Let's Encrypt

```bash
# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Generate SSL certificate
sudo certbot --nginx -d api.bicyclehub.com

# Auto-renewal sudah disetup otomatis oleh certbot
```

---

## Deployment ke Heroku

### 1. Setup Heroku CLI

```bash
# Install Heroku CLI
curl https://cli-assets.heroku.com/install.sh | sh

# Login
heroku login
```

### 2. Buat Procfile

```bash
echo "web: node server.js" > Procfile
```

### 3. Deploy

```bash
# Initialize git (jika belum)
git init
git add .
git commit -m "Initial commit"

# Create Heroku app
heroku create bicycle-hub-api

# Set environment variables
heroku config:set NODE_ENV=production
heroku config:set PORT=3000
heroku config:set DB_HOST=your-aiven-host.aivencloud.com
heroku config:set DB_PORT=12345
heroku config:set DB_USER=avnadmin
heroku config:set DB_PASSWORD=your-password
heroku config:set DB_NAME=defaultdb
heroku config:set DB_SSL=true
heroku config:set JWT_SECRET=your-very-strong-secret-key

# Deploy
git push heroku main

# Check logs
heroku logs --tail
```

---

## Deployment ke Railway

### 1. Setup Railway

1. Login ke [Railway.app](https://railway.app/)
2. Klik "New Project"
3. Pilih "Deploy from GitHub repo"
4. Pilih repository Anda

### 2. Configure Environment Variables

Di Railway dashboard:
1. Klik project Anda
2. Klik tab "Variables"
3. Tambahkan semua environment variables:

```
NODE_ENV=production
PORT=3000
DB_HOST=your-aiven-host.aivencloud.com
DB_PORT=12345
DB_USER=avnadmin
DB_PASSWORD=your-password
DB_NAME=defaultdb
DB_SSL=true
JWT_SECRET=your-very-strong-secret-key
```

### 3. Deploy

Railway akan otomatis deploy setelah Anda push ke GitHub.

Akses aplikasi di: `https://your-app.up.railway.app`

---

## Production Checklist

### Security

- [ ] Ganti `JWT_SECRET` dengan string random yang kuat
- [ ] Gunakan HTTPS untuk semua request
- [ ] Enable CORS hanya untuk domain yang diizinkan
- [ ] Set `NODE_ENV=production`
- [ ] Jangan expose error stack trace di production
- [ ] Implementasi rate limiting
- [ ] Validasi semua input dengan ketat
- [ ] Sanitize SQL queries (sudah menggunakan prepared statements)
- [ ] Set strong password untuk database

### Database

- [ ] Backup database secara regular
- [ ] Enable SSL connection ke database
- [ ] Set proper index untuk performa query
- [ ] Monitor database performance
- [ ] Implement connection pooling (sudah disetup)

### Monitoring

- [ ] Setup logging (Winston/Morgan)
- [ ] Setup error tracking (Sentry)
- [ ] Setup uptime monitoring (UptimeRobot)
- [ ] Monitor server resources (CPU, Memory, Disk)
- [ ] Setup alerts untuk error & downtime

### Performance

- [ ] Enable gzip compression
- [ ] Implement caching strategy
- [ ] Optimize images sebelum upload
- [ ] Set proper cache headers untuk static files
- [ ] Use CDN untuk serving uploads (optional)

### Environment Variables Production

```env
NODE_ENV=production
PORT=3000

# Database Aiven (Production)
DB_HOST=your-prod-mysql.aivencloud.com
DB_PORT=12345
DB_USER=avnadmin
DB_PASSWORD=strong-secure-password
DB_NAME=bicycle_hub_prod
DB_SSL=true

# JWT Secret (Generate dengan: openssl rand -base64 32)
JWT_SECRET=your-very-strong-random-secret-key-min-32-chars

# CORS (Jika menggunakan frontend terpisah)
ALLOWED_ORIGINS=https://bicyclehub.com,https://www.bicyclehub.com
```

### Additional Production Config

Edit `server.js` untuk production:

```javascript
// Tambahkan helmet untuk security headers
const helmet = require('helmet');
app.use(helmet());

// Rate limiting
const rateLimit = require('express-rate-limit');
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

// CORS dengan whitelist
const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',') || [];
app.use(cors({
  origin: function(origin, callback) {
    if (!origin || allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  }
}));
```

Install dependencies tambahan untuk production:

```bash
npm install helmet express-rate-limit
```

---

## Maintenance

### Update Aplikasi

```bash
# Di server
cd /var/www/bicycle-hub-api
sudo git pull
sudo npm install
pm2 restart bicycle-hub-api
```

### Backup Database

```bash
# Manual backup
mysqldump -h your-aiven-host.aivencloud.com -P 12345 -u avnadmin -p defaultdb > backup_$(date +%Y%m%d).sql

# Automated backup (cron job)
0 2 * * * /usr/bin/mysqldump -h your-aiven-host.aivencloud.com -P 12345 -u avnadmin -p'password' defaultdb > /backups/bicycle_hub_$(date +\%Y\%m\%d).sql
```

### Monitor Logs

```bash
# PM2 logs
pm2 logs bicycle-hub-api

# Nginx logs
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

---

## Troubleshooting

### Database Connection Failed

```bash
# Test koneksi database
mysql -h your-host.aivencloud.com -P 12345 -u avnadmin -p

# Pastikan .env sudah benar
cat .env

# Check logs
pm2 logs bicycle-hub-api --lines 100
```

### Upload File Tidak Berfungsi

```bash
# Pastikan folder uploads ada dan writable
ls -la uploads/
sudo chmod 755 uploads/

# Check disk space
df -h
```

### High Memory Usage

```bash
# Monitor dengan PM2
pm2 monit

# Restart aplikasi
pm2 restart bicycle-hub-api

# Increase memory limit jika perlu
pm2 start server.js --name bicycle-hub-api --max-memory-restart 500M
```

---

## Support

Untuk pertanyaan atau bantuan:
- Email: support@bicyclehub.com
- GitHub Issues: [repository-url]/issues

Good luck with your deployment! 🚀
