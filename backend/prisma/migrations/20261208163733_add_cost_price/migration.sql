-- AlterTable
ALTER TABLE "products" ADD COLUMN     "cost_price" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "stock_in_items" ADD COLUMN     "unit_cost" INTEGER;

-- AlterTable
ALTER TABLE "stock_opname_items" ADD COLUMN     "unit_cost" INTEGER;

-- AlterTable
ALTER TABLE "stock_transfer_items" ADD COLUMN     "unit_cost" INTEGER;

-- Constraints
ALTER TABLE products ADD CONSTRAINT products_cost_price_nonneg CHECK (cost_price >= 0);
ALTER TABLE stock_in_items ADD CONSTRAINT stock_in_items_unit_cost_nonneg CHECK (unit_cost IS NULL OR unit_cost >= 0);
ALTER TABLE stock_transfer_items ADD CONSTRAINT transfer_items_unit_cost_nonneg CHECK (unit_cost IS NULL OR unit_cost >= 0);
ALTER TABLE stock_opname_items ADD CONSTRAINT opname_items_unit_cost_nonneg CHECK (unit_cost IS NULL OR unit_cost >= 0);
