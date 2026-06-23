import { Router } from "express";
import { db } from "@workspace/db";
import { skusTable } from "@workspace/db";
import { eq, like, sql, and } from "drizzle-orm";

const router = Router();

router.get("/skus", async (req, res) => {
  try {
    const { category, search, limit = "50", offset = "0" } = req.query as Record<string, string>;
    const conditions = [];
    if (category) conditions.push(eq(skusTable.category, category));
    if (search) conditions.push(like(skusTable.name, `%${search}%`));

    const rows = await db.select().from(skusTable)
      .where(conditions.length ? and(...conditions) : undefined)
      .limit(Number(limit))
      .offset(Number(offset));

    res.json(rows.map(r => ({
      id: r.id,
      name: r.name,
      category: r.category,
      brand: r.brand,
      price: r.price,
      stockLevel: r.stockLevel,
      safetyStock: r.safetyStock,
      reorderPoint: r.reorderPoint,
      leadTimeDays: r.leadTimeDays,
      abcClass: r.abcClass,
      xyzClass: r.xyzClass,
      unitCost: r.unitCost,
      monthlyDemand: r.monthlyDemand,
      createdAt: r.createdAt.toISOString(),
    })));
  } catch (err) {
    req.log.error({ err }, "Failed to list SKUs");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/skus/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [row] = await db.select().from(skusTable).where(eq(skusTable.id, id));
    if (!row) return res.status(404).json({ error: "SKU not found" });
    res.json({
      id: row.id,
      name: row.name,
      category: row.category,
      brand: row.brand,
      price: row.price,
      stockLevel: row.stockLevel,
      safetyStock: row.safetyStock,
      reorderPoint: row.reorderPoint,
      leadTimeDays: row.leadTimeDays,
      abcClass: row.abcClass,
      xyzClass: row.xyzClass,
      unitCost: row.unitCost,
      monthlyDemand: row.monthlyDemand,
      createdAt: row.createdAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get SKU");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
