# SOFTENG_TESTCASE.md — User Acceptance Testing (UAT)

**PROJECT:** Manajemen Inventaris Gudang dan Cabang

Dokumen ini memuat tugas kelompok pada materi _User Acceptance Testing_: satu user story dengan tiga acceptance criteria, tiga UAT scenario (dua positif dan satu negatif), detail setiap scenario, dan satu bug report untuk scenario negatif. Tugas nomor 4 (bertukar scenario dengan kelompok lain) tidak dikerjakan.

> **Catatan hasil:** UAT-01 dan UAT-02 dijalankan pada aplikasi (dengan database uji, bukan data yang sebenarnya) dan berstatus **Pass**. Hasil **Fail** pada UAT-03 dan BUG-001 adalah **skenario simulasi** untuk memenuhi tugas nomor 5: pada pengujian aplikasi yang sebenarnya UAT-03 berstatus Pass.
>
> Semua scenario ditulis dengan bahasa bisnis. Data uji memakai nama fiktif dan alamat email khusus pengujian, tidak ada data pribadi yang sebenarnya.

---

## 1. User Story dan Acceptance Criteria

### 1.1. User story

**Sebagai Owner, saya ingin mengelola akun pegawai, admin gudang, maupun owner lain, agar hanya orang yang berwenang yang dapat memakai aplikasi manajemen inventaris dan setiap orang hanya mengakses bagian yang menjadi tugasnya.**

### 1.2. Acceptance criteria

1. **Pembuatan akun.** Owner dapat membuat akun baru untuk setiap jenis peran (Pegawai Cabang, Admin Gudang, Owner). Akun Pegawai Cabang ditugaskan ke satu cabang. Akun yang baru dibuat muncul di daftar user dan pemiliknya dapat masuk memakai email dan password yang ditetapkan.
2. **Penonaktifan akun.** Owner dapat menonaktifkan akun seseorang. Akun yang dinonaktifkan tidak dapat lagi masuk maupun melanjutkan pemakaian aplikasi, dan dapat diaktifkan kembali oleh Owner.
3. **Perlindungan akses Owner.** Owner tidak dapat menonaktifkan akunnya sendiri atau mengubah perannya sendiri, sehingga aplikasi tidak pernah kehilangan Owner yang aktif. Aplikasi memberi petunjuk yang jelas dan tidak ada data yang berubah.

---

## 2. Daftar UAT Scenario

| ID     | Scenario                                                                                                  | Jenis   | Business role | Priority | Acceptance criteria |
| ------ | --------------------------------------------------------------------------------------------------------- | ------- | ------------- | -------- | ------------------- |
| UAT-01 | Owner membuat akun Pegawai Cabang baru dan pegawai tersebut dapat masuk                                   | Positif | Owner         | Critical | 1                   |
| UAT-02 | Owner menonaktifkan akun pegawai, pegawai tidak dapat memakai aplikasi lagi, lalu akun diaktifkan kembali | Positif | Owner         | High     | 2                   |
| UAT-03 | Owner mencoba menonaktifkan atau mengubah peran akunnya sendiri dan aplikasi mencegahnya                  | Negatif | Owner         | Critical | 3                   |

---

## 3. Detail UAT Scenario

### 3.1. Data uji yang dipakai bersama

| Data                     | Nilai                                                                           |
| ------------------------ | ------------------------------------------------------------------------------- |
| Lingkungan               | Aplikasi di komputer uji dengan database uji (bukan data yang sebenarnya)       |
| Akun Owner               | Owner Utama, email `owner@softeng.local`, password `password123`                |
| Cabang                   | CB01 — Cabang 01 (aktif)                                                        |
| Pegawai baru yang dibuat | Budi Santoso, email `budi.santoso@uji.softeng.local`, password `PasswordUji123` |

---

### 3.2. UAT-01 — Owner membuat akun Pegawai Cabang baru dan pegawai tersebut dapat masuk

**Jenis:** Positif · **Business role:** Owner · **Priority:** Critical

```gherkin
Scenario: Owner membuat akun Pegawai Cabang baru
  Given saya masuk sebagai Owner
  And akun dengan email budi.santoso@uji.softeng.local belum ada
  When saya menambah user "Budi Santoso" dengan peran Pegawai Cabang di CB01 — Cabang 01
  Then akun Budi Santoso muncul di daftar user dengan status Aktif
  And Budi Santoso dapat masuk dan hanya melihat menu untuk pegawai cabang
```

**Preconditions dan data**

- Aplikasi dan database uji berjalan.
- Penguji memiliki akun Owner Utama (`owner@softeng.local`).
- Cabang CB01 — Cabang 01 berstatus aktif.
- Belum ada akun dengan email `budi.santoso@uji.softeng.local`.
- Data akun baru: nama Budi Santoso, email `budi.santoso@uji.softeng.local`, password `PasswordUji123`, peran Pegawai Cabang, cabang CB01 — Cabang 01.

**Steps**

1. Buka halaman Masuk, isi Email dan Password milik Owner Utama, lalu klik Masuk.
2. Klik menu User di samping kiri, lalu klik Tambah User.
3. Isi Nama dengan "Budi Santoso" dan Email dengan "budi.santoso@uji.softeng.local".
4. Isi Password dengan "PasswordUji123".
5. Pilih Role "Pegawai Cabang" dan pilih Cabang "CB01 — Cabang 01".
6. Klik Simpan.
7. Kembali ke menu User dan ketik "Budi" di kolom pencarian.
8. Klik tombol keluar di pojok kanan atas. Pada halaman Masuk, isi email dan password Budi Santoso, lalu klik Masuk.

**Expected result**

- Setelah langkah 6 muncul pesan "User Budi Santoso berhasil dibuat." dan halaman detail Budi Santoso terbuka dengan label Pegawai Cabang dan status Aktif.
- Setelah langkah 7 daftar menampilkan satu baris: Budi Santoso, email `budi.santoso@uji.softeng.local`, Role Pegawai Cabang, Cabang CB01, Status Aktif.
- Setelah langkah 8 Budi Santoso berhasil masuk dan melihat tulisan "Selamat datang, Budi Santoso" beserta cabang CB01 — Cabang 01.
- Menu Budi Santoso hanya berisi Dashboard, Inventaris, Request Stok, Stok Opname, dan Riwayat Stok. Menu User, Produk, Cabang, dan Laporan tidak tampil.

**Hasil eksekusi**

| Actual result                                                                                                                                                                                          | Status | Bug  |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------ | ---- |
| Pesan "User Budi Santoso berhasil dibuat." muncul. Budi tampil di daftar (Pegawai Cabang, CB01, Aktif), berhasil masuk, dan menu hanya Dashboard, Inventaris, Request Stok, Stok Opname, Riwayat Stok. | Pass   | None |

---

### 3.3. UAT-02 — Owner menonaktifkan akun pegawai, lalu mengaktifkannya kembali

**Jenis:** Positif · **Business role:** Owner · **Priority:** High

```gherkin
Scenario: Akun pegawai yang dinonaktifkan tidak dapat dipakai lagi
  Given Budi Santoso sedang masuk di aplikasi
  And saya masuk sebagai Owner di jendela browser lain
  When saya menonaktifkan akun Budi Santoso
  Then Budi Santoso diminta masuk kembali dan tidak dapat masuk
  And setelah saya mengaktifkan akunnya, Budi Santoso dapat masuk lagi
```

**Preconditions dan data**

- Akun Budi Santoso (dari UAT-01) berstatus Aktif.
- Dua jendela browser terpisah (atau satu jendela biasa dan satu jendela penyamaran) agar Owner dan Budi dapat masuk bersamaan.
- Owner Utama sudah masuk di jendela B. Budi Santoso masuk di jendela A dan halaman Dashboard terbuka.

**Steps**

1. Di jendela B (Owner), buka menu User, cari "Budi Santoso", lalu klik nama "Budi Santoso" pada daftar.
2. Klik Nonaktifkan, lalu klik Nonaktifkan lagi pada kotak konfirmasi.
3. Di jendela A (Budi), muat ulang halaman Dashboard.
4. Buka halaman Masuk, isi email dan password Budi Santoso, lalu klik Masuk.
5. Di jendela B (Owner), pada halaman detail Budi Santoso, klik Aktifkan, lalu klik Aktifkan pada kotak konfirmasi.
6. Di jendela A (Budi), buka kembali halaman aplikasi. Bila diminta masuk, isi email dan password Budi Santoso, lalu klik Masuk.

**Expected result**

- Setelah langkah 2 muncul pesan "User dinonaktifkan." dan status Budi Santoso berubah menjadi Nonaktif. Kotak konfirmasi menyebut bahwa riwayat transaksinya tetap tersimpan.
- Setelah langkah 3 Budi Santoso tidak lagi dapat memakai halaman dan langsung diarahkan ke halaman Masuk.
- Setelah langkah 4 Budi Santoso tidak berhasil masuk dan melihat pesan "Akun Anda dinonaktifkan. Hubungi Owner."
- Setelah langkah 5 muncul pesan "User diaktifkan." dan status Budi Santoso kembali Aktif.
- Setelah langkah 6 Budi Santoso dapat memakai aplikasi lagi dan melihat Dashboard cabang CB01 — Cabang 01 seperti sebelumnya.

**Hasil eksekusi**

| Actual result                                                                                                                                                                                                                                   | Status | Bug  |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ---- |
| Pesan "User dinonaktifkan." muncul dan status menjadi Nonaktif. Budi diarahkan ke halaman Masuk dan melihat "Akun Anda dinonaktifkan. Hubungi Owner." Setelah diaktifkan, muncul "User diaktifkan." dan Budi dapat memakai Dashboard CB01 lagi. | Pass   | None |

---

### 3.4. UAT-03 — Owner mencoba menonaktifkan atau mengubah peran akunnya sendiri (negatif)

**Jenis:** Negatif · **Business role:** Owner · **Priority:** Critical

```gherkin
Scenario: Owner tidak dapat menonaktifkan atau mengubah peran akunnya sendiri
  Given saya masuk sebagai Owner Utama
  And saya membuka halaman detail akun saya sendiri
  When saya mencoba menonaktifkan akun saya
  And saya mencoba mengubah peran akun saya
  Then aplikasi mencegahnya dengan petunjuk yang jelas
  And akun dan peran saya tidak berubah sehingga aplikasi tetap memiliki Owner aktif
```

**Preconditions dan data**

- Owner Utama (`owner@softeng.local`) adalah Owner yang sedang masuk dan berstatus Aktif.
- Penguji tidak mengubah data akun lain selama scenario ini.

**Steps**

1. Masuk sebagai Owner Utama, klik menu User, lalu klik nama "Owner" pada daftar (akun milik sendiri, bertanda "Akun Anda" di halaman detail).
2. Perhatikan tombol Nonaktifkan di kanan atas, lalu arahkan kursor ke tombol itu dan coba klik.
3. Perhatikan isian Role pada formulir Data user.
4. Muat ulang halaman, lalu buka Dashboard.

**Expected result**

- Setelah langkah 2 tombol Nonaktifkan tidak dapat diklik (berwarna pudar). Saat kursor diarahkan muncul petunjuk "Anda tidak dapat menonaktifkan akun sendiri". Kotak konfirmasi tidak muncul dan status tetap Aktif.
- Setelah langkah 3 Role Owner tampil sebagai teks biasa (bukan pilihan yang dapat diubah) disertai keterangan "Role akun Anda sendiri tidak dapat diubah agar Anda tidak kehilangan akses."
- Setelah langkah 4 Owner Utama tetap masuk, tetap berstatus Aktif dengan peran Owner, dan seluruh menu Owner (termasuk User dan Cabang) masih tersedia.

**Hasil eksekusi**

| Actual result                                                                                                                                                                                                                                                                                           | Status | Bug               |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ----------------- |
| Tombol Nonaktifkan dapat diklik dan kotak konfirmasi muncul. Setelah dikonfirmasi muncul pesan "User dinonaktifkan." dan Owner langsung diminta masuk kembali. Saat mencoba masuk lagi muncul pesan "Akun Anda dinonaktifkan." sehingga tidak ada lagi Owner aktif. _(Hasil simulasi, lihat bagian 4.)_ | Fail   | BUG-001, Critical |

---

## 4. Bug Report

> **SIMULASI.** Hasil Fail pada UAT-03 dan bug report ini diandaikan untuk memenuhi tugas nomor 5 ("jika gagal, tulis satu bug report"). Pada pengujian aplikasi yang sebenarnya, UAT-03 berjalan sesuai harapan: aplikasi mencegah Owner menonaktifkan atau mengubah peran akunnya sendiri.

### 4.1. BUG-001: Owner dapat menonaktifkan akunnya sendiri

| Field               | Isi                                                                                                                                                                                                                                                                                                                                       |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Title               | Owner dapat menonaktifkan akunnya sendiri sehingga aplikasi kehilangan seluruh Owner aktif                                                                                                                                                                                                                                                |
| Found in            | UAT-03 (Owner mencoba menonaktifkan atau mengubah peran akunnya sendiri), dilaporkan oleh Owner                                                                                                                                                                                                                                           |
| Environment         | Pengujian di komputer uji, database uji, aplikasi versi 0.1.0 (commit `3dc8583`), Microsoft Edge di Windows 11                                                                                                                                                                                                                            |
| Steps to reproduce  | 1. Masuk sebagai Owner Utama (`owner@softeng.local`) yang menjadi satu-satunya Owner aktif. 2. Buka menu User, lalu klik nama "Owner" (akun sendiri). 3. Klik tombol Nonaktifkan, lalu klik Nonaktifkan pada kotak konfirmasi. 4. Keluar, lalu coba masuk kembali sebagai Owner Utama.                                                    |
| Expected result     | Tombol Nonaktifkan tidak dapat diklik dengan petunjuk "Anda tidak dapat menonaktifkan akun sendiri". Akun tetap Aktif dan Owner tetap dapat memakai aplikasi.                                                                                                                                                                             |
| Actual result       | Tombol Nonaktifkan dapat diklik dan kotak konfirmasi muncul. Setelah dikonfirmasi muncul pesan "User dinonaktifkan." dan Owner langsung diminta masuk kembali. Saat mencoba masuk lagi muncul pesan "Akun Anda dinonaktifkan." Tidak ada lagi Owner aktif sehingga menu User, Cabang, dan pengelolaan akun tidak dapat dipakai siapa pun. |
| Severity / Priority | Critical / High: seluruh akses pengelolaan akun hilang dan pemulihannya memerlukan campur tangan di luar aplikasi, sehingga menghalangi rilis                                                                                                                                                                                             |
| Attachments         | Tangkapan layar halaman detail akun Owner sebelum dan sesudah penonaktifan, serta tangkapan layar pesan di halaman Masuk (akan dilampirkan bila bug ini benar-benar terjadi)                                                                                                                                                              |

---

## 5. Pemeriksaan terhadap Checklist Soal

| Checklist                                                        | Terpenuhi oleh                                                                                         |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Bahasa bisnis, tanpa istilah teknis                              | Seluruh scenario ditulis dari sudut pandang Owner, tanpa kode status, nama tabel, atau perintah teknis |
| Minimal satu scenario negatif                                    | UAT-03                                                                                                 |
| Setiap scenario punya expected result yang dapat dicek           | Bagian 3.2–3.4: pesan, status, dan menu yang tampil disebut secara spesifik                            |
| Data uji bernama, bukan data nyata                               | Bagian 3.1: Owner Utama, Budi Santoso, CB01 — Cabang 01, email `@uji.softeng.local`                    |
| User story dengan tiga acceptance criteria (tugas 1)             | Bagian 1                                                                                               |
| Tiga UAT scenario dengan ID, scenario, role, priority (tugas 2)  | Bagian 2                                                                                               |
| Detail scenario: preconditions, steps, expected result (tugas 3) | Bagian 3 (semua scenario)                                                                              |
| Bug report dengan severity dan priority (tugas 5)                | Bagian 4 (simulasi)                                                                                    |
