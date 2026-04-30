import { Router, type IRouter } from "express";
import { ai } from "@workspace/integrations-gemini-ai";
import { SuggestMedicineBody } from "@workspace/api-zod";
import { db } from "../lib/db";
import { medicinesTable } from "@workspace/db";

const router: IRouter = Router();

router.post("/ai/suggest-medicine", async (req, res) => {
  const body = SuggestMedicineBody.parse(req.body);
  const all = await db.select().from(medicinesTable);
  const knownNames = all.map((m) => m.name).join(", ");
  const language = body.language ?? "en-IN";

  const prompt = `You are a medicine name spell-corrector for a rural Indian pharmacy app. The user typed or spoke this query (possibly mis-transcribed by speech-to-text in ${language}): "${body.query}".

Known medicines available in the network: ${knownNames}.

Suggest the closest matching medicine names from the known list. If the query already exactly matches a known medicine, return it as the only suggestion with confidence 1. Return STRICT JSON only, with this exact shape:
{"correctedQuery": string, "suggestions": [{"name": string, "confidence": number}]}

Limit to top 5 suggestions, sorted by confidence (highest first). confidence is a number between 0 and 1. Do not include any commentary, only JSON.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            correctedQuery: { type: "string" },
            suggestions: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  confidence: { type: "number" },
                },
                required: ["name", "confidence"],
              },
            },
          },
          required: ["correctedQuery", "suggestions"],
        },
      },
    });
    const text = response.text ?? "{}";
    const parsed = JSON.parse(text);
    res.json({
      correctedQuery: String(parsed.correctedQuery ?? body.query),
      suggestions: Array.isArray(parsed.suggestions)
        ? parsed.suggestions
            .filter(
              (s: unknown): s is { name: string; confidence: number } =>
                typeof s === "object" &&
                s !== null &&
                typeof (s as { name?: unknown }).name === "string" &&
                typeof (s as { confidence?: unknown }).confidence === "number",
            )
            .slice(0, 5)
        : [],
    });
  } catch (err) {
    req.log.error({ err }, "Gemini suggest-medicine failed");
    res.json({ correctedQuery: body.query, suggestions: [] });
  }
});

export default router;
