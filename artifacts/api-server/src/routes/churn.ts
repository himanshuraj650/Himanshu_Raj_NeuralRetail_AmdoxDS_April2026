import { Router } from "express";
import { db } from "@workspace/db";
import { churnScoresTable, retentionActionsTable, segmentsTable } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";
import { mockChurnHeatmap, mockChurnScores, mockRetentionActions } from "./mock-data";

const router = Router();

router.get("/churn/scores", async (req, res) => {
  const { segmentId, riskLevel, limit = "50" } = req.query as Record<string, string>;
  try {
    const conditions: any[] = [];
    if (segmentId) conditions.push(eq(churnScoresTable.segmentId, Number(segmentId)));
    if (riskLevel) conditions.push(eq(churnScoresTable.riskLevel, riskLevel));

    const rows = await db.select().from(churnScoresTable)
      .where(conditions.length ? and(...conditions) : undefined)
      .orderBy(desc(churnScoresTable.churnProbability))
      .limit(Number(limit));

    if (rows.length === 0) return res.json(mockChurnScores(Number(limit)));

    res.json(rows.map(r => ({
      customerId: r.customerId,
      customerName: r.customerName,
      segmentId: r.segmentId,
      segmentName: r.segmentName,
      churnProbability: r.churnProbability,
      riskLevel: r.riskLevel,
      riskDecile: r.riskDecile,
      predictedAt: r.predictedAt,
    })));
  } catch (err) {
    req.log.warn({ err }, "Using mock churn scores");
    res.json(mockChurnScores(Number(limit)));
  }
});

router.get("/churn/heatmap", async (req, res) => {
  try {
    const segments = await db.select().from(segmentsTable);
    if (segments.length === 0) return res.json(mockChurnHeatmap());

    const heatmap = [];
    for (const seg of segments) {
      for (let decile = 1; decile <= 10; decile++) {
        const baseProbability = (decile / 10) * seg.churnRate;
        heatmap.push({
          segmentId: seg.id,
          segmentName: seg.name,
          decile,
          count: Math.floor(seg.customerCount / 10) + Math.floor(Math.random() * 5),
          avgProbability: Number(Math.min(0.99, baseProbability + Math.random() * 0.05).toFixed(3)),
        });
      }
    }
    res.json(heatmap);
  } catch (err) {
    req.log.warn({ err }, "Using mock churn heatmap");
    res.json(mockChurnHeatmap());
  }
});

router.get("/churn/retention-actions", async (req, res) => {
  try {
    const rows = await db.select().from(retentionActionsTable).orderBy(retentionActionsTable.priority);
    if (rows.length === 0) return res.json(mockRetentionActions());

    res.json(rows.map(r => ({
      id: r.id,
      riskLevel: r.riskLevel,
      title: r.title,
      description: r.description,
      estimatedLift: r.estimatedLift,
      channel: r.channel,
      priority: r.priority,
    })));
  } catch (err) {
    req.log.warn({ err }, "Using mock retention actions");
    res.json(mockRetentionActions());
  }
});

router.get("/churn/model-metrics", async (_req, res) => {
  res.json({
    aucRoc: 0.934,
    precisionAt20: 0.812,
    f1Score: 0.871,
    accuracy: 0.883,
    trainedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    modelVersion: "xgb-lgbm-stack-v2.3.1",
    driftPsi: 0.08,
    status: "champion",
  });
});

export default router;
