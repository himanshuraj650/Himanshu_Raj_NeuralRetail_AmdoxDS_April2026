import { pgTable, serial, text, real, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const inventoryItemsTable = pgTable("inventory_items", {
  id: serial("id").primaryKey(),
  skuId: integer("sku_id").notNull(),
  skuName: text("sku_name").notNull(),
  category: text("category").notNull(),
  currentStock: integer("current_stock").notNull().default(0),
  safetyStock: integer("safety_stock").notNull().default(0),
  reorderPoint: integer("reorder_point").notNull().default(0),
  eoqQuantity: integer("eoq_quantity").notNull().default(0),
  abcClass: text("abc_class").notNull().default("B"),
  xyzClass: text("xyz_class").notNull().default("Y"),
  riskLevel: text("risk_level").notNull().default("ok"),
  holdingCost: real("holding_cost").notNull().default(0),
  leadTimeDays: integer("lead_time_days").notNull().default(7),
  supplierName: text("supplier_name").notNull(),
  daysOfStock: real("days_of_stock"),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const reorderAlertsTable = pgTable("reorder_alerts", {
  id: serial("id").primaryKey(),
  skuId: integer("sku_id").notNull(),
  skuName: text("sku_name").notNull(),
  category: text("category").notNull(),
  currentStock: integer("current_stock").notNull().default(0),
  reorderPoint: integer("reorder_point").notNull().default(0),
  eoqQuantity: integer("eoq_quantity").notNull().default(0),
  urgency: text("urgency").notNull().default("medium"),
  supplierName: text("supplier_name").notNull(),
  leadTimeDays: integer("lead_time_days").notNull().default(7),
  estimatedStockoutDate: text("estimated_stockout_date").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertInventoryItemSchema = createInsertSchema(inventoryItemsTable).omit({ id: true, updatedAt: true });
export type InsertInventoryItem = z.infer<typeof insertInventoryItemSchema>;
export type InventoryItem = typeof inventoryItemsTable.$inferSelect;

export const insertReorderAlertSchema = createInsertSchema(reorderAlertsTable).omit({ id: true, createdAt: true });
export type InsertReorderAlert = z.infer<typeof insertReorderAlertSchema>;
export type ReorderAlert = typeof reorderAlertsTable.$inferSelect;
