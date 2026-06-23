import { pgTable, serial, text, real, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const segmentsTable = pgTable("segments", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  persona: text("persona").notNull(),
  customerCount: integer("customer_count").notNull().default(0),
  avgRfmScore: real("avg_rfm_score").notNull().default(0),
  avgMonetary: real("avg_monetary").notNull().default(0),
  avgRecency: real("avg_recency").notNull().default(0),
  avgFrequency: real("avg_frequency").notNull().default(0),
  churnRate: real("churn_rate").notNull().default(0),
  revenueShare: real("revenue_share").notNull().default(0),
  silhouetteScore: real("silhouette_score").notNull().default(0),
  color: text("color").notNull().default("#E84E1B"),
  topCategories: text("top_categories").notNull().default("[]"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const customersTable = pgTable("customers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  segmentId: integer("segment_id").notNull(),
  segmentName: text("segment_name").notNull(),
  rfmScore: real("rfm_score").notNull().default(0),
  recency: integer("recency").notNull().default(0),
  frequency: integer("frequency").notNull().default(0),
  monetary: real("monetary").notNull().default(0),
  churnRisk: text("churn_risk").notNull().default("low"),
  churnProbability: real("churn_probability").notNull().default(0),
  clv: real("clv").notNull().default(0),
  lastPurchaseDate: text("last_purchase_date").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertSegmentSchema = createInsertSchema(segmentsTable).omit({ id: true, createdAt: true });
export type InsertSegment = z.infer<typeof insertSegmentSchema>;
export type Segment = typeof segmentsTable.$inferSelect;

export const insertCustomerSchema = createInsertSchema(customersTable).omit({ id: true, createdAt: true });
export type InsertCustomer = z.infer<typeof insertCustomerSchema>;
export type Customer = typeof customersTable.$inferSelect;
