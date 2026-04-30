import { Router, type IRouter } from "express";
import { and, eq, gte, ilike, or, asc } from "drizzle-orm";
import { db } from "../lib/db";
import {
  medicinesTable,
  pharmaciesTable,
  inventoryTable,
} from "@workspace/db";
import {
  ListMedicinesQueryParams,
  SearchMedicinesQueryParams,
  GetMedicineAvailabilityParams,
  GetMedicineAvailabilityQueryParams,
  ListEmergencyMedicinesQueryParams,
} from "@workspace/api-zod";
import { haversineKm, roundDistance } from "../lib/distance";

const router: IRouter = Router();

router.get("/medicines", async (req, res) => {
  const { q } = ListMedicinesQueryParams.parse(req.query);
  const where = q
    ? or(
        ilike(medicinesTable.name, `%${q}%`),
        ilike(medicinesTable.genericName, `%${q}%`),
      )
    : undefined;
  const rows = await db
    .select()
    .from(medicinesTable)
    .where(where)
    .orderBy(asc(medicinesTable.name));
  res.json(rows);
});

router.get("/medicines/search", async (req, res) => {
  const params = SearchMedicinesQueryParams.parse(req.query);
  const matches = await db
    .select()
    .from(medicinesTable)
    .where(
      or(
        ilike(medicinesTable.name, `%${params.q}%`),
        ilike(medicinesTable.genericName, `%${params.q}%`),
      ),
    )
    .orderBy(asc(medicinesTable.name));

  const results = await Promise.all(
    matches.map(async (med) => {
      const invs = await db
        .select()
        .from(inventoryTable)
        .innerJoin(
          pharmaciesTable,
          eq(inventoryTable.pharmacyId, pharmaciesTable.id),
        )
        .where(eq(inventoryTable.medicineId, med.id));

      let availability = invs.map((r) => ({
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
          distanceKm:
            params.lat !== undefined && params.lng !== undefined
              ? roundDistance(
                  haversineKm(
                    params.lat,
                    params.lng,
                    r.pharmacies.latitude,
                    r.pharmacies.longitude,
                  ),
                )
              : undefined,
        },
        stock: r.inventory.stock,
        priceRupees: r.inventory.priceRupees,
        expiryDate: r.inventory.expiryDate,
        batchNumber: r.inventory.batchNumber,
      }));

      if (params.lat !== undefined && params.lng !== undefined) {
        availability = availability
          .filter(
            (a) =>
              a.pharmacy.distanceKm === undefined ||
              a.pharmacy.distanceKm <= (params.radiusKm ?? 20),
          )
          .sort(
            (a, b) =>
              (a.pharmacy.distanceKm ?? 0) - (b.pharmacy.distanceKm ?? 0),
          );
      }

      return {
        medicine: med,
        availability,
        totalStock: availability.reduce((s, a) => s + a.stock, 0),
        pharmacyCount: availability.filter((a) => a.stock > 0).length,
      };
    }),
  );

  res.json(results);
});

router.get("/medicines/:id/availability", async (req, res) => {
  const { id } = GetMedicineAvailabilityParams.parse(req.params);
  const params = GetMedicineAvailabilityQueryParams.parse(req.query);
  const [med] = await db
    .select()
    .from(medicinesTable)
    .where(eq(medicinesTable.id, id));
  if (!med) {
    res.status(404).json({ error: "Medicine not found" });
    return;
  }
  const invs = await db
    .select()
    .from(inventoryTable)
    .innerJoin(
      pharmaciesTable,
      eq(inventoryTable.pharmacyId, pharmaciesTable.id),
    )
    .where(eq(inventoryTable.medicineId, id));

  let availability = invs.map((r) => ({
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
      distanceKm:
        params.lat !== undefined && params.lng !== undefined
          ? roundDistance(
              haversineKm(
                params.lat,
                params.lng,
                r.pharmacies.latitude,
                r.pharmacies.longitude,
              ),
            )
          : undefined,
    },
    stock: r.inventory.stock,
    priceRupees: r.inventory.priceRupees,
    expiryDate: r.inventory.expiryDate,
    batchNumber: r.inventory.batchNumber,
  }));

  if (params.lat !== undefined && params.lng !== undefined) {
    availability.sort(
      (a, b) => (a.pharmacy.distanceKm ?? 0) - (b.pharmacy.distanceKm ?? 0),
    );
  }

  res.json({
    medicine: med,
    availability,
    totalStock: availability.reduce((s, a) => s + a.stock, 0),
    pharmacyCount: availability.filter((a) => a.stock > 0).length,
  });
});

router.get("/emergency-medicines", async (req, res) => {
  const params = ListEmergencyMedicinesQueryParams.parse(req.query);
  const meds = await db
    .select()
    .from(medicinesTable)
    .where(eq(medicinesTable.isEmergency, true))
    .orderBy(asc(medicinesTable.name));

  const results = await Promise.all(
    meds.map(async (med) => {
      const invs = await db
        .select()
        .from(inventoryTable)
        .innerJoin(
          pharmaciesTable,
          eq(inventoryTable.pharmacyId, pharmaciesTable.id),
        )
        .where(
          and(
            eq(inventoryTable.medicineId, med.id),
            gte(inventoryTable.stock, 1),
          ),
        );

      let availability = invs.map((r) => ({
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
          distanceKm:
            params.lat !== undefined && params.lng !== undefined
              ? roundDistance(
                  haversineKm(
                    params.lat,
                    params.lng,
                    r.pharmacies.latitude,
                    r.pharmacies.longitude,
                  ),
                )
              : undefined,
        },
        stock: r.inventory.stock,
        priceRupees: r.inventory.priceRupees,
        expiryDate: r.inventory.expiryDate,
        batchNumber: r.inventory.batchNumber,
      }));

      if (params.lat !== undefined && params.lng !== undefined) {
        availability.sort(
          (a, b) => (a.pharmacy.distanceKm ?? 0) - (b.pharmacy.distanceKm ?? 0),
        );
      }

      return {
        medicine: med,
        availability,
        totalStock: availability.reduce((s, a) => s + a.stock, 0),
        pharmacyCount: availability.length,
      };
    }),
  );

  res.json(results);
});

export default router;
