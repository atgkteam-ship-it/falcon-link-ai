import { Router, type IRouter } from "express";
import { db, agentsTable } from "@workspace/db";
import { eq, and, sql } from "drizzle-orm";
import {
  ListAgentsQueryParams,
  ListAgentsResponse,
  GetAgentParams,
  GetAgentResponse,
  GetNearbyAgentsQueryParams,
  GetNearbyAgentsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

function formatAgent(agent: typeof agentsTable.$inferSelect) {
  return {
    ...agent,
    picture: agent.picture ?? null,
    bio: agent.bio ?? null,
    homeVisitPrice: agent.homeVisitPrice ?? null,
    rating: agent.rating ?? 0,
  };
}

router.get("/agents/nearby", async (req, res): Promise<void> => {
  const params = GetNearbyAgentsQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const { lat, lng, serviceId, radiusKm = 50 } = params.data;

  // Haversine formula in SQL to calculate distance
  const distanceExpr = sql<number>`
    6371 * acos(
      cos(radians(${lat})) * cos(radians(${agentsTable.lat})) *
      cos(radians(${agentsTable.lng}) - radians(${lng})) +
      sin(radians(${lat})) * sin(radians(${agentsTable.lat}))
    )
  `;

  let agents;
  try {
    const conditions = [];
    if (serviceId) {
      conditions.push(sql`${serviceId}::text = ANY(${agentsTable.services})`);
    }

    if (conditions.length > 0) {
      agents = await db.select().from(agentsTable).where(and(...conditions));
    } else {
      agents = await db.select().from(agentsTable);
    }
  } catch {
    agents = await db.select().from(agentsTable).limit(10);
  }

  const agentsWithDistance = agents
    .filter(a => a.lat != null && a.lng != null)
    .map(a => {
      const dlat = ((a.lat! - lat) * Math.PI) / 180;
      const dlng = ((a.lng! - lng) * Math.PI) / 180;
      const haversine =
        Math.sin(dlat / 2) ** 2 +
        Math.cos((lat * Math.PI) / 180) *
          Math.cos((a.lat! * Math.PI) / 180) *
          Math.sin(dlng / 2) ** 2;
      const distanceKm = 2 * 6371 * Math.asin(Math.sqrt(haversine));
      return {
        ...formatAgent(a),
        distanceKm: Math.round(distanceKm * 10) / 10,
        estimatedArrivalMinutes: a.offerHomeVisit ? Math.round(distanceKm * 4 + 20) : null,
      };
    })
    .filter(a => a.distanceKm <= radiusKm)
    .sort((a, b) => a.distanceKm - b.distanceKm);

  // Include agents without location too, with a default large distance
  const agentsWithoutLocation = agents
    .filter(a => a.lat == null || a.lng == null)
    .map(a => ({
      ...formatAgent(a),
      distanceKm: 999,
      estimatedArrivalMinutes: null,
    }));

  const all = [...agentsWithDistance, ...agentsWithoutLocation].slice(0, 20);

  res.json(GetNearbyAgentsResponse.parse(all));
});

router.get("/agents", async (req, res): Promise<void> => {
  const params = ListAgentsQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const conditions = [];
  if (params.data.city) {
    conditions.push(eq(agentsTable.city, params.data.city));
  }
  if (params.data.pincode) {
    conditions.push(eq(agentsTable.pincode, params.data.pincode));
  }
  if (params.data.homeVisit !== undefined) {
    conditions.push(eq(agentsTable.offerHomeVisit, params.data.homeVisit));
  }
  if (params.data.verified !== undefined) {
    conditions.push(eq(agentsTable.isVerified, params.data.verified));
  }

  let agents;
  if (conditions.length > 0) {
    agents = await db.select().from(agentsTable).where(and(...conditions));
  } else {
    agents = await db.select().from(agentsTable);
  }

  res.json(ListAgentsResponse.parse(agents.map(formatAgent)));
});

router.get("/agents/:id", async (req, res): Promise<void> => {
  const params = GetAgentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [agent] = await db.select().from(agentsTable).where(eq(agentsTable.id, params.data.id));
  if (!agent) {
    res.status(404).json({ error: "Agent not found" });
    return;
  }

  res.json(GetAgentResponse.parse(formatAgent(agent)));
});

export default router;
