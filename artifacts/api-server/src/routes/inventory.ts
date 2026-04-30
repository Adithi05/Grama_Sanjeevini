import { Router, type IRouter } from "express";
import { eq, and, asc, lte, gte, sql } from "drizzle-orm";
import { db } from "../lib/db";
import {
  inventoryTable,
  pharmaciesTable,
  medicinesTable,
} from "@workspace/db";
import {
  ListExpiringStockQueryParams,
  UpdateInventoryItemParams,
  UpdateInventoryItemBody,
  DeleteInventoryItemParams,
  AddInventoryItemParams,
  AddInventoryItemBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

function suggestedDiscount(daysToExpiry: number): number {
  if (daysToExpiry <= 7) return 50;
  if (daysToExpiry <= 14) return 35;
  if (daysToExpiry <= 30) return 20;
  if (daysToExpiry <= 60) return 10;
  return 0;
}

router.get("/inventory/expiring", async (req, res) => {
  const params = ListExpiringStockQueryParams.parse(req.query);
  const daysAhead = params.daysAhead ?? 60;
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() + daysAhead);
  const cutoffStr = cutoff.toISOString().slice(0, 10);
  const todayStr = new Date().toISOString().slice(0, 10);

  const conditions = [
    lte(inventoryTable.expiryDate, cutoffStr),
    gte(inventoryTable.expiryDate, todayStr),
    gte(inventoryTable.stock, 1),
  ];
  if (params.pharmacyId !== undefined) {
    conditions.push(eq(inventoryTable.pharmacyId, params.pharmacyId));
  }

  const rows = await db
    .select()
    .from(inventoryTable)
    .innerJoin(
      pharmaciesTable,
      eq(inventoryTable.pharmacyId, pharmaciesTable.id),
    )
    .innerJoin(medicinesTable, eq(inventoryTable.medicineId, medicinesTable.id))
    .where(and(...conditions))
    .orderBy(asc(inventoryTable.expiryDate));

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const items = rows.map((r) => {
    const expiry = new Date(r.inventory.expiryDate);
    const daysToExpiry = Math.max(
      0,
      Math.round((expiry.getTime() - today.getTime()) / 86400000),
    );
    return {
      inventoryId: r.inventory.id,
      pharmacy: {
        id: r.pharmacies.id,
        name: r.pharmacies.name,
        village: r.pharmacies.village,
        district: r.pharmacies.district,
        state: r.pharmacies.state,
        phone: r.pharmacies.phone,
        latitude: r.pharmacies.latitude,
        longitude: r.pharmacies.longitude,
        openHours: r.pharmacies.openHours,
        pharmacistName: r.pharmacies.pharmacistName,
      },
      medicine: r.medicines,
      stock: r.inventory.stock,
      priceRupees: r.inventory.priceRupees,
      expiryDate: r.inventory.expiryDate,
      daysToExpiry,
      suggestedDiscountPercent: suggestedDiscount(daysToExpiry),
      batchNumber: r.inventory.batchNumber,
    };
  });

  res.json(items);
});

router.patch("/inventory/:id", async (req, res) => {
  const { id } = UpdateInventoryItemParams.parse(req.params);
  const body = UpdateInventoryItemBody.parse(req.body);
  const update: Record<string, unknown> = {};
  if (body.stock !== undefined) update.stock = body.stock;
  if (body.priceRupees !== undefined) update.priceRupees = body.priceRupees;
  if (body.expiryDate !== undefined) update.expiryDate = body.expiryDate;
  if (body.batchNumber !== undefined) update.batchNumber = body.batchNumber;
  update.updatedAt = new Date();

  const [updated] = await db
    .update(inventoryTable)
    .set(update)
    .where(eq(inventoryTable.id, id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Inventory item not found" });
    return;
  }
  const [med] = await db
    .select()
    .from(medicinesTable)
    .where(eq(medicinesTable.id, updated.medicineId));

  res.json({
    id: updated.id,
    pharmacyId: updated.pharmacyId,
    medicineId: updated.medicineId,
    medicine: med,
    stock: updated.stock,
    priceRupees: updated.priceRupees,
    expiryDate: updated.expiryDate,
    batchNumber: updated.batchNumber,
    updatedAt: updated.updatedAt.toISOString(),
  });
});

router.delete("/inventory/:id", async (req, res) => {
  const { id } = DeleteInventoryItemParams.parse(req.params);
  const result = await db
    .delete(inventoryTable)
    .where(eq(inventoryTable.id, id))
    .returning();
  if (result.length === 0) {
    res.status(404).json({ error: "Inventory item not found" });
    return;
  }
  res.status(204).end();
});

router.post("/pharmacies/:id/inventory", async (req, res) => {
  const { id } = AddInventoryItemParams.parse(req.params);
  const body = AddInventoryItemBody.parse(req.body);
  const [created] = await db
    .insert(inventoryTable)
    .values({
      pharmacyId: id,
      medicineId: body.medicineId,
      stock: body.stock,
      priceRupees: body.priceRupees,
      expiryDate: body.expiryDate,
      batchNumber: body.batchNumber,
    })
    .returning();
  const [med] = await db
    .select()
    .from(medicinesTable)
    .where(eq(medicinesTable.id, created.medicineId));
  res.status(201).json({
    id: created.id,
    pharmacyId: created.pharmacyId,
    medicineId: created.medicineId,
    medicine: med,
    stock: created.stock,
    priceRupees: created.priceRupees,
    expiryDate: created.expiryDate,
    batchNumber: created.batchNumber,
    updatedAt: created.updatedAt.toISOString(),
  });
});

router.get("/dashboard/summary", async (_req, res) => {
  const [{ totalPharmacies }] = await db
    .select({ totalPharmacies: sql<number>`count(*)::int` })
    .from(pharmaciesTable);
  const [{ totalMedicines }] = await db
    .select({ totalMedicines: sql<number>`count(*)::int` })
    .from(medicinesTable);
  const [{ totalStockUnits }] = await db
    .select({
      totalStockUnits: sql<number>`coalesce(sum(${inventoryTable.stock}),0)::int`,
    })
    .from(inventoryTable);
  const [{ emergencyMedicineCount }] = await db
    .select({ emergencyMedicineCount: sql<number>`count(*)::int` })
    .from(medicinesTable)
    .where(eq(medicinesTable.isEmergency, true));

  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() + 60);
  const todayStr = new Date().toISOString().slice(0, 10);
  const cutoffStr = cutoff.toISOString().slice(0, 10);

  const [{ expiringSoonCount }] = await db
    .select({ expiringSoonCount: sql<number>`count(*)::int` })
    .from(inventoryTable)
    .where(
      and(
        lte(inventoryTable.expiryDate, cutoffStr),
        gte(inventoryTable.expiryDate, todayStr),
        gte(inventoryTable.stock, 1),
      ),
    );

  const [{ outOfStockCount }] = await db
    .select({ outOfStockCount: sql<number>`count(*)::int` })
    .from(inventoryTable)
    .where(eq(inventoryTable.stock, 0));

  const villages = await db
    .select({
      village: pharmaciesTable.village,
      pharmacyCount: sql<number>`count(*)::int`,
    })
    .from(pharmaciesTable)
    .groupBy(pharmaciesTable.village)
    .orderBy(sql`count(*) desc`);

  res.json({
    totalPharmacies,
    totalMedicines,
    totalStockUnits,
    emergencyMedicineCount,
    expiringSoonCount,
    outOfStockCount,
    topVillages: villages,
  });
});

export default router;
