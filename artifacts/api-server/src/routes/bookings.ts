import { Router, type IRouter } from "express";
import { db, bookingsTable, agentsTable, servicesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import {
  ListBookingsQueryParams,
  ListBookingsResponse,
  CreateBookingBody,
  GetBookingParams,
  GetBookingResponse,
  UpdateBookingParams,
  UpdateBookingBody,
  UpdateBookingResponse,
} from "@workspace/api-zod";

declare module "express-session" {
  interface SessionData {
    userId: number;
  }
}

const router: IRouter = Router();

async function getBookingWithRelations(bookingId: number) {
  const [booking] = await db.select().from(bookingsTable).where(eq(bookingsTable.id, bookingId));
  if (!booking) return null;

  const [agent] = await db.select().from(agentsTable).where(eq(agentsTable.id, booking.agentId));
  const [service] = await db.select().from(servicesTable).where(eq(servicesTable.id, booking.serviceId));

  return {
    ...booking,
    address: booking.address ?? null,
    notes: booking.notes ?? null,
    createdAt: booking.createdAt.toISOString(),
    agent: agent ? {
      ...agent,
      picture: agent.picture ?? null,
      bio: agent.bio ?? null,
      homeVisitPrice: agent.homeVisitPrice ?? null,
    } : null,
    service: service ? { ...service, nameHindi: service.nameHindi ?? null } : null,
  };
}

router.get("/bookings", async (req, res): Promise<void> => {
  const userId = req.session.userId ?? 1; // Default to user 1 for demo
  const params = ListBookingsQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const conditions = [eq(bookingsTable.userId, userId)];
  if (params.data.status) {
    conditions.push(eq(bookingsTable.status, params.data.status as "pending" | "confirmed" | "in_progress" | "completed" | "cancelled"));
  }

  const bookings = await db.select().from(bookingsTable).where(and(...conditions));

  const enriched = await Promise.all(bookings.map(async (b) => {
    const [agent] = await db.select().from(agentsTable).where(eq(agentsTable.id, b.agentId));
    const [service] = await db.select().from(servicesTable).where(eq(servicesTable.id, b.serviceId));
    return {
      ...b,
      address: b.address ?? null,
      notes: b.notes ?? null,
      createdAt: b.createdAt.toISOString(),
      agent: agent ? { ...agent, picture: agent.picture ?? null, bio: agent.bio ?? null, homeVisitPrice: agent.homeVisitPrice ?? null } : null,
      service: service ? { ...service, nameHindi: service.nameHindi ?? null } : null,
    };
  }));

  res.json(ListBookingsResponse.parse(enriched));
});

router.post("/bookings", async (req, res): Promise<void> => {
  const userId = req.session.userId ?? 1;
  const parsed = CreateBookingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [agent] = await db.select().from(agentsTable).where(eq(agentsTable.id, parsed.data.agentId));
  const [service] = await db.select().from(servicesTable).where(eq(servicesTable.id, parsed.data.serviceId));

  if (!agent || !service) {
    res.status(404).json({ error: "Agent or service not found" });
    return;
  }

  const basePrice = service.minPrice;
  const homeVisitSurcharge = parsed.data.isHomeVisit ? (agent.homeVisitPrice ?? 200) : 0;
  const totalPrice = basePrice + homeVisitSurcharge;

  const [booking] = await db.insert(bookingsTable).values({
    userId,
    agentId: parsed.data.agentId,
    serviceId: parsed.data.serviceId,
    scheduledDate: parsed.data.scheduledDate,
    scheduledTime: parsed.data.scheduledTime,
    isHomeVisit: parsed.data.isHomeVisit,
    address: parsed.data.address ?? null,
    notes: parsed.data.notes ?? null,
    totalPrice,
    status: "pending",
  }).returning();

  const enriched = await getBookingWithRelations(booking.id);
  res.status(201).json(GetBookingResponse.parse(enriched));
});

router.get("/bookings/:id", async (req, res): Promise<void> => {
  const params = GetBookingParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const booking = await getBookingWithRelations(params.data.id);
  if (!booking) {
    res.status(404).json({ error: "Booking not found" });
    return;
  }

  res.json(GetBookingResponse.parse(booking));
});

router.patch("/bookings/:id", async (req, res): Promise<void> => {
  const params = UpdateBookingParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const body = UpdateBookingBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const updateData: Record<string, unknown> = {};
  if (body.data.status) updateData.status = body.data.status;
  if (body.data.notes !== undefined) updateData.notes = body.data.notes;

  const [updated] = await db.update(bookingsTable)
    .set(updateData)
    .where(eq(bookingsTable.id, params.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Booking not found" });
    return;
  }

  const enriched = await getBookingWithRelations(updated.id);
  res.json(UpdateBookingResponse.parse(enriched));
});

export default router;
