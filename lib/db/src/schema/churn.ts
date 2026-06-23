import { pgTable, serial, text, real, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const churnScoresTable = pgTable("churn_scores", {
  id: serial("id").primaryKey(),
  customerId: integer("customer_id").notNull(),
  customerName: text("customer_name").notNull(),
  segmentId: integer("segment_id").notNull(),
  segmentName: text("segment_name").notNull(),
  churnProbability: real("churn_probability").notNull().default(0),
  riskLevel: text("risk_level").notNull().default("low"),
  riskDecile: integer("risk_decile").notNull().default(1),
  predictedAt: text("predicted_at").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const retentionActionsTable = pgTable("retention_actions", {
  id: serial("id").primaryKey(),
  riskLevel: text("risk_level").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  estimatedLift: real("estimated_lift").notNull().default(0),
  channel: text("channel").notNull(),
  priority: integer("priority").notNull().default(1),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const revenueTrendTable = pgTable("revenue_trend", {
  id: serial("id").primaryKey(),
  date: text("date").notNull(),
  revenue: real("revenue").notNull().default(0),
  forecast: real("forecast").notNull().default(0),
  gmv: real("gmv").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertChurnScoreSchema = createInsertSchema(churnScoresTable).omit({ id: true, createdAt: true });
export type InsertChurnScore = z.infer<typeof insertChurnScoreSchema>;
export type ChurnScore = typeof churnScoresTable.$inferSelect;

export const insertRetentionActionSchema = createInsertSchema(retentionActionsTable).omit({ id: true, createdAt: true });
export type InsertRetentionAction = z.infer<typeof insertRetentionActionSchema>;
export type RetentionAction = typeof retentionActionsTable.$inferSelect;

export const insertRevenueTrendSchema = createInsertSchema(revenueTrendTable).omit({ id: true, createdAt: true });
export type InsertRevenueTrend = z.infer<typeof insertRevenueTrendSchema>;
export type RevenueTrend = typeof revenueTrendTable.$inferSelect;
