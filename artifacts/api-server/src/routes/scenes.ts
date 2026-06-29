import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, scenesTable } from "@workspace/db";
import {
  CreateSceneBody,
  UpdateSceneBody,
  UpdateSceneParams,
  ListScenesQueryParams,
  ListScenesResponse,
  CreateSceneResponse,
  UpdateSceneResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

function serializeScene(s: Record<string, unknown>) {
  return {
    ...s,
    createdAt: s.createdAt instanceof Date ? s.createdAt.toISOString() : s.createdAt,
  };
}

router.get("/scenes", async (req, res): Promise<void> => {
  const query = ListScenesQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  let scenes;
  if (query.data.projectId != null) {
    scenes = await db
      .select()
      .from(scenesTable)
      .where(eq(scenesTable.projectId, query.data.projectId));
  } else {
    scenes = await db.select().from(scenesTable);
  }

  res.json(ListScenesResponse.parse(scenes.map(s => serializeScene(s as unknown as Record<string, unknown>))));
});

router.post("/scenes", async (req, res): Promise<void> => {
  const parsed = CreateSceneBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const defaultObjects = [
    {
      id: "car-body", name: "Car Body", type: "mesh", visible: true, children: [
        { id: "doors", name: "Doors", type: "mesh", visible: true, children: [
          { id: "door-fl", name: "Door_FL", type: "mesh", visible: true, children: [] },
          { id: "door-fr", name: "Door_FR", type: "mesh", visible: true, children: [] },
          { id: "door-rl", name: "Door_RL", type: "mesh", visible: true, children: [] },
          { id: "door-rr", name: "Door_RR", type: "mesh", visible: true, children: [] },
        ]},
        { id: "hood", name: "Hood", type: "mesh", visible: true, children: [] },
        { id: "trunk", name: "Trunk", type: "mesh", visible: true, children: [] },
      ],
    },
    { id: "lights", name: "Lights", type: "light", visible: true, children: [
      { id: "headlights", name: "Headlights", type: "light", visible: true, children: [] },
      { id: "taillights", name: "Taillights", type: "light", visible: true, children: [] },
    ]},
    { id: "windows", name: "Windows", type: "mesh", visible: true, children: [] },
    { id: "interior", name: "Interior", type: "mesh", visible: true, children: [
      { id: "seats", name: "Seats", type: "mesh", visible: true, children: [] },
      { id: "dashboard-obj", name: "Dashboard", type: "mesh", visible: true, children: [] },
    ]},
    { id: "engine", name: "Engine", type: "mesh", visible: true, children: [] },
    { id: "wheels", name: "Wheels", type: "mesh", visible: true, children: [
      { id: "wheel-fl", name: "Wheel_FL", type: "mesh", visible: true, children: [] },
      { id: "wheel-fr", name: "Wheel_FR", type: "mesh", visible: true, children: [] },
      { id: "wheel-rl", name: "Wheel_RL", type: "mesh", visible: true, children: [] },
      { id: "wheel-rr", name: "Wheel_RR", type: "mesh", visible: true, children: [] },
    ]},
    { id: "spoiler", name: "Spoiler", type: "mesh", visible: true, children: [] },
    { id: "mirrors", name: "Mirrors", type: "mesh", visible: true, children: [] },
    { id: "blueprint", name: "Blueprint", type: "ai_layer", visible: false, children: [] },
    { id: "reference-images", name: "Reference Images", type: "ai_layer", visible: true, children: [] },
  ];

  const [scene] = await db
    .insert(scenesTable)
    .values({
      projectId: parsed.data.projectId,
      name: parsed.data.name,
      objects: defaultObjects,
    })
    .returning();

  res.status(201).json(CreateSceneResponse.parse(serializeScene(scene as unknown as Record<string, unknown>)));
});

router.patch("/scenes/:id", async (req, res): Promise<void> => {
  const params = UpdateSceneParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateSceneBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  const updateData: Record<string, unknown> = {};
  if (parsed.data.name !== undefined) updateData.name = parsed.data.name;
  if (parsed.data.objects !== undefined) updateData.objects = parsed.data.objects;

  const [scene] = await db
    .update(scenesTable)
    .set(updateData)
    .where(eq(scenesTable.id, id))
    .returning();

  if (!scene) {
    res.status(404).json({ error: "Scene not found" });
    return;
  }

  res.json(UpdateSceneResponse.parse(serializeScene(scene as unknown as Record<string, unknown>)));
});

export default router;
