import {
  pgTable,
  serial,
  text,
  integer,
  timestamp,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { pharmaciesTable } from "./pharmacies";

export const pharmacistsTable = pgTable("pharmacists", {
  id: serial("id").primaryKey(),
  pharmacyId: integer("pharmacy_id")
    .notNull()
    .references(() => pharmaciesTable.id, { onDelete: "cascade" }),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const insertPharmacistSchema = createInsertSchema(pharmacistsTable).omit(
  {
    id: true,
    createdAt: true,
  },
);
export type InsertPharmacist = z.infer<typeof insertPharmacistSchema>;
export type PharmacistRow = typeof pharmacistsTable.$inferSelect;
