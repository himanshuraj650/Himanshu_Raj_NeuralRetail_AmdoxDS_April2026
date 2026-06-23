import { pgTable, serial, text, real, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const skusTable = pgTable("skus", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  brand: text("brand").notNull(),
  price: real("price").notNull(),
  stockLevel: integer("stock_level").notNull().default(0),
  safetyStock: integer("safety_stock").notNull().default(0),
  reorderPoint: integer("reorder_point").notNull().default(0),
  leadTimeDays: integer("lead_time_days").notNull().default(7),
  abcClass: text("abc_class").notNull().default("B"),
  xyzClass: text("xyz_class").notNull().default("Y"),
  unitCost: real("unit_cost").notNull().default(0),
  monthlyDemand: real("monthly_demand").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertSkuSchema = createInsertSchema(skusTable).omit({ id: true, createdAt: true });
export type InsertSku = z.infer<typeof insertSkuSchema>;
export type Sku = typeof skusTable.$inferSelect;
