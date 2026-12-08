import { z } from "zod";

// Aturan sama dengan backend (modules/products/schema.ts).
export const MAX_COST_PRICE = 1_000_000_000;

export const productSchema = z.object({
  sku: z.string().trim().min(1, "SKU wajib diisi").max(50, "SKU maksimal 50 karakter"),
  name: z.string().trim().min(1, "Nama produk wajib diisi").max(150, "Nama maksimal 150 karakter"),
  unit: z.string().trim().min(1, "Satuan wajib diisi").max(20, "Satuan maksimal 20 karakter"),
  // Diisi lewat valueAsNumber; field kosong menjadi NaN.
  minStock: z
    .number({ message: "Stok minimum harus berupa angka" })
    .int("Stok minimum harus bilangan bulat")
    .min(0, "Stok minimum tidak boleh negatif"),
  costPrice: z
    .number({ message: "Harga modal harus berupa angka" })
    .int("Harga modal harus bilangan bulat")
    .min(0, "Harga modal tidak boleh negatif")
    .max(MAX_COST_PRICE, `Harga modal maksimal Rp${MAX_COST_PRICE.toLocaleString("id-ID")}`),
  // "" = tanpa kategori.
  categoryId: z.string(),
});

export type ProductFormValues = z.infer<typeof productSchema>;
