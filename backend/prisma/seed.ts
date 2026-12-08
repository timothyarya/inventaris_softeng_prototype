import "dotenv/config";
import bcrypt from "bcrypt";
import { env } from "../src/config/env";
import { prisma } from "../src/config/prisma";
import { jakartaDate } from "../src/utils/datetime";
import { createStockIn } from "../src/modules/stock-ins/service";

// Seed: cabang, user, kategori, produk, dan 1 stok masuk contoh ke gudang (lewat stockService,
// sehingga movement ikut tercatat).
// Idempotent: aman dijalankan berulang kali (upsert, tidak menimpa data yang sudah ada).

const BRANCHES = [
  { code: "GDG", name: "Gudang Utama", address: "Jl. Gudang Raya No. 1, Jakarta", isMain: true },
  { code: "CB01", name: "Cabang 01", address: "Jl. Contoh Satu No. 10, Jakarta", isMain: false },
  { code: "CB02", name: "Cabang 02", address: "Jl. Contoh Dua No. 20, Bandung", isMain: false },
];

const CATEGORIES = ["Aksesoris HP", "Pengisian Daya", "Sparepart"];

const PRODUCTS = [
  {
    sku: "AKS-001",
    name: "Tempered Glass Full Cover",
    category: "Aksesoris HP",
    unit: "pcs",
    minStock: 50,
    costPrice: 8000,
  },
  {
    sku: "AKS-002",
    name: "Softcase Silikon Bening",
    category: "Aksesoris HP",
    unit: "pcs",
    minStock: 40,
    costPrice: 6500,
  },
  {
    sku: "AKS-003",
    name: "Casing Anti-Crack Magsafe",
    category: "Aksesoris HP",
    unit: "pcs",
    minStock: 25,
    costPrice: 22000,
  },
  {
    sku: "AKS-004",
    name: "Earphone Kabel 3.5mm",
    category: "Aksesoris HP",
    unit: "pcs",
    minStock: 20,
    costPrice: 18000,
  },
  {
    sku: "AKS-005",
    name: "TWS Bluetooth 5.3",
    category: "Aksesoris HP",
    unit: "pcs",
    minStock: 15,
    costPrice: 65000,
  },
  {
    sku: "CHG-001",
    name: "Kabel Data USB-C Fast Charging 1m",
    category: "Pengisian Daya",
    unit: "pcs",
    minStock: 30,
    costPrice: 12000,
  },
  {
    sku: "CHG-002",
    name: "Kabel Data Lightning 1m",
    category: "Pengisian Daya",
    unit: "pcs",
    minStock: 25,
    costPrice: 14000,
  },
  {
    sku: "CHG-003",
    name: "Kepala Charger 20W Type-C",
    category: "Pengisian Daya",
    unit: "pcs",
    minStock: 20,
    costPrice: 35000,
  },
  {
    sku: "CHG-004",
    name: "Power Bank 10.000 mAh",
    category: "Pengisian Daya",
    unit: "pcs",
    minStock: 10,
    costPrice: 95000,
  },
  {
    sku: "CHG-005",
    name: "Adapter OTG Type-C",
    category: "Pengisian Daya",
    unit: "pcs",
    minStock: 30,
    costPrice: 7500,
  },
  {
    sku: "SPR-001",
    name: "LCD Fullset Universal Android",
    category: "Sparepart",
    unit: "pcs",
    minStock: 10,
    costPrice: 145000,
  },
  {
    sku: "SPR-002",
    name: "Baterai Tanam 5000 mAh",
    category: "Sparepart",
    unit: "pcs",
    minStock: 15,
    costPrice: 55000,
  },
  {
    sku: "SPR-003",
    name: "Fleksibel On/Off & Volume",
    category: "Sparepart",
    unit: "pcs",
    minStock: 20,
    costPrice: 11000,
  },
  {
    sku: "SPR-004",
    name: "Lem LCD T7000 50ml",
    category: "Sparepart",
    unit: "pcs",
    minStock: 15,
    costPrice: 16000,
  },
  {
    sku: "SPR-005",
    name: "Konektor Charger Type-C Board",
    category: "Sparepart",
    unit: "pcs",
    minStock: 20,
    costPrice: 22000,
  },
];

async function main() {
  const passwordHash = await bcrypt.hash(env.SEED_DEFAULT_PASSWORD, 10);

  // Cabang
  for (const b of BRANCHES) {
    await prisma.branch.upsert({ where: { code: b.code }, update: {}, create: b });
  }
  const cb01 = await prisma.branch.findUniqueOrThrow({ where: { code: "CB01" } });
  const cb02 = await prisma.branch.findUniqueOrThrow({ where: { code: "CB02" } });

  // User
  const users = [
    { name: "Owner", email: "owner@softeng.local", role: "OWNER", branchId: null },
    {
      name: "Admin Gudang 1",
      email: "admingudang1@softeng.local",
      role: "ADMIN_GUDANG",
      branchId: null,
    },
    {
      name: "Admin Gudang 2",
      email: "admingudang2@softeng.local",
      role: "ADMIN_GUDANG",
      branchId: null,
    },
    {
      name: "Pegawai Cabang CB01",
      email: "pegawaicabang1@softeng.local",
      role: "PEGAWAI_CABANG",
      branchId: cb01.id,
    },
    {
      name: "Pegawai Cabang CB02",
      email: "pegawaicabang2@softeng.local",
      role: "PEGAWAI_CABANG",
      branchId: cb02.id,
    },
  ] as const;
  for (const u of users) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: { ...u, password: passwordHash },
    });
  }

  // Kategori
  for (const name of CATEGORIES) {
    await prisma.category.upsert({ where: { name }, update: {}, create: { name } });
  }

  // Produk
  for (const p of PRODUCTS) {
    const category = await prisma.category.findUniqueOrThrow({ where: { name: p.category } });
    await prisma.product.upsert({
      where: { sku: p.sku },
      update: {},
      create: {
        sku: p.sku,
        name: p.name,
        unit: p.unit,
        minStock: p.minStock,
        costPrice: p.costPrice,
        categoryId: category.id,
      },
    });
  }

  // Stok masuk contoh: hanya dibuat jika belum ada stok masuk sama sekali.
  // Sengaja ada produk di bawah stok minimum (AKS-004, CHG-004, SPR-004) dan tanpa stok (SPR-005)
  // agar penanda stok menipis dan habis bisa dicoba.
  let sampleStockIn: string | null = null;
  if ((await prisma.stockIn.count()) === 0) {
    const owner = await prisma.user.findUniqueOrThrow({ where: { email: "owner@softeng.local" } });
    const qtyBySku: Record<string, number> = {
      "AKS-001": 150,
      "AKS-002": 100,
      "AKS-003": 60,
      "AKS-004": 12,
      "AKS-005": 30,
      "CHG-001": 80,
      "CHG-002": 55,
      "CHG-003": 50,
      "CHG-004": 6,
      "CHG-005": 75,
      "SPR-001": 25,
      "SPR-002": 35,
      "SPR-003": 45,
      "SPR-004": 10,
    };
    const products = await prisma.product.findMany({
      where: { sku: { in: Object.keys(qtyBySku) } },
    });
    const created = await createStockIn(
      {
        date: jakartaDate(),
        supplierName: "CV Grosir Aksesoris Nusantara",
        invoiceNo: "INV-CONTOH-001",
        note: "Stok awal contoh dari seed",
        updateProductCost: false,
        items: products.map((p) => ({
          productId: p.id,
          qty: qtyBySku[p.sku]!,
          unitCost: p.costPrice,
        })),
      },
      owner.id,
    );
    sampleStockIn = created.docNo;
  }

  console.log("Seed selesai.");
  console.log(`  Cabang   : ${BRANCHES.map((b) => b.code).join(", ")}`);
  console.log(`  Kategori : ${CATEGORIES.length}`);
  console.log(`  Produk   : ${PRODUCTS.length}`);
  console.log(`  Stok masuk contoh : ${sampleStockIn ?? "sudah ada, dilewati"}`);
  console.log("  Akun (password sama untuk semuanya):");
  for (const u of users) console.log(`    ${u.role.padEnd(10)} ${u.email}`);
  console.log(`  Password : ${env.SEED_DEFAULT_PASSWORD}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
