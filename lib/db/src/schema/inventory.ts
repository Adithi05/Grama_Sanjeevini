import {
  pgTable,
  serial,
  integer,
  text,
  doublePrecision,
  timestamp,
  date,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { pharmaciesTable } from "./pharmacies";
import { medicinesTable } from "./medicines";

export const inventoryTable = pgTable("inventory", {
  id: serial("id").primaryKey(),
  pharmacyId: integer("pharmacy_id")
    .notNull()
    .references(() => pharmaciesTable.id, { onDelete: "cascade" }),
  medicineId: integer("medicine_id")
    .notNull()
    .references(() => medicinesTable.id, { onDelete: "cascade" }),
  stock: integer("stock").notNull().default(0),
  priceRupees: doublePrecision("price_rupees").notNull(),
  expiryDate: date("expiry_date").notNull(),
  batchNumber: text("batch_number").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const insertInventorySchema = createInsertSchema(inventoryTable).omit({
  id: true,
  updatedAt: true,
});
export type InsertInventory = z.infer<typeof insertInventorySchema>;
export type InventoryRow = typeof inventoryTable.$inferSelect;
