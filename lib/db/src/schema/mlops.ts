import { pgTable, serial, text, real, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const mlModelsTable = pgTable("ml_models", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(),
  version: text("version").notNull(),
  status: text("status").notNull().default("staging"),
  primaryMetric: text("primary_metric").notNull(),
  metricValue: real("metric_value").notNull().default(0),
  metricThreshold: real("metric_threshold").notNull().default(0),
  trainedAt: text("trained_at").notNull(),
  lastScoredAt: text("last_scored_at").notNull(),
  driftPsi: real("drift_psi").notNull().default(0),
  retrainRequired: boolean("retrain_required").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const driftReportsTable = pgTable("drift_reports", {
  id: serial("id").primaryKey(),
  modelId: integer("model_id").notNull(),
  modelName: text("model_name").notNull(),
  reportDate: text("report_date").notNull(),
  psiScore: real("psi_score").notNull().default(0),
  ksStatistic: real("ks_statistic").notNull().default(0),
  jsDivergence: real("js_divergence").notNull().default(0),
  status: text("status").notNull().default("stable"),
  featuresMonitored: integer("features_monitored").notNull().default(0),
  driftedFeatures: integer("drifted_features").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const pipelineRunsTable = pgTable("pipeline_runs", {
  id: serial("id").primaryKey(),
  dagId: text("dag_id").notNull(),
  dagName: text("dag_name").notNull(),
  runDate: text("run_date").notNull(),
  status: text("status").notNull().default("success"),
  durationSeconds: integer("duration_seconds").notNull().default(0),
  triggeredBy: text("triggered_by").notNull().default("schedule"),
  recordsProcessed: integer("records_processed"),
  errorMessage: text("error_message"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const alertsTable = pgTable("alerts", {
  id: serial("id").primaryKey(),
  type: text("type").notNull(),
  severity: text("severity").notNull().default("info"),
  message: text("message").notNull(),
  skuId: integer("sku_id"),
  resolved: boolean("resolved").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertMlModelSchema = createInsertSchema(mlModelsTable).omit({ id: true, createdAt: true });
export type InsertMlModel = z.infer<typeof insertMlModelSchema>;
export type MlModel = typeof mlModelsTable.$inferSelect;

export const insertDriftReportSchema = createInsertSchema(driftReportsTable).omit({ id: true, createdAt: true });
export type InsertDriftReport = z.infer<typeof insertDriftReportSchema>;
export type DriftReport = typeof driftReportsTable.$inferSelect;

export const insertPipelineRunSchema = createInsertSchema(pipelineRunsTable).omit({ id: true, createdAt: true });
export type InsertPipelineRun = z.infer<typeof insertPipelineRunSchema>;
export type PipelineRun = typeof pipelineRunsTable.$inferSelect;

export const insertAlertSchema = createInsertSchema(alertsTable).omit({ id: true, createdAt: true });
export type InsertAlert = z.infer<typeof insertAlertSchema>;
export type Alert = typeof alertsTable.$inferSelect;
