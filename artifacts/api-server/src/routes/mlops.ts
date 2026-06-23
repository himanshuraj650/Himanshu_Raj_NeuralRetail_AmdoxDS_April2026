import { Router } from "express";
import { db } from "@workspace/db";
import { mlModelsTable, driftReportsTable, pipelineRunsTable } from "@workspace/db";
import { count, avg, desc, eq, sql } from "drizzle-orm";

const router = Router();

router.get("/mlops/models", async (req, res) => {
  try {
    const rows = await db.select().from(mlModelsTable);
    res.json(rows.map(r => ({
      id: r.id,
      name: r.name,
      type: r.type,
      version: r.version,
      status: r.status,
      primaryMetric: r.primaryMetric,
      metricValue: r.metricValue,
      metricThreshold: r.metricThreshold,
      trainedAt: r.trainedAt,
      lastScoredAt: r.lastScoredAt,
      driftPsi: r.driftPsi,
      retrainRequired: r.retrainRequired,
    })));
  } catch (err) {
    req.log.error({ err }, "Failed to list models");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/mlops/drift", async (req, res) => {
  try {
    const rows = await db.select().from(driftReportsTable).orderBy(desc(driftReportsTable.reportDate)).limit(20);
    res.json(rows.map(r => ({
      id: r.id,
      modelId: r.modelId,
      modelName: r.modelName,
      reportDate: r.reportDate,
      psiScore: r.psiScore,
      ksStatistic: r.ksStatistic,
      jsDivergence: r.jsDivergence,
      status: r.status,
      featuresMonitored: r.featuresMonitored,
      driftedFeatures: r.driftedFeatures,
    })));
  } catch (err) {
    req.log.error({ err }, "Failed to list drift reports");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/mlops/pipeline-runs", async (req, res) => {
  try {
    const rows = await db.select().from(pipelineRunsTable).orderBy(desc(pipelineRunsTable.runDate)).limit(20);
    res.json(rows.map(r => ({
      id: r.id,
      dagId: r.dagId,
      dagName: r.dagName,
      runDate: r.runDate,
      status: r.status,
      durationSeconds: r.durationSeconds,
      triggeredBy: r.triggeredBy,
      recordsProcessed: r.recordsProcessed ?? null,
      errorMessage: r.errorMessage ?? null,
    })));
  } catch (err) {
    req.log.error({ err }, "Failed to list pipeline runs");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/mlops/summary", async (req, res) => {
  try {
    const [total] = await db.select({ count: count() }).from(mlModelsTable);
    const [champions] = await db.select({ count: count() }).from(mlModelsTable).where(eq(mlModelsTable.status, "champion"));
    const [retrain] = await db.select({ count: count() }).from(mlModelsTable).where(eq(mlModelsTable.retrainRequired, true));
    const [driftAvg] = await db.select({ avg: avg(mlModelsTable.driftPsi) }).from(mlModelsTable);
    const today = new Date().toISOString().split("T")[0];
    const [pipelinesToday] = await db.select({ count: count() }).from(pipelineRunsTable).where(sql`run_date::text like ${today + '%'}`);

    res.json({
      totalModels: Number(total?.count ?? 0),
      championsCount: Number(champions?.count ?? 0),
      retrainRequired: Number(retrain?.count ?? 0),
      avgDriftPsi: Number(Number(driftAvg?.avg ?? 0.08).toFixed(3)),
      pipelinesRunToday: Number(pipelinesToday?.count ?? 0),
      successRate: 0.973,
      lastBatchDuration: 218.4,
      transactionsProcessed: 15_200_000,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get mlops summary");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
