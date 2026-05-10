import { Router, type IRouter } from "express";
import { db, reviewsTable, usersTable, servicesTable, bookingsTable, agentsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  CreateReviewBody,
  ListAgentReviewsParams,
  ListAgentReviewsResponse,
} from "@workspace/api-zod";

declare module "express-session" {
  interface SessionData {
    userId: number;
  }
}

const router: IRouter = Router();

router.post("/reviews", async (req, res): Promise<void> => {
  const userId = req.session.userId ?? 1;
  const parsed = CreateReviewBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [review] = await db.insert(reviewsTable).values({
    ...parsed.data,
    userId,
    comment: parsed.data.comment ?? null,
  }).returning();

  // Update agent's average rating
  const allReviews = await db.select().from(reviewsTable).where(eq(reviewsTable.agentId, parsed.data.agentId));
  const avgRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;

  await db.update(agentsTable)
    .set({
      rating: avgRating,
      totalReviews: allReviews.length,
    })
    .where(eq(agentsTable.id, parsed.data.agentId));

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  const [booking] = await db.select().from(bookingsTable).where(eq(bookingsTable.id, review.bookingId));
  const [service] = booking ? await db.select().from(servicesTable).where(eq(servicesTable.id, booking.serviceId)) : [null];

  res.status(201).json({
    id: review.id,
    agentId: review.agentId,
    bookingId: review.bookingId,
    userId: review.userId,
    rating: review.rating,
    comment: review.comment ?? null,
    userName: user?.name ?? "Anonymous",
    userPicture: user?.picture ?? null,
    serviceName: service?.name ?? "Service",
    createdAt: review.createdAt.toISOString(),
  });
});

router.get("/reviews/agent/:agentId", async (req, res): Promise<void> => {
  const params = ListAgentReviewsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const reviews = await db.select().from(reviewsTable).where(eq(reviewsTable.agentId, params.data.agentId));

  const enriched = await Promise.all(reviews.map(async (r) => {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, r.userId));
    const [booking] = await db.select().from(bookingsTable).where(eq(bookingsTable.id, r.bookingId));
    const [service] = booking ? await db.select().from(servicesTable).where(eq(servicesTable.id, booking.serviceId)) : [null];

    return {
      ...r,
      comment: r.comment ?? null,
      userName: user?.name ?? "Anonymous",
      userPicture: user?.picture ?? null,
      serviceName: service?.name ?? "Service",
      createdAt: r.createdAt.toISOString(),
    };
  }));

  res.json(ListAgentReviewsResponse.parse(enriched));
});

export default router;
