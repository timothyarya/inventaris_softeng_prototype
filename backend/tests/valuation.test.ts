import { beforeAll, describe, expect, it } from "vitest";
import {
  createBranch,
  createPegawai,
  createProduct,
  mainBranchId,
  stockIn,
  today,
} from "./helpers/fixtures";
import { loginSeed, type Session } from "./helpers/session";

const COST_FIELDS = [
  "costPrice",
  "stockValue",
  "summary",
  "unitCost",
  "estimatedUnitCost",
  "totalSentValue",
  "totalReceivedValue",
  "totalShortfallValue",
  "estimatedValue",
  "sentValue",
  "receivedValue",
  "shortfallValue",
  "differenceValue",
  "totalDifferenceValue",
  "totalStockValue",
];

function assertNoCostFields(obj: unknown, path = "root") {
  if (Array.isArray(obj)) {
    obj.forEach((item, idx) => assertNoCostFields(item, `${path}[${idx}]`));
    return;
  }
  if (obj && typeof obj === "object") {
    for (const [key, val] of Object.entries(obj)) {
      if (COST_FIELDS.includes(key)) {
        throw new Error(`Field harga "${key}" bocor ke Pegawai Cabang di ${path}.${key}`);
      }
      assertNoCostFields(val, `${path}.${key}`);
    }
  }
}

describe("harga modal dan nilai stok", () => {
  let owner: Session;
  let admin: Session;
  let gdgId: number;

  beforeAll(async () => {
    [owner, admin] = await Promise.all([loginSeed.owner(), loginSeed.adminGudang()]);
    gdgId = await mainBranchId();
  });

  it("validasi harga modal produk: create/update berhasil dan nilai negatif ditolak 400", async () => {
    const productId = await createProduct(owner, { costPrice: 25_000 });
    const detail = await owner.get(`/products/${productId}`);
    expect(detail.status).toBe(200);
    expect(detail.body.data.costPrice).toBe(25_000);

    const updated = await admin.patch(`/products/${productId}`, { costPrice: 30_000 });
    expect(updated.status).toBe(200);
    expect(updated.body.data.costPrice).toBe(30_000);

    const invalidCreate = await owner.post("/products", {
      sku: `BAD-${Date.now()}`,
      name: "Produk Negatif",
      unit: "pcs",
      minStock: 0,
      costPrice: -100,
    });
    expect(invalidCreate.status).toBe(400);

    const invalidUpdate = await owner.patch(`/products/${productId}`, { costPrice: -1 });
    expect(invalidUpdate.status).toBe(400);
  });

  it("stok masuk: unitCost default dari master, opsi updateProductCost true vs false", async () => {
    const productId = await createProduct(owner, { costPrice: 10_000 });

    // Default unitCost mengikuti product.costPrice (10.000).
    const si1 = await admin.post("/stock-ins", {
      supplierName: "Supplier A",
      items: [{ productId, qty: 10 }],
    });
    expect(si1.status).toBe(201);
    expect(si1.body.data.totalCost).toBe(100_000);
    expect(si1.body.data.items[0]).toMatchObject({ unitCost: 10_000, subtotal: 100_000 });

    // Harga faktur berbeda dengan updateProductCost: false -> master tetap 10.000.
    const si2 = await admin.post("/stock-ins", {
      supplierName: "Supplier Promo",
      updateProductCost: false,
      items: [{ productId, qty: 5, unitCost: 8_000 }],
    });
    expect(si2.status).toBe(201);
    expect(si2.body.data.totalCost).toBe(40_000);
    expect((await owner.get(`/products/${productId}`)).body.data.costPrice).toBe(10_000);

    // Default updateProductCost (true) dengan harga baru 12.000 -> master menjadi 12.000.
    const si3 = await admin.post("/stock-ins", {
      supplierName: "Supplier Naik",
      items: [{ productId, qty: 4, unitCost: 12_000 }],
    });
    expect(si3.status).toBe(201);
    expect(si3.body.data.totalCost).toBe(48_000);
    expect((await owner.get(`/products/${productId}`)).body.data.costPrice).toBe(12_000);

    const list = await admin.get(`/stock-ins?q=${si3.body.data.docNo}`);
    expect(list.status).toBe(200);
    expect(list.body.data[0].totalCost).toBe(48_000);
  });

  it("transfer mengunci unitCost saat dikirim dan laporan distribusi menghitung selisih kirim akurat", async () => {
    const branch = await createBranch(owner);
    const pegawai = await createPegawai(owner, branch.id);
    const productId = await createProduct(owner, { costPrice: 20_000 });
    await stockIn(admin, [{ productId, qty: 50 }]);

    // 1. Request -> Setujui -> Kirim (mengunci unitCost = 20.000)
    const req = await pegawai.post("/transfers/requests", { items: [{ productId, qty: 10 }] });
    expect(req.status).toBe(201);
    const trId = req.body.data.id as number;

    const reqAdmin = await admin.get(`/transfers/${trId}`);
    expect(reqAdmin.body.data.estimatedValue).toBe(200_000);

    await admin.post(`/transfers/${trId}/approve`, {});
    const sendRes = await admin.post(`/transfers/${trId}/send`, {});
    expect(sendRes.status).toBe(200);
    expect(sendRes.body.data.totalSentValue).toBe(200_000);
    const itemId = sendRes.body.data.items[0].id as number;

    // Ubah harga master menjadi 35.000 setelah transfer DIKIRIM -> snapshot lama tidak boleh berubah.
    await owner.patch(`/products/${productId}`, { costPrice: 35_000 });

    const recvRes = await pegawai.post(`/transfers/${trId}/receive`, {
      items: [{ itemId, qtyReceived: 8 }],
    });
    expect(recvRes.status).toBe(200);

    const afterAdmin = await admin.get(`/transfers/${trId}`);
    expect(afterAdmin.body.data).toMatchObject({
      totalSentValue: 200_000,
      totalReceivedValue: 160_000,
      totalShortfallValue: 40_000,
    });
    expect(afterAdmin.body.data.items[0]).toMatchObject({
      unitCost: 20_000,
      sentValue: 200_000,
      receivedValue: 160_000,
      shortfallValue: 40_000,
    });

    // 2. Pengiriman langsung memakai harga modal terbaru (35.000)
    const directRes = await admin.post("/transfers/direct", {
      toBranchId: branch.id,
      items: [{ productId, qty: 4 }],
    });
    expect(directRes.status).toBe(201);
    expect(directRes.body.data.totalSentValue).toBe(140_000);

    // Laporan distribusi cabang ini: request (sent 200k, recv 160k, shortfall 40k) + direct (sent 140k)
    const dist = await owner.get(
      `/reports/distribution?branchId=${branch.id}&from=${today()}&to=${today()}`,
    );
    expect(dist.status).toBe(200);
    expect(dist.body.data.totals).toMatchObject({
      qtySent: 14,
      qtyReceived: 8,
      shortfall: 2,
      sentValue: 340_000,
      receivedValue: 160_000,
      shortfallValue: 40_000,
    });
  });

  it("opname mengunci unitCost saat dibuat dan tidak terpengaruh perubahan harga master", async () => {
    const branch = await createBranch(owner);
    const pegawai = await createPegawai(owner, branch.id);
    const productId = await createProduct(owner, { costPrice: 50_000 });
    await stockIn(admin, [{ productId, qty: 20 }]);
    const sent = await admin.post("/transfers/direct", {
      toBranchId: branch.id,
      items: [{ productId, qty: 10 }],
    });
    await pegawai.post(`/transfers/${sent.body.data.id}/receive`, {});

    // Buat opname saat costPrice = 50.000, qty fisik 7 (selisih -3 -> -150.000)
    const created = await pegawai.post("/opnames", { items: [{ productId, qtyPhysical: 7 }] });
    expect(created.status).toBe(201);
    const opId = created.body.data.id as number;

    // Ubah costPrice sebelum verifikasi
    await owner.patch(`/products/${productId}`, { costPrice: 80_000 });

    const approved = await admin.post(`/opnames/${opId}/approve`, {});
    expect(approved.status).toBe(200);
    expect(approved.body.data.totalDifferenceValue).toBe(-150_000);
    expect(approved.body.data.items[0]).toMatchObject({
      unitCost: 50_000,
      difference: -3,
      differenceValue: -150_000,
    });
  });

  it("konsistensi nilai stok antar /stocks, /branches/:id, /dashboard, dan /reports/stock", async () => {
    const branch = await createBranch(owner);
    const pegawai = await createPegawai(owner, branch.id);
    const p1 = await createProduct(owner, { costPrice: 12_000 });
    const p2 = await createProduct(owner, { costPrice: 45_000 });
    await stockIn(admin, [
      { productId: p1, qty: 20 },
      { productId: p2, qty: 10 },
    ]);
    const sent = await admin.post("/transfers/direct", {
      toBranchId: branch.id,
      items: [
        { productId: p1, qty: 5 },
        { productId: p2, qty: 2 },
      ],
    });
    await pegawai.post(`/transfers/${sent.body.data.id}/receive`, {});
    // Nilai cabang diharapkan: 5 * 12.000 + 2 * 45.000 = 60.000 + 90.000 = 150.000
    const expected = 150_000;

    const [stocksRes, branchRes, dashRes, reportRes, gdgStocksRes] = await Promise.all([
      owner.get(`/stocks?branchId=${branch.id}`),
      owner.get(`/branches/${branch.id}`),
      owner.get(`/dashboard?branchId=${branch.id}`),
      owner.get(`/reports/stock?branchId=${branch.id}&from=2000-01-01&to=${today()}`),
      owner.get(`/stocks?branchId=${gdgId}&productId=${p1}`),
    ]);

    expect(stocksRes.body.summary.totalValue).toBe(expected);
    expect(branchRes.body.data.stockSummary.totalValue).toBe(expected);
    expect(dashRes.body.data.cards.totalStockValue).toBe(expected);
    expect(reportRes.body.data.summary.totalClosingValue).toBe(expected);
    expect(gdgStocksRes.body.data[0].stockValue).toBe(15 * 12_000);
  });

  it("RBAC: Pegawai Cabang tidak pernah menerima field harga/nilai pada seluruh API", async () => {
    const branch = await createBranch(owner);
    const pegawai = await createPegawai(owner, branch.id);
    const productId = await createProduct(owner, { costPrice: 15_000 });
    await stockIn(admin, [{ productId, qty: 10 }]);
    const req = await pegawai.post("/transfers/requests", { items: [{ productId, qty: 4 }] });
    const trId = req.body.data.id as number;
    const op = await pegawai.post("/opnames", { items: [{ productId, qtyPhysical: 0 }] });
    const opId = op.body.data.id as number;

    const endpoints = [
      `/products`,
      `/stocks`,
      `/transfers`,
      `/transfers/${trId}`,
      `/opnames`,
      `/opnames/${opId}`,
      `/dashboard`,
    ];
    for (const ep of endpoints) {
      const res = await pegawai.get(ep);
      expect(res.status, ep).toBe(200);
      assertNoCostFields(res.body, ep);
    }
  });
});
