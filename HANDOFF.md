# HANDOFF.md — Ringkasan Proyek untuk Agen Berikutnya

**Proyek:** Sistem Inventaris Multi Cabang (Manajemen Inventaris Gudang dan Cabang)
**Repo lokal:** `D:\2 MyRepos\softengclaude` (Windows 11, PowerShell sebagai shell utama)
**Remote:** `https://github.com/timothyarya/inventaris_softeng_prototype.git`, hanya branch `main`
**Status:** semua fase 0–9 di `INSTRUCTION.md` bagian 12 **selesai**. Tidak ada pekerjaan yang tertunda.
**Ditulis:** 2026-12-08

Dokumen ini merangkum keadaan proyek agar agen lain dapat melanjutkan pengembangan tanpa membaca riwayat percakapan. Bila ada pertentangan, urutan sumber kebenarannya adalah: **`INSTRUCTION.md` (bagian 14 mengalahkan bagian 1–13) → `PROGRESS.md` → dokumen ini.**

---

## 1. Aturan kerja yang wajib dipatuhi

Dari `CLAUDE.md` (dibaca otomatis oleh Claude Code):

1. Spesifikasi ada di `INSTRUCTION.md`. Selalu baca dan patuhi.
2. Kerjakan per fase (bagian 12). **Jangan menambah fitur di luar lingkup (bagian 13).**
3. Bila ada aturan ambigu, **tanyakan dulu**, jangan mengarang.

Kebiasaan dan preferensi pemilik proyek yang berlaku selama pengembangan:

- **Bahasa:** semua teks yang dilihat pengguna (UI, pesan error API, dokumen) memakai **Bahasa Indonesia**. Pemilik proyek juga berkomunikasi dalam Bahasa Indonesia.
- **Alur kerja per fitur:** ajukan pertanyaan klarifikasi (dengan opsi dan rekomendasi) → implementasi → uji API dan browser → perbarui `INSTRUCTION.md` §14 dan `PROGRESS.md` → commit. **Commit dan push hanya bila diminta.** Pemilik proyek hanya memakai branch `main`.
- **`git push` dari sesi agen menggantung** (Git Credential Manager meminta login interaktif). Jangan menunggu: commit saja, lalu minta pemilik proyek menjalankan `git push` sendiri. Bila sempat menggantung, hentikan proses `git*` yang tersisa.
- **Perubahan di luar lingkup** (ekspor, notifikasi, dll.) harus ditanyakan dulu, walaupun terlihat kecil.
- Setiap keputusan baru dicatat di `INSTRUCTION.md` bagian 14 (subbagian "Implementasi Fase N" atau "Revisi: …") dan di `PROGRESS.md` bagian 3.

### Perlindungan data (sangat penting)

- **Database development `softeng_inventaris` berisi data input pemilik proyek. Jangan pernah dihapus atau diubah oleh tes/skrip.** Snapshot saat ini: 5 user, 26 baris `stock_movements`, stok masuk `SI-20261111-0001..0003`, transfer `TR-20261111-0001/0002`, opname `OP-20261112-0001/0002`. `doc_counters`: `OP 20261112 = 2`, `SI 20261111 = 3`, `TR 20261111 = 2`.
- **Jangan jalankan `npm run db:reset` pada database development.** Perintah ini hanya pernah diuji pada database tes, dengan persetujuan eksplisit.
- Pengujian manual atau otomatis dilakukan pada **`softeng_inventaris_test`**. Skrip pembersih hanya boleh menghapus baris yang dibuat oleh tes itu sendiri, lalu membangun ulang `doc_counters` dari dokumen yang tersisa agar nomor dokumen tidak bolong atau bentrok.
- Prisma 7 memblokir `migrate reset` yang dijalankan agen AI kecuali ada variabel persetujuan. Jangan mengakalinya tanpa izin pemilik proyek.

---

## 2. Keadaan repo saat dokumen ini ditulis

```
## main...origin/main
 M frontend/next.config.ts        <- perubahan pemilik proyek, belum di-commit
?? SOFTENG_TESTCASE.md            <- dokumen tugas UAT, belum di-commit
?? HANDOFF.md                     <- dokumen ini
```

- `frontend/next.config.ts` mendapat `allowedDevOrigins: ["*.ngrok-free.app", "*.ngrok-free.dev"]` (dibuat pemilik proyek, kemungkinan untuk membuka dev server lewat ngrok). Jangan dibatalkan.
- `SOFTENG_TESTCASE.md` adalah tugas kuliah UAT (lihat bagian 12 dokumen ini). Bukan bagian aplikasi.

### Riwayat commit

| Commit    | Isi                                                                       |
| --------- | ------------------------------------------------------------------------- |
| `039f2ea` | Fase 0: setup monorepo, Prisma 7, migrasi, seed, proxy FE-BE              |
| `dd11755` | Fase 1: auth, RBAC, layout per role                                       |
| `68854ed` | Tambah PROGRESS.md                                                        |
| `5dec2ac` | Fase 2: data master (cabang, user, kategori, produk)                      |
| `6056011` | Fase 3: stock service, stok masuk, tampilan stok                          |
| `9cd6ed1` | Fase 4: transfer stok                                                     |
| `d115ddf` | Ganti nama role: SuperAdmin → Admin Cabang, Pegawai → Pegawai Cabang      |
| `dd52e9c` | Status stok tiga tingkat (Aman/Menipis/Habis), larangan ubah role sendiri |
| `60fc842` | Perbaiki nama role: Admin Cabang → Admin Gudang                           |
| `80e6403` | Fase 5: stok opname                                                       |
| `067f6f9` | PROGRESS.md: hash commit Fase 5                                           |
| `c624a27` | Fase 6: riwayat pergerakan stok                                           |
| `5df1082` | Fase 7: dashboard                                                         |
| `60c6c54` | Fase 8: laporan stok dan distribusi                                       |
| `f7263a5` | Fase 9: tes integrasi backend (Vitest + Supertest) dan README             |
| `3dc8583` | Tambah WBS.md                                                             |

### Dokumen di root

| File                  | Isi                                                                                                       |
| --------------------- | --------------------------------------------------------------------------------------------------------- |
| `CLAUDE.md`           | 3 aturan kerja agen (lihat bagian 1)                                                                      |
| `INSTRUCTION.md`      | Spesifikasi lengkap (983 baris). **§14 berisi semua keputusan tambahan dan detail implementasi per fase** |
| `PROGRESS.md`         | Status fase, cara menjalankan, keputusan/penyimpangan, masalah terbuka, langkah berikutnya                |
| `README.md`           | Instalasi, database, menjalankan, pengujian, fitur per halaman, catatan dependensi                        |
| `WBS.md`              | Work Breakdown Structure bernomor bertingkat (14 paket kerja)                                             |
| `SOFTENG_TESTCASE.md` | Tugas UAT: user story, 3 scenario, hasil eksekusi, bug report BUG-001 (simulasi)                          |
| `HANDOFF.md`          | Dokumen ini                                                                                               |

---

## 3. Ringkasan sistem

Aplikasi web untuk mengelola inventaris di banyak cabang.

- Ada satu **gudang utama** (kode `GDG`, secara teknis juga baris di tabel `branches` dengan `is_main = true`). Ini satu-satunya tempat stok masuk dari supplier.
- Stok didistribusikan **hanya satu arah: gudang utama → cabang** lewat transfer stok. Tidak ada transfer antar cabang dan tidak ada fitur retur.
- Ketepatan stok dijaga lewat **stok opname** yang diverifikasi.
- Setiap perubahan stok tercatat di **`stock_movements`** (buku besar, append-only).

### Role

| Role           | Nilai enum       | Cabang                                 | Ringkasan hak                                                                                                                |
| -------------- | ---------------- | -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Owner          | `OWNER`          | wajib `NULL`                           | Semua, termasuk kelola Cabang dan User                                                                                       |
| Admin Gudang   | `ADMIN_GUDANG`   | wajib `NULL`                           | Sama dengan Owner **tanpa** menu Cabang dan User. Boleh lebih dari satu akun                                                 |
| Pegawai Cabang | `PEGAWAI_CABANG` | tepat 1 cabang non-gudang, atau `NULL` | Hanya cabangnya sendiri. Bila `branch_id = NULL` hanya melihat `/menunggu-penugasan` (semua API data selain `/auth/*` → 403) |

Sejarah nama: role tengah dulu bernama "SuperAdmin", lalu "Admin Cabang", lalu menjadi **Admin Gudang**. "Pegawai" menjadi **Pegawai Cabang**. Nama lama di commit lama berarti nama baru. Nilai enum lama (`SUPERADMIN`, `PEGAWAI`) ditolak API dengan 400.

### Matriks akses (ringkas, lengkapnya `INSTRUCTION.md` §3.2)

| Fitur                                         | Owner           | Admin Gudang    | Pegawai Cabang                       |
| --------------------------------------------- | --------------- | --------------- | ------------------------------------ |
| Dashboard                                     | semua cabang    | semua cabang    | cabangnya                            |
| Produk & Kategori                             | CRUD            | CRUD            | —                                    |
| Stok per cabang `/stok`                       | ya              | ya              | `/inventaris` (cabangnya, read-only) |
| Cabang, User                                  | ya              | —               | —                                    |
| Stok Masuk                                    | ya              | ya              | —                                    |
| Transfer: setujui/tolak/kirim, kirim langsung | ya              | ya              | —                                    |
| Transfer: ajukan, batalkan (DIAJUKAN), terima | —               | —               | ya (cabangnya)                       |
| Opname: buat                                  | cabang mana pun | cabang mana pun | cabangnya                            |
| Opname: verifikasi                            | lihat §5.4      | lihat §5.4      | —                                    |
| Riwayat                                       | semua           | semua           | cabangnya                            |
| Laporan                                       | ya              | ya              | — (halaman 403)                      |

---

## 4. Tech stack dan versi terpasang

| Bagian             | Versi / pilihan                                                                                                   |
| ------------------ | ----------------------------------------------------------------------------------------------------------------- |
| Node.js            | ≥ 20.19 (diuji Node 24.18)                                                                                        |
| Monorepo           | npm workspaces (`backend`, `frontend`), npm 11                                                                    |
| Backend            | Express 5.3 (ESM, `"type": "module"`), TypeScript ~6.0.3, dijalankan dengan `tsx`                                 |
| ORM                | **Prisma 7.10.1** + `@prisma/adapter-pg` 7.10.1 (bukan Prisma 6, bukan RC 8)                                      |
| Database           | PostgreSQL 18 di Windows (service port 5432), **tanpa Docker**                                                    |
| Auth               | JWT (`jsonwebtoken`) di cookie httpOnly `token`, bcrypt cost 10                                                   |
| Validasi           | Zod 4.6 (backend dan frontend)                                                                                    |
| Frontend           | **Next.js 16.4.6** (App Router), React 19.3.1                                                                     |
| UI                 | Tailwind 4.3.5, shadcn/ui style **`base-nova` (Base UI, bukan Radix)**, lucide-react, sonner (toast), next-themes |
| Data fetching/form | TanStack Query 5, React Hook Form 7 + `@hookform/resolvers`                                                       |
| Grafik             | Recharts **3.10.1 (versi dikunci)**                                                                               |
| Tes                | Vitest **5.0.5** + Supertest **7.3.1** + `@types/supertest` 7.2.1 (versi dikunci)                                 |
| Lint/format        | ESLint 9, typescript-eslint 8, Prettier 3                                                                         |

Penyimpangan versi yang disengaja (`PROGRESS.md` §3): TypeScript 6 (bukan 7, karena typescript-eslint belum mendukung), Prisma 7.10.1 (tag `latest` adalah RC), ESLint 9, `@types/node` 24.

---

## 5. Aturan bisnis inti (yang paling sering dilanggar bila lupa)

Lengkapnya di `INSTRUCTION.md` §4, §5, dan §14.

### 5.1 Prinsip teknis

1. **Stok tidak pernah diubah langsung.** Satu-satunya jalan adalah `stockService.applyMovement(tx, input)` di `backend/src/services/stockService.ts`. Fungsi ini memastikan baris `branch_stocks` ada (`INSERT … ON CONFLICT DO NOTHING`), menguncinya (`SELECT … FOR UPDATE`), menolak saldo negatif (**422 `INSUFFICIENT_STOCK`**) atau melebihi int32 (**422 `STOCK_OVERFLOW`**), memperbarui qty, lalu menulis satu baris `stock_movements` dengan `balance_after`. `delta` bertanda, tidak boleh 0 atau desimal.
2. Setiap aksi yang mengubah stok berjalan dalam **satu `prisma.$transaction`**. Item diproses **urut `productId`** agar urutan penguncian konsisten (anti-deadlock).
3. Transisi status: baris dokumen dikunci (`FOR UPDATE`) lalu status **dibaca ulang di dalam transaksi**. Transisi tidak valid atau aksi ganda → **409 `INVALID_TRANSITION`**.
4. Semua input divalidasi Zod di backend.
5. Format error: `{ "error": { "code": "STRING", "message": "..." } }`. Status: 400 validasi, 401, 403, 404, 409 konflik/aturan bisnis, 422 stok tidak cukup/negatif. Error Prisma/PG dipetakan: `P2002` unique → 409, `23514` check → 422/409, FK → 409 "Data masih dipakai oleh data lain."
6. Waktu disimpan `timestamptz` (UTC), ditampilkan dan difilter dengan **batas hari Asia/Jakarta (WIB)** lewat `backend/src/utils/datetime.ts`. Koneksi Prisma memaksa **`options: "-c timezone=UTC"`** (`backend/src/config/prisma.ts`). Tanpa ini filter tanggal bergeser karena zona sesi PG di mesin ini `Asia/Bangkok`.
7. Qty selalu integer; satuan hanya label.
8. Respons: objek tunggal `{ data: ... }`, daftar `{ data, meta: { page, pageSize, total } }` dengan `?page=&pageSize=`. Logout → 204.

### 5.2 Nomor dokumen

Format `PREFIX-YYYYMMDD-NNNN` (`SI` stok masuk, `TR` transfer, `OP` opname), urut per hari per prefix, tanggal **WIB hari pembuatan** (bukan tanggal faktur). `generateDocNo(tx, prefix)` di `backend/src/services/docNumber.ts` memakai satu query atomik `INSERT … ON CONFLICT (prefix, date) DO UPDATE SET last_seq = last_seq + 1 RETURNING last_seq` di dalam transaksi yang sama, sehingga counter ikut rollback bila gagal.

### 5.3 Transfer stok

```
DIAJUKAN ──(Pegawai batalkan)─────────────────→ DIBATALKAN
DIAJUKAN ──(Owner/Admin Gudang tolak + alasan)─→ DITOLAK
DIAJUKAN ──(Owner/Admin Gudang setujui)────────→ DISETUJUI   (isi qty_approved; stok belum berubah)
DISETUJUI ─(Owner/Admin Gudang kirim)──────────→ DIKIRIM     (stok gudang berkurang, TRANSFER_OUT)
DIKIRIM ───(Pegawai cabang tujuan terima)──────→ DITERIMA    (stok cabang bertambah, TRANSFER_IN)
Pengiriman langsung Owner/Admin Gudang ────────→ langsung DIKIRIM (qty_requested/approved = null, requested_at kosong)
```

- Jenis transfer: `origin = REQUEST` bila `requested_at` terisi, `DIRECT` bila kosong.
- Kirim: cek **semua** item, kalau ada yang kurang tolak seluruhnya **422** dengan daftar SKU yang kurang; status, stok, dan nomor dokumen tidak berubah.
- Terima: `0 ≤ qty_received ≤ qty_sent`, bawaan = `qty_sent`. **Selisih kirim tidak menjadi movement**, hanya tercatat (`shortfall`) dan tampil di Laporan Distribusi.
- Item ber-qty 0 tidak membuat movement. Setujui/Kirim butuh minimal satu item > 0.
- Yang menolak dicatat di `approved_by/approved_at` (tidak ada kolom terpisah).
- Pegawai Cabang yang membuka transfer/dokumen cabang lain mendapat **404**.
- Produk ganda dalam satu dokumen ditolak 400; qty per item 1–1.000.000; maksimal 200 baris.

### 5.4 Stok opname

- Status `MENUNGGU` → `DISETUJUI` / `DITOLAK`. **Hanya satu `MENUNGGU` per cabang** (409 `OPNAME_PENDING_EXISTS`, dijaga juga oleh unique index parsial).
- `qty_system` dibaca server saat simpan. Hanya produk yang diisi `qty_fisik` yang disimpan; item selisih 0 tetap disimpan tanpa movement.
- **Setujui menerapkan selisih ke stok saat ini** (bukan menimpa dengan qty fisik). Bila hasilnya negatif → 422, opname tetap MENUNGGU.
- Tolak: catatan verifikasi wajib.
- **Siapa yang boleh memverifikasi bergantung pada role pembuat** (`backend/src/modules/opnames/verifyRules.ts`):
  - dibuat Pegawai Cabang → Admin Gudang atau Owner;
  - dibuat Admin Gudang → **hanya Owner** (termasuk bukan Admin Gudang pembuatnya);
  - dibuat Owner → **hanya Owner** (boleh menyetujui buatannya sendiri).
  - Selain itu 403 `OPNAME_APPROVER_NOT_ALLOWED`. Detail opname mengirim `canVerify` dan `verifierRoles` untuk UI.
- Tidak ada endpoint batal/ubah/hapus opname. Retur tidak punya fitur sendiri (dicatat lewat keterangan opname).

### 5.5 Cabang dan user

- Gudang utama: tepat satu (`branches_single_main` partial unique index), tidak bisa dinonaktifkan, tidak boleh punya pegawai.
- Kode cabang: huruf besar + angka, 2–20 karakter, unik, **tidak bisa diubah**. Di UI selalu `KODE — Nama` (helper `formatBranch`).
- Nonaktif cabang ditolak 409 bila ada transfer ke cabang itu berstatus DISETUJUI/DIKIRIM. Bila berhasil, dalam satu transaksi: pegawainya di-set `branch_id = NULL`, request DIAJUKAN → DIBATALKAN ("Cabang dinonaktifkan"), opname MENUNGGU → DITOLAK ("Cabang dinonaktifkan"). Respons memuat `effects`. Aktifkan kembali tidak mengembalikan pegawai.
- User: password 8–72 karakter. Owner tidak bisa menonaktifkan diri sendiri (`SELF_DEACTIVATE`) atau mengubah role sendiri (`SELF_ROLE_CHANGE`); selalu minimal 1 Owner aktif (`LAST_OWNER`). Middleware auth memuat ulang user dari DB tiap request, jadi penonaktifan berlaku seketika (401).
- Login gagal selalu 401 dengan pesan sama; akun nonaktif baru diberi tahu ("Akun Anda dinonaktifkan. Hubungi Owner.") setelah password benar.

### 5.6 Produk dan status stok

- Produk master global; stok per cabang di `branch_stocks`. Hapus produk ditolak 409 bila sudah punya movement **atau** tercantum di dokumen transfer/opname → nonaktifkan saja. SKU dan nama kategori unik tanpa memedulikan huruf besar/kecil.
- Produk nonaktif tidak bisa dipilih di dokumen baru, tetapi dokumen DISETUJUI/DIKIRIM yang sudah ada tetap bisa dikirim/diterima.
- **Tiga status stok** (satu sumber: `backend/src/modules/stocks/status.ts`, versi SQL `statusSql.ts`):
  - **Habis** (merah): produk aktif, qty 0 (berapa pun stok minimumnya). Produk tanpa baris `branch_stocks` dianggap qty 0.
  - **Menipis** (kuning): produk aktif, `0 < qty < min_stock` (hanya bila `min_stock > 0`).
  - **Aman**: selain itu. Produk nonaktif selalu Aman.
  - Dashboard dan laporan menampilkan Menipis dan Habis **terpisah**. Hitungan per pasangan cabang × produk.

### 5.7 Dashboard dan laporan

- `GET /dashboard` satu endpoint, bentuk respons menurut role (`scope: "ADMIN"` / `"PEGAWAI"`). Grafik: qty dikirim per cabang tujuan untuk transfer DIKIRIM/DITERIMA dalam 30 hari WIB terakhir (seri tunggal, tanpa legenda, warna `#2a78d6` terang / `#3987e5` gelap, ada tombol "Lihat tabel"). Tanpa polling (`staleTime: 0`).
- Laporan Stok: dihitung dari buku besar. `opening` = jumlah movement sebelum 00:00 WIB tanggal mulai; `closing` = opening + pergerakan periode; untuk periode yang berakhir hari ini `closing` = `branch_stocks.qty` (teruji). Hanya pasangan dengan stok awal ≠ 0 atau ada pergerakan. Status dihitung dari stok **akhir periode**.
- Laporan Distribusi: transfer DIKIRIM/DITERIMA dengan `sent_at` dalam periode, per cabang tujuan; baris request dan "Pengiriman langsung" terpisah per cabang; qty diterima dan selisih hanya dari transfer DITERIMA. Rekap status pengajuan: transfer dari request, difilter `requested_at`, enam status.
- `from`/`to` wajib (YYYY-MM-DD), periode bawaan di UI: tanggal 1 bulan berjalan s.d. hari ini. Tanpa paginasi. **Ekspor CSV/PDF belum dikerjakan (di luar lingkup).**

---

## 6. Skema database

`backend/prisma/schema.prisma`. Generator `provider = "prisma-client"` dengan output `../src/generated/prisma` (di-gitignore; import dari path ini, bukan `@prisma/client`). Datasource URL diatur di `backend/prisma.config.ts` (`import "dotenv/config"`), seed via `migrations.seed = "tsx prisma/seed.ts"`.

- **Enum:** `Role`, `TransferStatus` (DIAJUKAN, DISETUJUI, DITOLAK, DIBATALKAN, DIKIRIM, DITERIMA), `OpnameStatus` (MENUNGGU, DISETUJUI, DITOLAK), `MovementType` (MASUK, TRANSFER_OUT, TRANSFER_IN, OPNAME), `RefType` (STOCK_IN, TRANSFER, OPNAME).
- **Model:** `Branch`, `User`, `Category`, `Product`, `BranchStock`, `StockIn`, `StockInItem`, `StockTransfer`, `StockTransferItem` (termasuk `qty_approved` tambahan), `StockOpname`, `StockOpnameItem`, `StockMovement`, `DocCounter`.
- **Migrasi:** `20261111074415_init`, `20261111074425_db_constraints` (constraint §6.1), `20261111230000_rename_roles`, `20261112000000_rename_admin_gudang`.
- **Constraint DB (§6.1):** `branches_single_main`, `branch_stocks_qty_nonneg`, `stock_in_items_qty_pos`, `transfer_items_qty_nonneg` (termasuk `qty_received ≤ qty_sent` dan `qty_approved ≥ 0`), `opname_items_qty_nonneg`, `transfers_diff_branch`, `stock_opnames_one_pending`. Validasi tetap dilakukan di service; constraint hanya jaring pengaman.
- **Seed** (`prisma/seed.ts`, idempotent): cabang `GDG` (Gudang Utama), `CB01`, `CB02`; 5 user; 3 kategori; 10 produk; 1 stok masuk contoh (`PT Supplier Contoh`, 9 produk) lewat `createStockIn`, hanya bila belum ada stok masuk. ATK-004 dan ELK-002 sengaja di bawah minimum, MKN-003 tanpa stok.

---

## 7. Menjalankan proyek

### Konfigurasi

`backend/.env` (dibuat sendiri, tidak di-commit; contoh di `backend/.env.example`):

```
DATABASE_URL="postgresql://postgres:PASSWORD_ANDA@localhost:5432/softeng_inventaris?schema=public"
DATABASE_URL_TEST="postgresql://postgres:PASSWORD_ANDA@localhost:5432/softeng_inventaris_test?schema=public"
JWT_SECRET="ganti-ini"
JWT_EXPIRES_IN="1d"
PORT=4000
SEED_DEFAULT_PASSWORD="password123"
```

`frontend/.env.local` (tidak di-commit; contoh di `frontend/.env.example`): `BACKEND_URL="http://localhost:4000"`. Next.js mem-proxy `/api/*` ke `BACKEND_URL` lewat `rewrites` di `next.config.ts`, sehingga cookie same-origin dan tidak perlu CORS. Variabel environment proses mengalahkan `.env.local`.

### Perintah (dari root, PowerShell)

```powershell
npm install
npm run db:migrate       # prisma migrate dev + prisma generate
npm run db:seed          # idempotent
npm run dev:be           # Express  http://localhost:4000
npm run dev:fe           # Next.js  http://localhost:3000
```

| Perintah                                      | Fungsi                                                       |
| --------------------------------------------- | ------------------------------------------------------------ |
| `npm run db:generate`                         | `prisma generate` saja                                       |
| `npm run db:deploy --workspace backend`       | `prisma migrate deploy` + generate (setelah `git pull`)      |
| `npm run db:reset`                            | **Menghapus semua data** di `DATABASE_URL`. Jangan di DB dev |
| `npm run lint` / `typecheck` / `format:check` | Pemeriksaan kualitas (harus bersih sebelum commit)           |
| `npm test`                                    | Tes integrasi backend (18 tes) pada DB tes                   |

Cek koneksi: `http://localhost:3000/api/health` → `{"status":"ok","database":"up",...}` (`SELECT 1`).

npm 11 memblokir install script; paket yang disetujui ada di `allowScripts` root: `bcrypt`, `prisma`, `@prisma/engines`, `esbuild`. Backend tidak punya script `build` (dijalankan dengan `tsx`, `moduleResolution: Bundler`).

### Akun seed (password `password123`)

| Role           | Email                          | Nama                | Cabang |
| -------------- | ------------------------------ | ------------------- | ------ |
| Owner          | `owner@softeng.local`          | Owner               | —      |
| Admin Gudang   | `admingudang1@softeng.local`   | Admin Gudang 1      | —      |
| Admin Gudang   | `admingudang2@softeng.local`   | Admin Gudang 2      | —      |
| Pegawai Cabang | `pegawaicabang1@softeng.local` | Pegawai Cabang CB01 | CB01   |
| Pegawai Cabang | `pegawaicabang2@softeng.local` | Pegawai Cabang CB02 | CB02   |

---

## 8. Peta kode

### Backend (`backend/`)

```
prisma.config.ts, prisma/schema.prisma, prisma/seed.ts, prisma/migrations/
vitest.config.ts                      (menimpa DATABASE_URL dengan DATABASE_URL_TEST)
src/server.ts, src/app.ts             (app.ts merakit semua router di bawah /api)
src/config/env.ts                     (Zod env, PORT default 4000)
src/config/prisma.ts                  (singleton PrismaClient + PrismaPg, timezone=UTC)
src/middlewares/                      auth.ts (authenticate + requireAssignedBranch), requireRole.ts, validate.ts, errorHandler.ts
src/services/stockService.ts          SATU-SATUNYA tempat mengubah stok
src/services/docNumber.ts             generateDocNo
src/utils/                            datetime (batas hari WIB), errors, http, jwt, pagination, password, scope (resolveBranchId)
src/types/express.d.ts                req.user
src/modules/<modul>/                  routes.ts, controller.ts, service.ts, schema.ts
   auth, branches, users, categories, products, stocks (+status.ts, statusSql.ts),
   stock-ins, transfers, opnames (+verifyRules.ts), movements, dashboard, reports
tests/                                global-setup.ts, setup.ts, helpers/{session,fixtures}.ts,
                                      stock-flow.test.ts (skenario 1–8), lifecycle.test.ts (9–14),
                                      doc-numbers.test.ts (15), reports.test.ts (3 tes)
```

Scoping Pegawai Cabang: `branchId` selalu diambil dari `req.user.branchId` di server (`utils/scope.ts`); `branchId` dari client diabaikan.

### Endpoint (`/api`, lengkapnya `INSTRUCTION.md` §7 dan §14)

- `auth`: `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`
- `branches`: `GET /` (Owner+Admin Gudang), `GET /:id`, `POST /`, `PATCH /:id`, `PATCH /:id/deactivate|activate` (Owner)
- `users` (Owner): `GET /`, `GET /:id`, `POST /`, `PATCH /:id`, `PATCH /:id/deactivate|activate`
- `categories` (Owner+Admin Gudang): CRUD
- `products`: `GET /` (semua; Pegawai hanya aktif), `GET /:id`, `POST`, `PATCH /:id`, `PATCH /:id/deactivate|activate`, `DELETE /:id`
- `stocks`: `GET /` (`branchId`, `productId`, `q`, `status=AMAN|MENIPIS|HABIS`, `lowOnly=true`)
- `stock-ins` (Owner+Admin Gudang): `GET /`, `GET /:id`, `POST /` (final, tanpa edit/hapus)
- `transfers`: `GET /`, `GET /:id`, `POST /requests`, `POST /direct`, `POST /:id/cancel|approve|reject|send|receive`
- `opnames`: `GET /`, `GET /:id`, `GET /prefill?branchId=`, `POST /`, `POST /:id/approve|reject`
- `movements`: `GET /` (read-only, filter cabang/produk/tipe/tanggal)
- `dashboard`: `GET /` (`branchId` opsional untuk admin)
- `reports` (Owner+Admin Gudang): `GET /stock`, `GET /distribution` (`from`, `to` wajib, `branchId` opsional)
- `GET /api/health`

Rute data tak dikenal: 401 tanpa login, 404 dengan login.

### Frontend (`frontend/src/`)

```
app/login, app/menunggu-penugasan, app/page.tsx
app/(app)/layout.tsx                  AppShell (penjaga: 401 -> /login, tanpa cabang -> /menunggu-penugasan, role salah -> 403 di tempat)
app/(app)/[...slug]                   penangkap route yang tidak ada (penjaga tetap berlaku)
app/(app)/{dashboard, produk, produk/baru, produk/[id], kategori, stok, inventaris,
          cabang(/baru,/[id]), users(/baru,/[id]), stok-masuk(/baru,/[id]),
          transfer, transfer/kirim, transfer/[id], request-stok, request-stok/baru,
          opname(/baru,/[id]), riwayat, laporan/stok, laporan/distribusi, 403}
components/<area>/                    auth, branches, categories, dashboard, data (DataTable, ConfirmDialog,
                                      FormField, PageHeader, StatusBadge), layout, movements, opnames,
                                      products, reports, stock-ins, stocks, transfers, users, ui (shadcn)
hooks/use-*.ts                        satu hook TanStack Query per modul
lib/apiClient.ts, lib/auth.ts (ROLE_LABEL, homePathFor), lib/permissions.ts (menu per role),
lib/format.ts (formatBranch, tanggal WIB, firstOfMonthJakarta), lib/types.ts, lib/query.ts
```

Menu sidebar (`lib/permissions.ts`):

- **Owner:** Dashboard, Produk (Produk, Kategori), Stok Cabang, Cabang, User, Stok Masuk, Transfer Stok (Semua Pengajuan, Form Pengiriman), Stok Opname, Riwayat Stok, Laporan (Stok, Distribusi).
- **Admin Gudang:** sama tanpa Cabang dan User.
- **Pegawai Cabang:** Dashboard, Inventaris, Request Stok (Buat Request, Request Saya, Kiriman Masuk `?tab=masuk`), Stok Opname, Riwayat Stok.

Pedoman UI: Bahasa Indonesia, angka `id-ID`, tanggal WIB, badge status berwarna konsisten (DIAJUKAN kuning, DISETUJUI biru, DIKIRIM ungu, DITERIMA hijau, DITOLAK/DIBATALKAN merah/abu, MENUNGGU kuning), dialog konfirmasi untuk aksi berisiko, toast menampilkan `error.message` backend, layout responsif (sidebar jadi drawer; tabel diringkas di < 768px tanpa scroll samping).

---

## 9. Jebakan teknis yang perlu diketahui

**Prisma 7**

- Jangan pakai pola Prisma 6: tidak ada `prisma-client-js`, `.env` tidak dimuat otomatis, `migrate dev` tidak menjalankan generate/seed, `$use` sudah dihapus (pakai `$extends`).
- `PrismaClient` wajib dengan adapter `PrismaPg`. Raw SQL (`$queryRaw`/`$executeRaw`) dipakai untuk penguncian baris dan agregasi laporan.

**Next.js 16 dan shadcn base-nova**

- `cacheComponents: true` dan `partialPrefetching: true` (bawaan template) aktif. Halaman dinamis butuh `Suspense` (sudah ada di `(app)/layout.tsx`).
- **Halaman sebelumnya tetap ter-mount tetapi tersembunyi** setelah navigasi client. Pengujian browser harus memakai pemilih yang hanya mencocokkan elemen terlihat (`h1:visible`, `.filter({ visible: true })`, label `{ exact: true }`).
- Komponen shadcn memakai prop **`render`**, bukan `asChild` (contoh `<Button render={<Link href="…" />} nativeButton={false}>`).
- Sel `Table` shadcn bawaannya `whitespace-nowrap`; pakai `whitespace-normal` untuk sel panjang di layar sempit.
- Halaman detail memakai `mutateAsync` dan me-remount form lewat `key={updatedAt}` setelah simpan (callback `mutate()` bisa hilang).
- Di daftar user (dan daftar lain), yang berupa tautan adalah **nama/no. dokumen**, bukan seluruh baris.
- Membuka `/login` saat sesi masih valid langsung mengarah ke `/dashboard`. Logout tidak mencabut JWT; token tetap berlaku sampai kedaluwarsa (akun nonaktif tetap ditolak karena user dimuat ulang tiap request).
- Bila `next dev` menolak start karena "existing server" padahal prosesnya sudah mati, itu kunci basi di `frontend/.next/dev`. Pastikan PID itu memang tidak ada sebelum menyentuh apa pun.
- `use-mobile.ts` bawaan shadcn diubah ke `useSyncExternalStore`; `globals.css` `--font-sans` diarahkan ke Geist. Variabel warna grafik `--chart-series`.

**Lingkungan Windows**

- Bash tool di Claude Code adalah Git Bash; heredoc besar sering gagal, jadi tulis file besar dengan tool Write.
- `psql` ada di `D:\PostgreSQL\18\bin\psql.exe`. Hapus `?schema=public` dari URL sebelum dipakai psql (psql menolak parameter itu).
- Git memberi peringatan LF→CRLF; tidak berpengaruh.

### Pengujian

- **Otomatis (di repo):** `npm test` → Vitest pada `softeng_inventaris_test`. `tests/global-setup.ts` menjalankan `DROP SCHEMA public CASCADE`, `prisma migrate deploy`, lalu seed. Pengaman: menolak bila `DATABASE_URL_TEST` kosong, sama dengan `DATABASE_URL`, atau nama DB tidak berakhiran `_test`. `fileParallelism: false`. `cross-env` sengaja tidak dipakai. Terakhir: 18/18 lulus.
- **Manual/E2E (tidak di repo):** skrip sementara memakai `playwright-core` dengan Microsoft Edge (`C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`), dipasang di folder scratchpad, bukan di repo. Skrip lama sudah terhapus bersama scratchpad.
- **Menjalankan stack uji tanpa mengganggu server dev:** backend dengan `DATABASE_URL` = URL tes dan `PORT=4100`, frontend `next dev -p 3100` dengan env `BACKEND_URL=http://localhost:4100`. Server dev pemilik proyek di port 3000/4000 jangan dihentikan.

---

## 10. Masalah terbuka dan keterbatasan yang disengaja

1. `npm run db:reset` hanya pernah diuji pada database tes.
2. Tes UI (Playwright) tidak ada di repo; pengujian UI manual.
3. `npm audit`: 12 temuan (2 low, 10 moderate), semuanya alat pengembangan (`typescript-eslint` → `minimatch`; CLI `shadcn` → `deepmerge`, `ts-morph`). Perbaikan butuh versi mayor, jadi hanya dicatat. ESLint 9 memberi peringatan "no longer supported".
4. Logout tidak mencabut JWT; tidak ada pembatasan percobaan login.
5. Kartu dashboard tidak bisa diklik (halaman daftar belum membaca filter dari URL).
6. Skenario nonaktif cabang dengan transfer terbuka hanya diuji di level API, belum lewat klik UI.
7. Backend belum punya langkah build untuk produksi; persiapan produksi belum dibahas di spec.

## 11. Di luar lingkup (jangan dikerjakan tanpa izin, `INSTRUCTION.md` §13)

Stok keluar karena penjualan/pemakaian, transfer antar cabang dan fitur retur, tipe movement barang hilang saat pengiriman, **ekspor laporan (CSV/Excel/PDF)**, notifikasi (email/real-time), tabel supplier terstruktur, audit log umum, harga/nilai stok.

Ide lanjutan yang sudah dicatat (semua perlu persetujuan dulu): ekspor laporan, tes browser Playwright di repo, menaikkan versi alat pengembangan untuk `npm audit`, persiapan produksi.

---

## 12. Dokumen tugas kuliah: `SOFTENG_TESTCASE.md`

Tugas UAT (materi "order cancellation and refund" yang dipetakan ke proyek ini), berbahasa Indonesia:

- **User story:** "Sebagai Owner, saya ingin mengelola akun pegawai, admin gudang, maupun owner lain…" dengan 3 acceptance criteria (pembuatan akun, penonaktifan akun, perlindungan akses Owner).
- **Scenario:** UAT-01 Owner membuat akun Pegawai Cabang (positif, Critical); UAT-02 nonaktif lalu aktifkan kembali akun pegawai (positif, High); UAT-03 Owner mencoba menonaktifkan/mengubah role akunnya sendiri (negatif, Critical). Tiap detail memuat Given/When/Then, preconditions dan data (Budi Santoso, `budi.santoso@uji.softeng.local`, `PasswordUji123`, CB01), steps, expected result, dan tabel **Hasil eksekusi** (Actual result, Status, Bug).
- **Hasil:** UAT-01 dan UAT-02 **Pass** (benar-benar dijalankan di browser pada database tes, 29 pemeriksaan lulus). **UAT-03 ditulis Fail dengan BUG-001, Critical atas permintaan pemilik proyek sebagai simulasi**; di aplikasi sebenarnya UAT-03 lulus. Dokumen menandai simulasi ini di catatan atas, kolom Actual result UAT-03, dan bagian 4. Jangan "memperbaiki" aplikasi untuk BUG-001 karena bug itu tidak ada.
- Tugas nomor 4 (tukar scenario dengan kelompok lain) sengaja tidak dikerjakan.

---

## 13. Langkah awal yang disarankan untuk agen berikutnya

1. Baca `CLAUDE.md`, lalu `INSTRUCTION.md` (terutama §3–§7 dan seluruh §14), lalu `PROGRESS.md` §3–§5.
2. Jalankan `git status` dan `git log --oneline -5` untuk memastikan keadaan masih sama dengan bagian 2 dokumen ini.
3. Pastikan kualitas masih hijau: `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm test`.
4. Tanyakan kepada pemilik proyek apa yang ingin dikerjakan. Untuk fitur baru, ajukan pertanyaan klarifikasi dulu, lalu catat keputusannya di `INSTRUCTION.md` §14 dan `PROGRESS.md`.
