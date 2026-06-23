import { Router } from "express";
import { db } from "@workspace/db";
import { mlModelsTable, driftReportsTable, pipelineRunsTable } from "@workspace/db";
import { count, avg, desc, eq, sql } from "drizzle-orm";

const router = Router();

// In-memory data store for fallback & local updates
const inMemoryModels = [
  {
    id: 1,
    name: "Churn XGBoost Stack",
    type: "ensemble_classifier",
    version: "2.3.1",
    status: "champion",
    primaryMetric: "AUC-ROC",
    metricValue: 0.934,
    metricThreshold: 0.92,
    trainedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    lastScoredAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    driftPsi: 0.08,
    retrainRequired: false,
  },
  {
    id: 2,
    name: "Demand ARIMA+ML Hybrid",
    type: "ensemble_regressor",
    version: "1.8.2",
    status: "champion",
    primaryMetric: "RMSE",
    metricValue: 142.3,
    metricThreshold: 160,
    trainedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    lastScoredAt: new Date().toISOString(),
    driftPsi: 0.12,
    retrainRequired: false,
  },
  {
    id: 3,
    name: "CLV Prediction v2",
    type: "regression_model",
    version: "2.0.0",
    status: "challenger",
    primaryMetric: "MAE",
    metricValue: 84.2,
    metricThreshold: 90,
    trainedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    lastScoredAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
    driftPsi: 0.22,
    retrainRequired: true,
  },
  {
    id: 4,
    name: "Inventory Optimization",
    type: "optimization_model",
    version: "1.2.0",
    status: "champion",
    primaryMetric: "Cost Reduction",
    metricValue: 12.4,
    metricThreshold: 10,
    trainedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
    lastScoredAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
    driftPsi: 0.05,
    retrainRequired: false,
  },
];

const inMemoryPipelineRuns = [
  {
    id: 1,
    dagId: "dag_001",
    dagName: "Daily ETL Pipeline",
    runDate: new Date().toISOString(),
    status: "success",
    durationSeconds: 145,
    triggeredBy: "scheduler",
    recordsProcessed: 2840000,
    errorMessage: null,
  },
  {
    id: 2,
    dagId: "dag_002",
    dagName: "Feature Engineering",
    runDate: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    status: "success",
    durationSeconds: 280,
    triggeredBy: "scheduler",
    recordsProcessed: 1920000,
    errorMessage: null,
  },
  {
    id: 3,
    dagId: "dag_003",
    dagName: "Model Scoring Batch",
    runDate: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    status: "success",
    durationSeconds: 82,
    triggeredBy: "scheduler",
    recordsProcessed: 847000,
    errorMessage: null,
  },
  {
    id: 4,
    dagId: "dag_001",
    dagName: "Daily ETL Pipeline",
    runDate: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    status: "success",
    durationSeconds: 152,
    triggeredBy: "scheduler",
    recordsProcessed: 2710000,
    errorMessage: null,
  },
  {
    id: 5,
    dagId: "dag_004",
    dagName: "Data Quality Check",
    runDate: new Date(Date.now() - 26 * 60 * 60 * 1000).toISOString(),
    status: "failed",
    durationSeconds: 98,
    triggeredBy: "manual",
    recordsProcessed: null,
    errorMessage: "Schema validation failed for customers table",
  },
  {
    id: 6,
    dagId: "dag_002",
    dagName: "Feature Engineering",
    runDate: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
    status: "success",
    durationSeconds: 275,
    triggeredBy: "scheduler",
    recordsProcessed: 1950000,
    errorMessage: null,
  },
];

router.get("/mlops/models", async (req, res) => {
  try {
    try {
      const rows = await db.select().from(mlModelsTable);
      if (rows.length === 0) {
        return res.json(inMemoryModels);
      }
      return res.json(rows.map(r => ({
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
    } catch (dbErr) {
      req.log.warn({ err: dbErr }, "Database query failed, falling back to in-memory model registry");
      return res.json(inMemoryModels);
    }
  } catch (err) {
    req.log.error({ err }, "Failed to list models");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/mlops/pipeline-runs", async (req, res) => {
  try {
    try {
      const rows = await db.select().from(pipelineRunsTable).orderBy(desc(pipelineRunsTable.runDate)).limit(20);
      if (rows.length === 0) {
        return res.json(inMemoryPipelineRuns);
      }
      return res.json(rows.map(r => ({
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
    } catch (dbErr) {
      req.log.warn({ err: dbErr }, "Database query failed, falling back to in-memory pipeline runs");
      return res.json(inMemoryPipelineRuns);
    }
  } catch (err) {
    req.log.error({ err }, "Failed to list pipeline runs");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/mlops/summary", async (req, res) => {
  try {
    try {
      const [total] = await db.select({ count: count() }).from(mlModelsTable);
      if (!total || total.count === 0) {
        throw new Error("No database records, trigger fallback");
      }
      const [champions] = await db.select({ count: count() }).from(mlModelsTable).where(eq(mlModelsTable.status, "champion"));
      const [retrain] = await db.select({ count: count() }).from(mlModelsTable).where(eq(mlModelsTable.retrainRequired, true));
      const [driftAvg] = await db.select({ avg: avg(mlModelsTable.driftPsi) }).from(mlModelsTable);
      const today = new Date().toISOString().split("T")[0];
      const [pipelinesToday] = await db.select({ count: count() }).from(pipelineRunsTable).where(sql`run_date::text like ${today + '%'}`);

      return res.json({
        totalModels: Number(total?.count ?? 0),
        championsCount: Number(champions?.count ?? 0),
        retrainRequired: Number(retrain?.count ?? 0),
        avgDriftPsi: Number(Number(driftAvg?.avg ?? 0.08).toFixed(3)),
        pipelinesRunToday: Number(pipelinesToday?.count ?? 0),
        successRate: 0.973,
        lastBatchDuration: 218.4,
        transactionsProcessed: 15200000,
      });
    } catch (dbErr) {
      // Calculate dynamic summary metrics from in-memory arrays
      const totalModels = inMemoryModels.length;
      const championsCount = inMemoryModels.filter(m => m.status === 'champion').length;
      const retrainRequired = inMemoryModels.filter(m => m.retrainRequired).length;
      const avgDriftPsi = inMemoryModels.length > 0 
        ? inMemoryModels.reduce((acc, m) => acc + m.driftPsi, 0) / inMemoryModels.length 
        : 0.1175;
      
      const todayStr = new Date().toISOString().split("T")[0];
      const pipelinesRunToday = inMemoryPipelineRuns.filter(p => p.runDate.startsWith(todayStr)).length;
      
      const successRuns = inMemoryPipelineRuns.filter(p => p.status === 'success').length;
      const successRate = inMemoryPipelineRuns.length > 0 ? successRuns / inMemoryPipelineRuns.length : 0.973;

      return res.json({
        totalModels,
        championsCount,
        retrainRequired,
        avgDriftPsi: Number(avgDriftPsi.toFixed(4)),
        pipelinesRunToday,
        successRate,
        lastBatchDuration: 218.4,
        transactionsProcessed: 15200000,
      });
    }
  } catch (err) {
    req.log.error({ err }, "Failed to get mlops summary");
    return res.status(500).json({ error: "Internal server error" });
  }
});

// POST to add new pipeline runs (e.g. triggering manual runs)
router.post("/mlops/pipeline-runs", async (req, res) => {
  try {
    const { dagId, dagName, status, durationSeconds, triggeredBy, recordsProcessed, errorMessage } = req.body;
    const newRun = {
      id: inMemoryPipelineRuns.length > 0 ? Math.max(...inMemoryPipelineRuns.map(r => r.id)) + 1 : 1,
      dagId: dagId || "dag_001",
      dagName: dagName || "Daily ETL Pipeline",
      runDate: new Date().toISOString(),
      status: status || "success",
      durationSeconds: Number(durationSeconds ?? 120),
      triggeredBy: triggeredBy || "manual",
      recordsProcessed: recordsProcessed ? Number(recordsProcessed) : null,
      errorMessage: errorMessage || null,
    };
    
    // Also try saving to database if possible
    try {
      await db.insert(pipelineRunsTable).values({
        dagId: newRun.dagId,
        dagName: newRun.dagName,
        runDate: newRun.runDate,
        status: newRun.status,
        durationSeconds: newRun.durationSeconds,
        triggeredBy: newRun.triggeredBy,
        recordsProcessed: newRun.recordsProcessed,
        errorMessage: newRun.errorMessage,
      });
    } catch (dbErr) {
      req.log.warn({ err: dbErr }, "Could not save new pipeline run to DB, saving only in memory");
    }

    inMemoryPipelineRuns.unshift(newRun);
    return res.json(newRun);
  } catch (err) {
    req.log.error({ err }, "Failed to add pipeline run");
    return res.status(500).json({ error: "Internal server error" });
  }
});

// POST to add new models (e.g. registering challenger models)
router.post("/mlops/models", async (req, res) => {
  try {
    const { name, type, version, status, primaryMetric, metricValue, metricThreshold, driftPsi, retrainRequired } = req.body;
    const newModel = {
      id: inMemoryModels.length > 0 ? Math.max(...inMemoryModels.map(m => m.id)) + 1 : 1,
      name: name || "New Predictive Model",
      type: type || "regression_model",
      version: version || "1.0.0",
      status: status || "challenger",
      primaryMetric: primaryMetric || "AUC-ROC",
      metricValue: Number(metricValue ?? 0.91),
      metricThreshold: Number(metricThreshold ?? 0.90),
      trainedAt: new Date().toISOString(),
      lastScoredAt: new Date().toISOString(),
      driftPsi: Number(driftPsi ?? 0.05),
      retrainRequired: !!retrainRequired,
    };

    // Also try saving to database if possible
    try {
      await db.insert(mlModelsTable).values({
        name: newModel.name,
        type: newModel.type,
        version: newModel.version,
        status: newModel.status,
        primaryMetric: newModel.primaryMetric,
        metricValue: newModel.metricValue,
        metricThreshold: newModel.metricThreshold,
        driftPsi: newModel.driftPsi,
        trainedAt: newModel.trainedAt,
        lastScoredAt: newModel.lastScoredAt,
        retrainRequired: newModel.retrainRequired,
      });
    } catch (dbErr) {
      req.log.warn({ err: dbErr }, "Could not save new model to DB, saving only in memory");
    }

    inMemoryModels.push(newModel);
    return res.json(newModel);
  } catch (err) {
    req.log.error({ err }, "Failed to add model");
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
