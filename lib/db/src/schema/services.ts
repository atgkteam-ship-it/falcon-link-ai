import { pgTable, text, serial, timestamp, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const servicesTable = pgTable("services", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  nameHindi: text("name_hindi"),
  description: text("description").notNull(),
  category: text("category").notNull(),
  icon: text("icon").notNull(),
  estimatedDays: integer("estimated_days").notNull().default(7),
  minPrice: integer("min_price").notNull(),
  maxPrice: integer("max_price").notNull(),
  requiredDocuments: text("required_documents").array().notNull().default([]),
  isPopular: boolean("is_popular").notNull().default(false),
  totalBookings: integer("total_bookings").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertServiceSchema = createInsertSchema(servicesTable).omit({ id: true, createdAt: true });
export type InsertService = z.infer<typeof insertServiceSchema>;
export type Service = typeof servicesTable.$inferSelect;
