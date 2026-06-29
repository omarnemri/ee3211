import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, generationsTable } from "@workspace/db";
import {
  CreateGenerationBody,
  ListGenerationsQueryParams,
  ListGenerationsResponse,
  CreateGenerationResponse,
  GetRecentGenerationsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

function serializeGeneration(g: Record<string, unknown>) {
  return {
    ...g,
    createdAt: g.createdAt instanceof Date ? g.createdAt.toISOString() : g.createdAt,
  };
}

router.get("/generations", async (req, res): Promise<void> => {
  const query = ListGenerationsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  let rows;
  if (query.data.projectId != null) {
    rows = await db
      .select()
      .from(generationsTable)
      .where(eq(generationsTable.projectId, query.data.projectId))
      .orderBy(desc(generationsTable.createdAt));
  } else {
    rows = await db
      .select()
      .from(generationsTable)
      .orderBy(desc(generationsTable.createdAt));
  }

  res.json(ListGenerationsResponse.parse(rows.map(g => serializeGeneration(g as unknown as Record<string, unknown>))));
});

router.get("/generations/recent", async (_req, res): Promise<void> => {
  const rows = await db
    .select()
    .from(generationsTable)
    .orderBy(desc(generationsTable.createdAt))
    .limit(10);
  res.json(GetRecentGenerationsResponse.parse(rows.map(g => serializeGeneration(g as unknown as Record<string, unknown>))));
});

router.post("/generations", async (req, res): Promise<void> => {
  const parsed = CreateGenerationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [generation] = await db
    .insert(generationsTable)
    .values({
      projectId: parsed.data.projectId,
      prompt: parsed.data.prompt,
      operation: parsed.data.operation,
      status: "queued",
    })
    .returning();

  // Simulate async processing
  setTimeout(async () => {
    await db
      .update(generationsTable)
      .set({ status: "completed" })
      .where(eq(generationsTable.id, generation!.id));
  }, 3000);

  res.status(201).json(CreateGenerationResponse.parse(serializeGeneration(generation as unknown as Record<string, unknown>)));
});

export default router;
