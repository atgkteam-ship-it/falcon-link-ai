import { Router, type IRouter } from "express";
import { db, servicesTable } from "@workspace/db";
import { eq, ilike, or } from "drizzle-orm";
import {
  ListServicesQueryParams,
  ListServicesResponse,
  GetServiceParams,
  GetServiceResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/services", async (req, res): Promise<void> => {
  const params = ListServicesQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  let query = db.select().from(servicesTable);

  const conditions = [];
  if (params.data.category) {
    conditions.push(eq(servicesTable.category, params.data.category));
  }
  if (params.data.search) {
    const searchTerm = `%${params.data.search}%`;
    conditions.push(or(
      ilike(servicesTable.name, searchTerm),
      ilike(servicesTable.description, searchTerm),
    ));
  }

  let results;
  if (conditions.length > 0) {
    results = await query.where(conditions.length === 1 ? conditions[0] : conditions.reduce((a, b) => or(a, b)!));
  } else {
    results = await query;
  }

  res.json(ListServicesResponse.parse(results.map(s => ({
    ...s,
    nameHindi: s.nameHindi ?? null,
  }))));
});

router.get("/services/:id", async (req, res): Promise<void> => {
  const params = GetServiceParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [service] = await db.select().from(servicesTable).where(eq(servicesTable.id, params.data.id));
  if (!service) {
    res.status(404).json({ error: "Service not found" });
    return;
  }

  res.json(GetServiceResponse.parse({
    ...service,
    nameHindi: service.nameHindi ?? null,
  }));
});

export default router;
