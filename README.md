# Coddx — Project Portfolio

Web portfolio yang **auto-detect** file .html di folder `/public/projects/`.
Ga ada upload, ga ada dashboard — pure file-based.

## Struktur
```
coddx/
├── server.js              # Backend Node.js
├── data/
│   └── meta.json          # Edit deskripsi & tags tiap project
└── public/
    ├── index.html          # Halaman portfolio
    └── projects/           # ← TARUH SEMUA PROJECT .HTML DI SINI
        ├── todo-app.html
        ├── calculator.html
        └── dsb...
```

## Cara pakai

### 1. Tambah project baru
Cukup copy file `.html` ke folder `public/projects/`:
```bash
cp myproject.html /var/www/coddx/public/projects/
```

### 2. (Opsional) Edit meta/deskripsi
Edit `data/meta.json` — key = nama file tanpa `.html`:
```json
{
  "todo-app": {
    "name": "Todo App",
    "description": "Deskripsi project lo",
    "tags": ["HTML", "JS"],
    "color": "#6ee7f7",
    "featured": true
  }
}
```
Kalau ga di-edit, nama otomatis diformat dari nama file.

## Deploy ke VPS

```bash
# Upload
scp -r ./coddx user@ip-vps:/var/www/

# Di VPS
cd /var/www/coddx
npm install
npm start
```

### PM2
```bash
npm i -g pm2
pm2 start server.js --name coddx
pm2 save && pm2 startup
```

### Nginx
```nginx
server {
    listen 80;
    server_name domain-lo.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
    }
}
```

### SSL
```bash
sudo certbot --nginx -d domain-lo.com
```
# co
# s
