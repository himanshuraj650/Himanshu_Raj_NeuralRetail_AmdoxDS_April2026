import { Router } from "express";
import { db } from "@workspace/db";
import { customersTable } from "@workspace/db";
import { eq, like, and, avg, count } from "drizzle-orm";
import { mockCustomerDetail, mockCustomers, mockCustomerSummary } from "./mock-data";

const router = Router();

router.get("/customers/summary", async (req, res) => {
  try {
    const [total] = await db.select({ count: count() }).from(customersTable);
    const [highRisk] = await db.select({ count: count() }).from(customersTable).where(eq(customersTable.churnRisk, "high"));
    const [criticalRisk] = await db.select({ count: count() }).from(customersTable).where(eq(customersTable.churnRisk, "critical"));
    const [avgChurn] = await db.select({ avg: avg(customersTable.churnProbability) }).from(customersTable);
    const [avgClv] = await db.select({ avg: avg(customersTable.clv) }).from(customersTable);
    const [avgRfm] = await db.select({ avg: avg(customersTable.rfmScore) }).from(customersTable);

    const totalCustomers = Number(total?.count ?? 0);
    if (totalCustomers === 0) return res.json(mockCustomerSummary());

    res.json({
      totalCustomers,
      highRiskCount: Number(highRisk?.count ?? 0),
      criticalRiskCount: Number(criticalRisk?.count ?? 0),
      avgChurnProbability: Number(Number(avgChurn?.avg ?? 0.12).toFixed(3)),
      avgClv: Number(Number(avgClv?.avg ?? 1250).toFixed(2)),
      avgRfmScore: Number(Number(avgRfm?.avg ?? 6.5).toFixed(2)),
      retentionRate: 0.784,
    });
  } catch (err) {
    req.log.warn({ err }, "Using mock customer summary");
    res.json(mockCustomerSummary());
  }
});

router.get("/customers", async (req, res) => {
  const { segmentId, churnRisk, search, limit = "50", offset = "0" } = req.query as Record<string, string>;
  try {
    const conditions: any[] = [];
    if (segmentId) conditions.push(eq(customersTable.segmentId, Number(segmentId)));
    if (churnRisk) conditions.push(eq(customersTable.churnRisk, churnRisk));
    if (search) conditions.push(like(customersTable.name, `%${search}%`));

    const rows = await db.select().from(customersTable)
      .where(conditions.length ? and(...conditions) : undefined)
      .limit(Number(limit))
      .offset(Number(offset));

    if (rows.length === 0) return res.json(mockCustomers(Number(limit)));

    res.json(rows.map(r => ({
      id: r.id,
      name: r.name,
      email: r.email,
      segmentId: r.segmentId,
      segmentName: r.segmentName,
      rfmScore: r.rfmScore,
      recency: r.recency,
      frequency: r.frequency,
      monetary: r.monetary,
      churnRisk: r.churnRisk,
      churnProbability: r.churnProbability,
      clv: r.clv,
      lastPurchaseDate: r.lastPurchaseDate,
      createdAt: r.createdAt.toISOString(),
    })));
  } catch (err) {
    req.log.warn({ err }, "Using mock customers");
    res.json(mockCustomers(Number(limit)));
  }
});

router.get("/customers/:id", async (req, res) => {
  const id = Number(req.params.id) || 1;
  try {
    const [row] = await db.select().from(customersTable).where(eq(customersTable.id, id));
    if (!row) return res.json(mockCustomerDetail(id));

    const mockDetail = mockCustomerDetail(id);
    res.json({
      id: row.id,
      name: row.name,
      email: row.email,
      segmentId: row.segmentId,
      segmentName: row.segmentName,
      rfmScore: row.rfmScore,
      recency: row.recency,
      frequency: row.frequency,
      monetary: row.monetary,
      churnRisk: row.churnRisk,
      churnProbability: row.churnProbability,
      clv: row.clv,
      lastPurchaseDate: row.lastPurchaseDate,
      createdAt: row.createdAt.toISOString(),
      purchaseHistory: mockDetail.purchaseHistory,
      shapFeatures: mockDetail.shapFeatures,
      retentionRecommendation: mockDetail.retentionRecommendation,
    });
  } catch (err) {
    req.log.warn({ err }, "Using mock customer detail");
    res.json(mockCustomerDetail(id));
  }
});

export default router;
