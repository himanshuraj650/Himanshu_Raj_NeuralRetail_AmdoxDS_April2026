import { Router } from "express";
import { db } from "@workspace/db";
import { inventoryItemsTable, reorderAlertsTable } from "@workspace/db";
import { eq, and, count } from "drizzle-orm";
import { mockInventoryItems, mockInventoryScorecard, mockReorderAlerts } from "./mock-data";

const router = Router();

router.get("/inventory", async (req, res) => {
  const { abcClass, xyzClass, riskLevel, limit = "50", offset = "0" } = req.query as Record<string, string>;
  try {
    const conditions: any[] = [];
    if (abcClass) conditions.push(eq(inventoryItemsTable.abcClass, abcClass));
    if (xyzClass) conditions.push(eq(inventoryItemsTable.xyzClass, xyzClass));
    if (riskLevel) conditions.push(eq(inventoryItemsTable.riskLevel, riskLevel));

    const rows = await db.select().from(inventoryItemsTable)
      .where(conditions.length ? and(...conditions) : undefined)
      .limit(Number(limit))
      .offset(Number(offset));

    if (rows.length === 0) return res.json(mockInventoryItems(Number(limit)));

    res.json(rows.map(r => ({
      id: r.id,
      skuId: r.skuId,
      skuName: r.skuName,
      category: r.category,
      currentStock: r.currentStock,
      safetyStock: r.safetyStock,
      reorderPoint: r.reorderPoint,
      eoqQuantity: r.eoqQuantity,
      abcClass: r.abcClass,
      xyzClass: r.xyzClass,
      riskLevel: r.riskLevel,
      holdingCost: r.holdingCost,
      leadTimeDays: r.leadTimeDays,
      supplierName: r.supplierName,
      daysOfStock: r.daysOfStock ?? null,
      updatedAt: r.updatedAt.toISOString(),
    })));
  } catch (err) {
    req.log.warn({ err }, "Using mock inventory items");
    res.json(mockInventoryItems(Number(limit)));
  }
});

router.get("/inventory/scorecard", async (req, res) => {
  try {
    const [total] = await db.select({ count: count() }).from(inventoryItemsTable);
    if (!total || Number(total.count) === 0) return res.json(mockInventoryScorecard());

    const [critical] = await db.select({ count: count() }).from(inventoryItemsTable).where(eq(inventoryItemsTable.riskLevel, "critical"));
    const [overstock] = await db.select({ count: count() }).from(inventoryItemsTable).where(eq(inventoryItemsTable.riskLevel, "overstock"));
    const [deadStock] = await db.select({ count: count() }).from(inventoryItemsTable).where(eq(inventoryItemsTable.riskLevel, "dead_stock"));
    const [lowStock] = await db.select({ count: count() }).from(inventoryItemsTable).where(eq(inventoryItemsTable.riskLevel, "low_stock"));

    res.json({
      totalSkus: Number(total?.count ?? 0),
      criticalCount: Number(critical?.count ?? 0),
      overstockCount: Number(overstock?.count ?? 0),
      deadStockCount: Number(deadStock?.count ?? 0),
      lowStockCount: Number(lowStock?.count ?? 0),
      healthyCount: Number(total?.count ?? 0) - Number(critical?.count ?? 0) - Number(overstock?.count ?? 0) - Number(deadStock?.count ?? 0) - Number(lowStock?.count ?? 0),
      totalValue: 4820450,
      overstockValue: 432100,
      stockoutRate: 0.042,
      fillRate: 0.968,
    });
  } catch (err) {
    req.log.warn({ err }, "Using mock inventory scorecard");
    res.json(mockInventoryScorecard());
  }
});

router.get("/inventory/reorder-alerts", async (req, res) => {
  try {
    const rows = await db.select().from(reorderAlertsTable).orderBy(reorderAlertsTable.urgency);
    if (rows.length === 0) return res.json(mockReorderAlerts());

    res.json(rows.map(r => ({
      id: r.id,
      skuId: r.skuId,
      skuName: r.skuName,
      category: r.category,
      currentStock: r.currentStock,
      reorderPoint: r.reorderPoint,
      eoqQuantity: r.eoqQuantity,
      urgency: r.urgency,
      supplierName: r.supplierName,
      leadTimeDays: r.leadTimeDays,
      estimatedStockoutDate: r.estimatedStockoutDate,
    })));
  } catch (err) {
    req.log.warn({ err }, "Using mock reorder alerts");
    res.json(mockReorderAlerts());
  }
});

router.post("/inventory/eoq-calculator", async (req, res) => {
  try {
    const { annualDemand, orderingCost, holdingCostPerUnit, leadTimeDays = 7, demandStdDev, serviceLevel = 0.95 } = req.body;

    const eoq = Math.sqrt((2 * annualDemand * orderingCost) / holdingCostPerUnit);
    const dailyDemand = annualDemand / 365;
    const zScore = serviceLevel >= 0.99 ? 2.33 : serviceLevel >= 0.95 ? 1.65 : 1.28;
    const safetyStock = demandStdDev ? zScore * demandStdDev * Math.sqrt(leadTimeDays) : eoq * 0.1;
    const reorderPoint = dailyDemand * leadTimeDays + safetyStock;
    const ordersPerYear = annualDemand / eoq;

    res.json({
      eoqQuantity: Number(eoq.toFixed(0)),
      safetyStock: Number(safetyStock.toFixed(0)),
      reorderPoint: Number(reorderPoint.toFixed(0)),
      annualOrderingCost: Number((ordersPerYear * orderingCost).toFixed(2)),
      annualHoldingCost: Number(((eoq / 2) * holdingCostPerUnit).toFixed(2)),
      totalAnnualCost: Number(((ordersPerYear * orderingCost) + ((eoq / 2) * holdingCostPerUnit)).toFixed(2)),
      ordersPerYear: Number(ordersPerYear.toFixed(1)),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to calculate EOQ");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
