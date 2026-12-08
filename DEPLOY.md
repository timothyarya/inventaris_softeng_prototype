# Panduan Deploy Homeserver (Ubuntu Server 24.04)

Panduan langkah demi langkah untuk men-deploy **Sistem Inventaris Multi Cabang** (monorepo Frontend Next.js + Backend Express + PostgreSQL 18) dalam satu mesin Ubuntu Server 24.04.

**Spesifikasi target:**

- CPU AMD A6-5200 (4 Core), RAM 6 GB, SSD 120 GB
- OS Ubuntu Server 24.04 LTS (tanpa Docker, dijalankan dengan `systemd`)
- Node.js 24 LTS + PostgreSQL 18

> **Penting soal Cookie Login (`Secure`):**
> Saat berjalan dengan `NODE_ENV=production`, backend mengaktifkan flag `Secure` pada cookie JWT (`token`). Artinya, browser **wajib** mengakses aplikasi lewat **HTTPS** (misalnya via Cloudflare Tunnel atau Tailscale Serve). Jika dibuka lewat `http://<IP-LAN>:3000`, login akan mental kembali ke `/login`.

---

## 0. Pilih Cara Akses dari Luar Rumah (HTTPS)

Keduanya gratis untuk pemakaian normal dan memberi sertifikat HTTPS otomatis tanpa perlu port-forwarding router rumah:

| Aspek                        | Cloudflare Tunnel (`cloudflared`)                         | Tailscale (`tailscale serve`)                           |
| ---------------------------- | --------------------------------------------------------- | ------------------------------------------------------- |
| **Butuh domain sendiri?**    | Ya (domain murah/terdaftar di Cloudflare)                 | **Tidak** (dapat subdomain `.ts.net` gratis)            |
| **Perangkat pegawai cabang** | Buka URL biasa di browser (HP/laptop langsung bisa)       | Wajib install aplikasi Tailscale & login tailnet Anda   |
| **Keamanan jaringan**        | Publik lewat Cloudflare (bisa ditambah Cloudflare Access) | **Privat** (hanya perangkat di jaringan Tailscale Anda) |
| **Cocok untuk**              | Banyak pegawai/ganti-ganti perangkat tanpa ribet VPN      | Pengguna internal tetap dengan keamanan paling ketat    |

Pilih **Opsi A (Cloudflare Tunnel)** atau **Opsi B (Tailscale Serve)** pada **Bagian 7** nanti.

---

## 1. Persiapan Sistem Ubuntu 24.04

Login ke homeserver lewat SSH, lalu jalankan perintah berikut satu per satu.

### 1.1 Update paket & pasang utilitas dasar

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y git curl ca-certificates gnupg lsb-release build-essential ufw
```

### 1.2 Set zona waktu server ke Asia/Jakarta (WIB)

_(Aplikasi tetap menghitung batas hari WIB secara independen, tetapi menyamakan jam server mempermudah membaca log & backup.)_

```bash
sudo timedatectl set-timezone Asia/Jakarta
timedatectl
```

### 1.3 Cek dan buat Swap 4 GB

CPU AMD A6-5200 + RAM 6 GB aman saat berjalan, tetapi proses `next build` bisa memakan ~2 GB RAM. Swap 4 GB mencegah proses terhenti karena kehabisan memori (_OOM_).

```bash
free -h
swapon --show
```

Jika belum ada swap (atau ukurannya di bawah 2 GB), buat swap file 4 GB:

```bash
sudo fallocate -l 4G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
free -h
```

---

## 2. Instalasi PostgreSQL 18

Ubuntu 24.04 bawaannya menyediakan PostgreSQL 16. Untuk memasang **PostgreSQL 18** sesuai spesifikasi proyek, gunakan repositori resmi PostgreSQL (PGDG):

```bash
sudo apt install -y postgresql-common
sudo /usr/share/postgresql-common/pgdg/apt.postgresql.org.sh
```

_(Tekan **Enter** saat diminta konfirmasi.)_

Lalu pasang PostgreSQL 18 dan verifikasi versinya:

```bash
sudo apt update
sudo apt install -y postgresql-18
psql --version
sudo systemctl status postgresql --no-pager
```

Pastikan statusnya `active (running)` dan versi `psql (PostgreSQL) 18.x`.

### 2.1 Buat user database & database aplikasi

Buat password yang kuat untuk database (ganti `GANTI_PASSWORD_DB_YANG_KUAT` di bawah):

```bash
sudo -u postgres psql
```

Di dalam prompt `postgres=#`, jalankan:

```sql
CREATE USER inventaris_app WITH PASSWORD 'GANTI_PASSWORD_DB_YANG_KUAT';
CREATE DATABASE softeng_inventaris OWNER inventaris_app;
\q
```

_(Opsional: jika suatu saat ingin menjalankan `npm test` di server, buat juga `CREATE DATABASE softeng_inventaris_test OWNER inventaris_app;`.)_

Uji koneksi dengan user baru:

```bash
PGPASSWORD='GANTI_PASSWORD_DB_YANG_KUAT' psql -h 127.0.0.1 -U inventaris_app -d softeng_inventaris -c "SELECT 1;"
```

---

## 3. Instalasi Node.js 24

Jangan gunakan paket `nodejs` bawaan Ubuntu 24.04 (terlalu lama) dan hindari `nvm` untuk service `systemd` karena `nvm` menyimpan binary per-user. Pasang Node.js 24 secara sistem via NodeSource:

```bash
curl -fsSL https://deb.nodesource.com/setup_24.x | sudo -E bash -
sudo apt install -y nodejs
node -v
npm -v
```

Pastikan `node -v` menampilkan `v24.x.x` (Node 24 sudah kompatibel dengan `engines >= 20.19` dan teruji pada proyek ini) dan `npm -v` menampilkan `11.x` (atau `10.x`).

---

## 4. Clone Repository & Konfigurasi Environment

Kita letakkan aplikasi di `/opt/inventaris` dan dimiliki oleh user Ubuntu Anda (`$USER`):

```bash
sudo mkdir -p /opt/inventaris
sudo chown "$USER":"$USER" /opt/inventaris
git clone https://github.com/timothyarya/inventaris_softeng_prototype.git /opt/inventaris
cd /opt/inventaris
```

### 4.1 Install dependensi

```bash
npm install
```

_(Catatan: di root `package.json`, paket `bcrypt`, `prisma`, `@prisma/engines`, dan `esbuild` sudah diizinkan lewat `allowScripts` untuk npm 11.)_

### 4.2 Buat `backend/.env`

Generate `JWT_SECRET` acak lebih dulu:

```bash
openssl rand -hex 48
```

Salin output acak tersebut, lalu buat `backend/.env`:

```bash
cat > /opt/inventaris/backend/.env <<'EOF'
DATABASE_URL="postgresql://inventaris_app:GANTI_PASSWORD_DB_YANG_KUAT@127.0.0.1:5432/softeng_inventaris?schema=public"
JWT_SECRET="TEMPEL_HASIL_OPENSSL_RAND_DI_SINI"
JWT_EXPIRES_IN="1d"
PORT=4000
SEED_DEFAULT_PASSWORD="GantiPasswordSeedAwalYangKuat123!"
EOF
```

Edit nilainya bila perlu (`nano /opt/inventaris/backend/.env`) dan kunci izin filenya:

```bash
chmod 600 /opt/inventaris/backend/.env
```

_(Gunakan `127.0.0.1` alih-alih `localhost` agar tidak ada masalah resolusi IPv6 saat `systemd` berjalan.)_

### 4.3 Buat `frontend/.env.local`

```bash
cat > /opt/inventaris/frontend/.env.local <<'EOF'
BACKEND_URL="http://127.0.0.1:4000"
EOF
```

---

## 5. Migrasi Database, Seed Awal, dan Build Frontend

Jalankan dari `/opt/inventaris`:

### 5.1 Terapkan migrasi & generate Prisma Client

```bash
cd /opt/inventaris
npm run db:deploy --workspace backend
```

Pastikan seluruh migrasi (termasuk `add_cost_price`) berhasil diterapkan dan Prisma Client selesai di-generate.

### 5.2 Isi data awal (Seed) — dijalankan sekali

```bash
npm run db:seed
```

Ini akan membuat cabang `GDG`, `CB01`, `CB02`, 5 akun awal (password sesuai `SEED_DEFAULT_PASSWORD` di `backend/.env`), 3 kategori, 15 produk aksesoris HP & sparepart, dan 1 stok masuk contoh.

> **Keamanan:** Setelah berhasil login sebagai Owner nanti, segera ganti password akun-akun seed (atau nonaktifkan akun uji yang tidak dipakai) lewat menu **User**.

### 5.3 Build Next.js untuk produksi

Pastikan server terhubung ke internet saat build (Next.js mengunduh font `Geist` dari Google Fonts saat `next build`). Pada AMD A6-5200, langkah ini membutuhkan waktu sekitar **2–5 menit**:

```bash
NODE_OPTIONS="--max-old-space-size=2048" npm run build
```

Pastikan selesai dengan status sukses tanpa error.

### 5.4 Uji cepat manual sebelum masuk `systemd`

Buka 2 terminal (atau jalankan backend di background sebentar):

```bash
NODE_ENV=production npm start --workspace backend &
BE_PID=$!
sleep 3
NODE_ENV=production npm start --workspace frontend -- -H 127.0.0.1 -p 3000 &
FE_PID=$!
sleep 4
curl -s http://127.0.0.1:3000/api/health
echo ""
kill $FE_PID $BE_PID
```

Output `curl` harus mengembalikan `{"status":"ok","database":"up",...}`.

---

## 6. Menjalankan Otomatis dengan `systemd`

Ganti `<USER_ANDA>` pada `User=` dan `Group=` di bawah dengan hasil perintah `whoami` (lihat dulu dengan `echo $USER`).

### 6.1 Service Backend (`/etc/systemd/system/inventaris-be.service`)

```bash
sudo tee /etc/systemd/system/inventaris-be.service > /dev/null <<EOF
[Unit]
Description=Sistem Inventaris Backend (Express)
After=network-online.target postgresql.service
Wants=network-online.target
Requires=postgresql.service

[Service]
Type=simple
User=$USER
Group=$USER
WorkingDirectory=/opt/inventaris
Environment=NODE_ENV=production
ExecStart=/usr/bin/npm start --workspace backend
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
EOF
```

### 6.2 Service Frontend (`/etc/systemd/system/inventaris-fe.service`)

Bind ke `127.0.0.1` (`-H 127.0.0.1`) agar hanya bisa diakses lewat tunnel HTTPS (Cloudflare Tunnel / Tailscale Serve) dan tidak terekspos langsung lewat HTTP di port 3000:

```bash
sudo tee /etc/systemd/system/inventaris-fe.service > /dev/null <<EOF
[Unit]
Description=Sistem Inventaris Frontend (Next.js)
After=network-online.target inventaris-be.service
Wants=network-online.target
Requires=inventaris-be.service

[Service]
Type=simple
User=$USER
Group=$USER
WorkingDirectory=/opt/inventaris
Environment=NODE_ENV=production
Environment=BACKEND_URL=http://127.0.0.1:4000
ExecStart=/usr/bin/npm start --workspace frontend -- -H 127.0.0.1 -p 3000
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
EOF
```

_(Catatan: jika di suatu waktu ingin mengetes langsung lewat IP LAN secara HTTP untuk sementara, `-H 127.0.0.1` harus diubah ke `-H 0.0.0.0` dan `NODE_ENV` ke `development` — tidak disarankan untuk produksi.)_

### 6.3 Aktifkan dan jalankan kedua service

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now inventaris-be inventaris-fe
sudo systemctl status inventaris-be inventaris-fe --no-pager
```

Cek health endpoint:

```bash
curl -s http://127.0.0.1:3000/api/health
```

---

## 7. Akses dari Luar Rumah (Pilih Salah Satu)

### Opsi A — Cloudflare Tunnel (Bila Punya Domain)

1. Pasang `cloudflared` di Ubuntu 24.04:
   ```bash
   curl -fsSL https://pkg.cloudflare.com/cloudflare-main.gpg | sudo tee /usr/share/keyrings/cloudflare-main.gpg >/dev/null
   echo 'deb [signed-by=/usr/share/keyrings/cloudflare-main.gpg] https://pkg.cloudflare.com/cloudflared any main' | sudo tee /etc/apt/sources.list.d/cloudflared.list
   sudo apt update && sudo apt install -y cloudflared
   ```
2. Login ke akun Cloudflare Anda (akan muncul URL untuk dibuka di browser PC/HP):
   ```bash
   cloudflared tunnel login
   ```
3. Buat tunnel bernama `inventaris` dan arahkan subdomain Anda (mis. `stok.domainanda.com`):
   ```bash
   cloudflared tunnel create inventaris
   cloudflared tunnel route dns inventaris stok.domainanda.com
   ```
4. Buat file konfigurasi `/etc/cloudflared/config.yml` (salin `<TUNNEL_UUID>` dari output perintah `create` di atas, atau cek dengan `cloudflared tunnel list`):
   ```bash
   sudo mkdir -p /etc/cloudflared
   sudo tee /etc/cloudflared/config.yml > /dev/null <<'EOF'
   tunnel: GANTI_DENGAN_TUNNEL_UUID
   credentials-file: /home/USER_ANDA/.cloudflared/GANTI_DENGAN_TUNNEL_UUID.json

   ingress:
     - hostname: stok.domainanda.com
       service: http://127.0.0.1:3000
     - service: http_status:404
   EOF
   ```
5. Pasang sebagai service agar otomatis jalan saat server boot:
   ```bash
   sudo cloudflared service install
   sudo systemctl enable --now cloudflared
   sudo systemctl status cloudflared --no-pager
   ```
6. Buka `https://stok.domainanda.com` dari jaringan mana saja dan coba login.

---

### Opsi B — Tailscale Serve (Tanpa Domain, Paling Privat)

1. Pasang Tailscale dan login:
   ```bash
   curl -fsSL https://tailscale.com/install.sh | sh
   sudo tailscale up
   ```
   Buka link login yang muncul di terminal menggunakan browser Anda.
2. Di dashboard web Tailscale (`https://login.tailscale.com/admin/dns`):
   - Pastikan **MagicDNS** aktif.
   - Aktifkan **HTTPS Certificates**.
3. Publikasikan port `3000` hanya ke tailnet Anda dengan HTTPS:
   ```bash
   sudo tailscale serve --bg 3000
   tailscale serve status
   ```
4. Anda akan mendapatkan alamat seperti `https://<nama-server>.<tailnet>.ts.net`.
5. Pasang aplikasi Tailscale (login akun yang sama, atau undang akun pegawai via Tailscale sharing) di HP/laptop yang akan mengakses, lalu buka URL `https://...ts.net` tersebut di browser.

---

## 8. Firewall & Backup Otomatis Database

### 8.1 Aktifkan firewall UFW

Karena akses luar lewat Cloudflare Tunnel / Tailscale keluar secara _outbound_, server cukup membuka port SSH saja:

```bash
sudo ufw allow OpenSSH
sudo ufw enable
sudo ufw status
```

_(Port 3000, 4000, dan 5432 otomatis tertutup dari jaringan luar.)_

### 8.2 Backup harian PostgreSQL

Buat folder backup dan skrip harian (menyimpan backup terkompresi `.sql.gz` selama 14 hari terakhir):

```bash
mkdir -p /opt/inventaris-backups
cat > /opt/inventaris-backups/backup.sh <<'EOF'
#!/usr/bin/env bash
set -euo pipefail
STAMP=$(date +%F_%H-%M)
FILE="/opt/inventaris-backups/softeng_inventaris_${STAMP}.sql.gz"
PGPASSWORD='GANTI_PASSWORD_DB_YANG_KUAT' pg_dump -h 127.0.0.1 -U inventaris_app softeng_inventaris | gzip > "$FILE"
find /opt/inventaris-backups -name '*.sql.gz' -mtime +14 -delete
EOF
chmod 700 /opt/inventaris-backups/backup.sh
```

Jadwalkan setiap jam 02:00 WIB lewat cron:

```bash
(crontab -l 2>/dev/null; echo "0 2 * * * /opt/inventaris-backups/backup.sh") | crontab -
```

Tes sekali secara manual untuk memastikan file backup tercipta:

```bash
/opt/inventaris-backups/backup.sh
ls -lh /opt/inventaris-backups
```

---

## 9. Cara Update Aplikasi di Kemudian Hari

Setiap kali Anda melakukan `git push` pembaruan dari PC ke GitHub, jalankan di homeserver:

```bash
cd /opt/inventaris
git pull
npm install
npm run db:deploy --workspace backend
NODE_OPTIONS="--max-old-space-size=2048" npm run build
sudo systemctl restart inventaris-be inventaris-fe
sudo systemctl status inventaris-be inventaris-fe --no-pager
```

---

## 10. Troubleshooting Singkat

- **Login berhasil tapi langsung balik ke `/login`:**
  Pastikan akses memakai **HTTPS** (`https://...`). Browser menolak menyimpan cookie `Secure` pada alamat `http://` selain `localhost`.
- **Cek log error live:**
  ```bash
  journalctl -u inventaris-be -f
  journalctl -u inventaris-fe -f
  ```
- **Cek penggunaan RAM & swap:**
  ```bash
  free -h
  ```
- **Proses `next build` terhenti tiba-tiba (`Killed`):**
  Pastikan swap 4 GB aktif (`swapon --show`) dan jalankan build dengan `NODE_OPTIONS="--max-old-space-size=2048" npm run build`.
- **Mengetes database & service lokal di server:**
  ```bash
  curl -i http://127.0.0.1:4000/api/health
  curl -i http://127.0.0.1:3000/api/health
  ```
