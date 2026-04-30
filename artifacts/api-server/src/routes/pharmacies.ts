import { Router, type IRouter } from "express";
import { eq, asc } from "drizzle-orm";
import { db } from "../lib/db";
import {
  pharmaciesTable,
  inventoryTable,
  medicinesTable,
} from "@workspace/db";
import {
  ListPharmaciesQueryParams,
  GetPharmacyParams,
  GetPharmacyInventoryParams,
} from "@workspace/api-zod";
import { haversineKm, roundDistance } from "../lib/distance";

const router: IRouter = Router();

router.get("/pharmacies", async (req, res) => {
  const params = ListPharmaciesQueryParams.parse(req.query);
  const rows = await db.select().from(pharmaciesTable);
  let result = rows.map((p) => ({
    id: p.id,
    name: p.name,
    village: p.village,
    district: p.district,
    state: p.state,
    phone: p.phone,
    latitude: p.latitude,
    longitude: p.longitude,
    openHours: p.openHours,
    pharmacistName: p.pharmacistName,
    distanceKm:
      params.lat !== undefined && params.lng !== undefined
        ? roundDistance(
            haversineKm(params.lat, params.lng, p.latitude, p.longitude),
          )
        : undefined,
  }));

  if (params.lat !== undefined && params.lng !== undefined) {
    result = result
      .filter(
        (p) =>
          p.distanceKm === undefined || p.distanceKm <= (params.radiusKm ?? 20),
      )
      .sort((a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0));
  }
  res.json(result);
});

router.get("/pharmacies/:id", async (req, res) => {
  const { id } = GetPharmacyParams.parse(req.params);
  const [row] = await db
    .select()
    .from(pharmaciesTable)
    .where(eq(pharmaciesTable.id, id));
  if (!row) {
    res.status(404).json({ error: "Pharmacy not found" });
    return;
  }
  res.json({
    id: row.id,
    name: row.name,
    village: row.village,
    district: row.district,
    state: row.state,
    phone: row.phone,
    latitude: row.latitude,
    longitude: row.longitude,
    openHours: row.openHours,
    pharmacistName: row.pharmacistName,
  });
});

router.get("/pharmacies/:id/inventory", async (req, res) => {
  const { id } = GetPharmacyInventoryParams.parse(req.params);
  const rows = await db
    .select()
    .from(inventoryTable)
    .innerJoin(medicinesTable, eq(inventoryTable.medicineId, medicinesTable.id))
    .where(eq(inventoryTable.pharmacyId, id))
    .orderBy(asc(medicinesTable.name));

  const items = rows.map((r) => ({
    id: r.inventory.id,
    pharmacyId: r.inventory.pharmacyId,
    medicineId: r.inventory.medicineId,
    medicine: {
      id: r.medicines.id,
      name: r.medicines.name,
      genericName: r.medicines.genericName,
      category: r.medicines.category,
      manufacturer: r.medicines.manufacturer,
      prescriptionRequired: r.medicines.prescriptionRequired,
      isEmergency: r.medicines.isEmergency,
      unit: r.medicines.unit,
      description: r.medicines.description,
    },
    stock: r.inventory.stock,
    priceRupees: r.inventory.priceRupees,
    expiryDate: r.inventory.expiryDate,
    batchNumber: r.inventory.batchNumber,
    updatedAt: r.inventory.updatedAt.toISOString(),
  }));
  res.json(items);
});

export default router;
