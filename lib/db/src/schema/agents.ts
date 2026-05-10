import { pgTable, text, serial, timestamp, integer, boolean, doublePrecision } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const agentsTable = pgTable("agents", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id),
  name: text("name").notNull(),
  picture: text("picture"),
  city: text("city").notNull(),
  pincode: text("pincode").notNull(),
  bio: text("bio"),
  services: text("services").array().notNull().default([]),
  rating: doublePrecision("rating").notNull().default(0),
  totalReviews: integer("total_reviews").notNull().default(0),
  completedJobs: integer("completed_jobs").notNull().default(0),
  isVerified: boolean("is_verified").notNull().default(false),
  offerHomeVisit: boolean("offer_home_visit").notNull().default(false),
  homeVisitPrice: integer("home_visit_price"),
  responseTimeMinutes: integer("response_time_minutes").notNull().default(30),
  verificationBadges: text("verification_badges").array().notNull().default([]),
  lat: doublePrecision("lat"),
  lng: doublePrecision("lng"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertAgentSchema = createInsertSchema(agentsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertAgent = z.infer<typeof insertAgentSchema>;
export type Agent = typeof agentsTable.$inferSelect;
