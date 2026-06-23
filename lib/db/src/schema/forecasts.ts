import { pgTable, serial, text, real, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const forecastsTable = pgTable("forecasts", {
  id: serial("id").primaryKey(),
  skuId: integer("sku_id").notNull(),
  skuName: text("sku_name").notNull(),
  category: text("category").notNull(),
  forecastDate: text("forecast_date").notNull(),
  predictedDemand: real("predicted_demand").notNull(),
  actualDemand: real("actual_demand"),
  lower90: real("lower_90").notNull(),
  upper90: real("upper_90").notNull(),
  horizon: text("horizon").notNull().default("daily"),
  mape: real("mape"),
  promotionFlag: boolean("promotion_flag").notNull().default(false),
  weatherImpact: real("weather_impact"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertForecastSchema = createInsertSchema(forecastsTable).omit({ id: true, createdAt: true });
export type InsertForecast = z.infer<typeof insertForecastSchema>;
export type Forecast = typeof forecastsTable.$inferSelect;
