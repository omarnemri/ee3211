import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, materialsTable } from "@workspace/db";
import {
  CreateMaterialBody,
  UpdateMaterialBody,
  UpdateMaterialParams,
  ListMaterialsResponse,
  CreateMaterialResponse,
  UpdateMaterialResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

function serializeMaterial(m: Record<string, unknown>) {
  return {
    ...m,
    createdAt: m.createdAt instanceof Date ? m.createdAt.toISOString() : m.createdAt,
  };
}

router.get("/materials", async (_req, res): Promise<void> => {
  const materials = await db
    .select()
    .from(materialsTable)
    .orderBy(materialsTable.createdAt);
  res.json(ListMaterialsResponse.parse(materials.map(m => serializeMaterial(m as unknown as Record<string, unknown>))));
});

router.post("/materials", async (req, res): Promise<void> => {
  const parsed = CreateMaterialBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [material] = await db
    .insert(materialsTable)
    .values({
      name: parsed.data.name,
      type: parsed.data.type,
      metallic: parsed.data.metallic,
      roughness: parsed.data.roughness,
      clearCoat: parsed.data.clearCoat ?? null,
      flakes: parsed.data.flakes ?? null,
      reflection: parsed.data.reflection ?? null,
      colorHex: parsed.data.colorHex ?? null,
    })
    .returning();

  res.status(201).json(CreateMaterialResponse.parse(serializeMaterial(material as unknown as Record<string, unknown>)));
});

router.patch("/materials/:id", async (req, res): Promise<void> => {
  const params = UpdateMaterialParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateMaterialBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  const [material] = await db
    .update(materialsTable)
    .set(parsed.data)
    .where(eq(materialsTable.id, id))
    .returning();

  if (!material) {
    res.status(404).json({ error: "Material not found" });
    return;
  }

  res.json(UpdateMaterialResponse.parse(serializeMaterial(material as unknown as Record<string, unknown>)));
});

export default router;
