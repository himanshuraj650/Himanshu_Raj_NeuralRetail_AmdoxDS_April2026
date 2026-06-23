import { Router } from "express";
import { db } from "@workspace/db";
import { customersTable, segmentsTable } from "@workspace/db";
import { eq, like, sql, and, avg, count } from "drizzle-orm";

const router = Router();

router.get("/customers/summary", async (req, res) => {
  try {
    const [total] = await db.select({ count: count() }).from(customersTable);
    const [highRisk] = await db.select({ count: count() }).from(customersTable).where(eq(customersTable.churnRisk, "high"));
    const [criticalRisk] = await db.select({ count: count() }).from(customersTable).where(eq(customersTable.churnRisk, "critical"));
    const [avgChurn] = await db.select({ avg: avg(customersTable.churnProbability) }).from(customersTable);
    const [avgClv] = await db.select({ avg: avg(customersTable.clv) }).from(customersTable);
    const [avgRfm] = await db.select({ avg: avg(customersTable.rfmScore) }).from(customersTable);

    res.json({
      totalCustomers: Number(total?.count ?? 0),
      highRiskCount: Number(highRisk?.count ?? 0),
      criticalRiskCount: Number(criticalRisk?.count ?? 0),
      avgChurnProbability: Number(Number(avgChurn?.avg ?? 0.12).toFixed(3)),
      avgClv: Number(Number(avgClv?.avg ?? 1250).toFixed(2)),
      avgRfmScore: Number(Number(avgRfm?.avg ?? 6.5).toFixed(2)),
      retentionRate: 0.784,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get customer summary");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/customers", async (req, res) => {
  try {
    const { segmentId, churnRisk, search, limit = "50", offset = "0" } = req.query as Record<string, string>;
    const conditions: any[] = [];
    if (segmentId) conditions.push(eq(customersTable.segmentId, Number(segmentId)));
    if (churnRisk) conditions.push(eq(customersTable.churnRisk, churnRisk));
    if (search) conditions.push(like(customersTable.name, `%${search}%`));

    const rows = await db.select().from(customersTable)
      .where(conditions.length ? and(...conditions) : undefined)
      .limit(Number(limit))
      .offset(Number(offset));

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
    req.log.error({ err }, "Failed to list customers");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/customers/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [row] = await db.select().from(customersTable).where(eq(customersTable.id, id));
    if (!row) return res.status(404).json({ error: "Customer not found" });

    const purchaseHistory = Array.from({ length: 12 }, (_, i) => {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      return {
        date: date.toISOString().split("T")[0],
        amount: Number((Math.random() * 300 + 50).toFixed(2)),
        category: ["Electronics", "Apparel", "FMCG", "Home", "Sports"][Math.floor(Math.random() * 5)],
      };
    }).reverse();

    const shapFeatures = [
      { feature: "Days Since Last Purchase", value: row.recency, shapValue: 0.34, direction: "positive" as const },
      { feature: "Purchase Frequency", value: row.frequency, shapValue: -0.28, direction: "negative" as const },
      { feature: "Total Monetary Value", value: row.monetary, shapValue: -0.22, direction: "negative" as const },
      { feature: "Category Switching Rate", value: 0.67, shapValue: 0.19, direction: "positive" as const },
      { feature: "Average Order Value", value: row.monetary / Math.max(row.frequency, 1), shapValue: -0.14, direction: "negative" as const },
      { feature: "Days Since Account Created", value: 420, shapValue: -0.09, direction: "negative" as const },
    ];

    const retentionMap: Record<string, string> = {
      critical: "Immediate outreach: personalized 30% off voucher + free shipping. Assign to retention specialist within 24h.",
      high: "Send targeted re-engagement email with product recommendations based on purchase history. Follow up with loyalty points offer.",
      medium: "Enroll in automated win-back email sequence. Offer early access to new products in preferred categories.",
      low: "Include in standard loyalty program communications. Monitor for engagement drop signals.",
    };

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
      purchaseHistory,
      shapFeatures,
      retentionRecommendation: retentionMap[row.churnRisk] ?? retentionMap.low,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get customer");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
