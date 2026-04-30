import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db } from "../lib/db";
import { pharmacistsTable, pharmaciesTable } from "@workspace/db";
import { LoginPharmacistBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/auth/pharmacist/login", async (req, res) => {
  const body = LoginPharmacistBody.parse(req.body);
  const [pharmacist] = await db
    .select()
    .from(pharmacistsTable)
    .where(eq(pharmacistsTable.username, body.username));
  if (!pharmacist || pharmacist.password !== body.password) {
    res.status(401).json({ error: "Invalid username or password" });
    return;
  }
  const [pharmacy] = await db
    .select()
    .from(pharmaciesTable)
    .where(eq(pharmaciesTable.id, pharmacist.pharmacyId));
  res.json({
    pharmacistId: pharmacist.id,
    pharmacyId: pharmacist.pharmacyId,
    name: pharmacist.name,
    pharmacyName: pharmacy?.name ?? "",
  });
});

export default router;
