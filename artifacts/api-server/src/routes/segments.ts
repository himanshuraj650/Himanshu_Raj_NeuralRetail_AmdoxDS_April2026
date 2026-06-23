import { Router } from "express";
import { db } from "@workspace/db";
import { segmentsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/segments", async (req, res) => {
  try {
    const rows = await db.select().from(segmentsTable);
    res.json(rows.map(r => ({
      id: r.id,
      name: r.name,
      persona: r.persona,
      customerCount: r.customerCount,
      avgRfmScore: r.avgRfmScore,
      avgMonetary: r.avgMonetary,
      avgRecency: r.avgRecency,
      avgFrequency: r.avgFrequency,
      churnRate: r.churnRate,
      revenueShare: r.revenueShare,
      silhouetteScore: r.silhouetteScore,
      color: r.color,
      topCategories: JSON.parse(r.topCategories || "[]"),
    })));
  } catch (err) {
    req.log.error({ err }, "Failed to list segments");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/segments/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [row] = await db.select().from(segmentsTable).where(eq(segmentsTable.id, id));
    if (!row) return res.status(404).json({ error: "Segment not found" });
    res.json({
      id: row.id,
      name: row.name,
      persona: row.persona,
      customerCount: row.customerCount,
      avgRfmScore: row.avgRfmScore,
      avgMonetary: row.avgMonetary,
      avgRecency: row.avgRecency,
      avgFrequency: row.avgFrequency,
      churnRate: row.churnRate,
      revenueShare: row.revenueShare,
      silhouetteScore: row.silhouetteScore,
      color: row.color,
      topCategories: JSON.parse(row.topCategories || "[]"),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get segment");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
