import { db, pool } from "./lib/db";
import {
  pharmaciesTable,
  medicinesTable,
  inventoryTable,
  pharmacistsTable,
} from "@workspace/db";

async function main() {
  console.log("Seeding database...");

  await db.delete(inventoryTable);
  await db.delete(pharmacistsTable);
  await db.delete(pharmaciesTable);
  await db.delete(medicinesTable);

  const pharmacies = await db
    .insert(pharmaciesTable)
    .values([
      {
        name: "Bidadi Jana Aushadhi Kendra",
        village: "Bidadi",
        district: "Ramanagara",
        state: "Karnataka",
        phone: "+918012345601",
        latitude: 12.7989,
        longitude: 77.3853,
        openHours: "8:00 AM - 9:00 PM, all days",
        pharmacistName: "Ravi Kumar",
      },
      {
        name: "Magadi Health Mart",
        village: "Magadi",
        district: "Ramanagara",
        state: "Karnataka",
        phone: "+918012345602",
        latitude: 12.9573,
        longitude: 77.2253,
        openHours: "9:00 AM - 8:00 PM, Mon-Sat",
        pharmacistName: "Meera Shetty",
      },
      {
        name: "Kanakapura Village Pharmacy",
        village: "Kanakapura",
        district: "Ramanagara",
        state: "Karnataka",
        phone: "+918012345603",
        latitude: 12.546,
        longitude: 77.4209,
        openHours: "8:00 AM - 10:00 PM, all days",
        pharmacistName: "Anand Gowda",
      },
      {
        name: "Channapatna Care Chemist",
        village: "Channapatna",
        district: "Ramanagara",
        state: "Karnataka",
        phone: "+918012345604",
        latitude: 12.6517,
        longitude: 77.2069,
        openHours: "8:30 AM - 9:30 PM, all days",
        pharmacistName: "Shanti Devi",
      },
      {
        name: "Ramanagara Sevaka Medicals",
        village: "Ramanagara",
        district: "Ramanagara",
        state: "Karnataka",
        phone: "+918012345605",
        latitude: 12.7159,
        longitude: 77.2806,
        openHours: "7:00 AM - 10:00 PM, all days",
        pharmacistName: "Vinod Patil",
      },
    ])
    .returning();

  await db.insert(pharmacistsTable).values([
    {
      pharmacyId: pharmacies[0].id,
      username: "ravi",
      password: "pharmacy123",
      name: "Ravi Kumar",
    },
    {
      pharmacyId: pharmacies[1].id,
      username: "meera",
      password: "pharmacy123",
      name: "Meera Shetty",
    },
    {
      pharmacyId: pharmacies[2].id,
      username: "anand",
      password: "pharmacy123",
      name: "Anand Gowda",
    },
    {
      pharmacyId: pharmacies[3].id,
      username: "shanti",
      password: "pharmacy123",
      name: "Shanti Devi",
    },
    {
      pharmacyId: pharmacies[4].id,
      username: "vinod",
      password: "pharmacy123",
      name: "Vinod Patil",
    },
  ]);

  const medicines = await db
    .insert(medicinesTable)
    .values([
      {
        name: "Paracetamol 500mg",
        genericName: "Paracetamol",
        category: "Pain Relief",
        manufacturer: "Cipla",
        prescriptionRequired: false,
        isEmergency: false,
        unit: "tablet",
        description: "Used for fever and mild to moderate pain.",
      },
      {
        name: "Amoxicillin 500mg",
        genericName: "Amoxicillin",
        category: "Antibiotic",
        manufacturer: "Sun Pharma",
        prescriptionRequired: true,
        isEmergency: false,
        unit: "capsule",
        description: "Broad-spectrum antibiotic for bacterial infections.",
      },
      {
        name: "Insulin Regular 100 IU",
        genericName: "Human Insulin",
        category: "Diabetes",
        manufacturer: "Biocon",
        prescriptionRequired: true,
        isEmergency: true,
        unit: "vial",
        description: "Short-acting insulin for diabetes management.",
      },
      {
        name: "Anti-Snake Venom",
        genericName: "Polyvalent ASV",
        category: "Emergency",
        manufacturer: "Premium Serums",
        prescriptionRequired: true,
        isEmergency: true,
        unit: "vial",
        description: "Polyvalent anti-snake venom for snake bites.",
      },
      {
        name: "Adrenaline Injection",
        genericName: "Epinephrine",
        category: "Emergency",
        manufacturer: "Neon Labs",
        prescriptionRequired: true,
        isEmergency: true,
        unit: "ampoule",
        description: "Used for severe allergic reactions and cardiac arrest.",
      },
      {
        name: "Salbutamol Inhaler",
        genericName: "Salbutamol",
        category: "Respiratory",
        manufacturer: "Cipla",
        prescriptionRequired: true,
        isEmergency: true,
        unit: "inhaler",
        description: "Quick relief for asthma attacks.",
      },
      {
        name: "ORS Sachet",
        genericName: "Oral Rehydration Salts",
        category: "Hydration",
        manufacturer: "FDC",
        prescriptionRequired: false,
        isEmergency: false,
        unit: "sachet",
        description: "Treats dehydration from diarrhea or heat.",
      },
      {
        name: "Metformin 500mg",
        genericName: "Metformin",
        category: "Diabetes",
        manufacturer: "USV",
        prescriptionRequired: true,
        isEmergency: false,
        unit: "tablet",
        description: "First-line treatment for type 2 diabetes.",
      },
      {
        name: "Amlodipine 5mg",
        genericName: "Amlodipine",
        category: "Cardiovascular",
        manufacturer: "Lupin",
        prescriptionRequired: true,
        isEmergency: false,
        unit: "tablet",
        description: "Calcium channel blocker for high blood pressure.",
      },
      {
        name: "Aspirin 75mg",
        genericName: "Acetylsalicylic Acid",
        category: "Cardiovascular",
        manufacturer: "Bayer",
        prescriptionRequired: false,
        isEmergency: true,
        unit: "tablet",
        description: "Low-dose aspirin for heart attack prevention.",
      },
      {
        name: "Cetirizine 10mg",
        genericName: "Cetirizine",
        category: "Allergy",
        manufacturer: "Dr Reddy's",
        prescriptionRequired: false,
        isEmergency: false,
        unit: "tablet",
        description: "Antihistamine for allergic reactions.",
      },
      {
        name: "Omeprazole 20mg",
        genericName: "Omeprazole",
        category: "Gastric",
        manufacturer: "Dr Reddy's",
        prescriptionRequired: false,
        isEmergency: false,
        unit: "capsule",
        description: "Reduces stomach acid; for acidity and ulcers.",
      },
      {
        name: "Ibuprofen 400mg",
        genericName: "Ibuprofen",
        category: "Pain Relief",
        manufacturer: "Abbott",
        prescriptionRequired: false,
        isEmergency: false,
        unit: "tablet",
        description: "Anti-inflammatory pain reliever.",
      },
      {
        name: "Atorvastatin 10mg",
        genericName: "Atorvastatin",
        category: "Cardiovascular",
        manufacturer: "Pfizer",
        prescriptionRequired: true,
        isEmergency: false,
        unit: "tablet",
        description: "Lowers cholesterol and reduces heart disease risk.",
      },
      {
        name: "Iron Folic Acid",
        genericName: "Ferrous Sulfate + Folic Acid",
        category: "Nutrition",
        manufacturer: "Emcure",
        prescriptionRequired: false,
        isEmergency: false,
        unit: "tablet",
        description: "Treats iron deficiency anemia.",
      },
      {
        name: "Anti-Rabies Vaccine",
        genericName: "Rabies Vaccine",
        category: "Emergency",
        manufacturer: "Bharat Biotech",
        prescriptionRequired: true,
        isEmergency: true,
        unit: "vial",
        description: "Post-exposure prophylaxis for rabies.",
      },
    ])
    .returning();

  function dateInDays(days: number): string {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  }

  const inventory: Array<{
    pharmacyId: number;
    medicineId: number;
    stock: number;
    priceRupees: number;
    expiryDate: string;
    batchNumber: string;
  }> = [];

  const stockPlan: Record<string, number[]> = {
    "Paracetamol 500mg": [120, 80, 200, 60, 150],
    "Amoxicillin 500mg": [40, 25, 60, 0, 45],
    "Insulin Regular 100 IU": [8, 0, 12, 4, 10],
    "Anti-Snake Venom": [3, 0, 5, 2, 4],
    "Adrenaline Injection": [10, 6, 15, 8, 12],
    "Salbutamol Inhaler": [12, 5, 18, 0, 14],
    "ORS Sachet": [200, 150, 300, 100, 250],
    "Metformin 500mg": [80, 60, 120, 40, 100],
    "Amlodipine 5mg": [60, 45, 90, 30, 70],
    "Aspirin 75mg": [100, 80, 150, 50, 120],
    "Cetirizine 10mg": [90, 70, 110, 40, 95],
    "Omeprazole 20mg": [70, 50, 100, 30, 85],
    "Ibuprofen 400mg": [85, 65, 130, 45, 100],
    "Atorvastatin 10mg": [50, 35, 70, 0, 55],
    "Iron Folic Acid": [180, 120, 250, 90, 200],
    "Anti-Rabies Vaccine": [4, 2, 6, 0, 5],
  };

  const expiryPlan: Record<string, number[]> = {
    "Paracetamol 500mg": [180, 240, 300, 90, 400],
    "Amoxicillin 500mg": [90, 45, 150, 60, 25],
    "Insulin Regular 100 IU": [50, 40, 70, 30, 90],
    "Anti-Snake Venom": [180, 200, 240, 365, 100],
    "Adrenaline Injection": [120, 90, 200, 60, 300],
    "Salbutamol Inhaler": [240, 180, 300, 90, 200],
    "ORS Sachet": [400, 350, 500, 300, 450],
    "Metformin 500mg": [180, 90, 240, 50, 300],
    "Amlodipine 5mg": [240, 180, 300, 90, 365],
    "Aspirin 75mg": [365, 300, 400, 250, 450],
    "Cetirizine 10mg": [180, 120, 240, 60, 300],
    "Omeprazole 20mg": [240, 180, 300, 30, 365],
    "Ibuprofen 400mg": [300, 240, 365, 180, 400],
    "Atorvastatin 10mg": [300, 240, 365, 180, 400],
    "Iron Folic Acid": [365, 300, 500, 250, 450],
    "Anti-Rabies Vaccine": [180, 120, 240, 90, 200],
  };

  const priceMap: Record<string, number> = {
    "Paracetamol 500mg": 2,
    "Amoxicillin 500mg": 12,
    "Insulin Regular 100 IU": 280,
    "Anti-Snake Venom": 650,
    "Adrenaline Injection": 35,
    "Salbutamol Inhaler": 180,
    "ORS Sachet": 18,
    "Metformin 500mg": 4,
    "Amlodipine 5mg": 6,
    "Aspirin 75mg": 1.5,
    "Cetirizine 10mg": 3,
    "Omeprazole 20mg": 7,
    "Ibuprofen 400mg": 5,
    "Atorvastatin 10mg": 9,
    "Iron Folic Acid": 3,
    "Anti-Rabies Vaccine": 380,
  };

  for (const med of medicines) {
    const stocks = stockPlan[med.name] ?? [50, 50, 50, 50, 50];
    const expiries = expiryPlan[med.name] ?? [180, 180, 180, 180, 180];
    pharmacies.forEach((ph, i) => {
      inventory.push({
        pharmacyId: ph.id,
        medicineId: med.id,
        stock: stocks[i] ?? 50,
        priceRupees: priceMap[med.name] ?? 10,
        expiryDate: dateInDays(expiries[i] ?? 180),
        batchNumber: `B${med.id}${ph.id}${Math.floor(Math.random() * 9000 + 1000)}`,
      });
    });
  }

  await db.insert(inventoryTable).values(inventory);

  console.log(
    `Seeded ${pharmacies.length} pharmacies, ${medicines.length} medicines, ${inventory.length} inventory items.`,
  );
  await pool.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
