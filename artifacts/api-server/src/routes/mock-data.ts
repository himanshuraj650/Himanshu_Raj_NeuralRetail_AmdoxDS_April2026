export function mockForecasts(limit = 30) {
  return Array.from({ length: limit }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() + i);
    const baseDemand = 1200 + Math.random() * 600;
    return {
      id: i + 1,
      skuId: 101,
      skuName: "Wireless Headphones Pro",
      category: "Electronics",
      forecastDate: date.toISOString().split("T")[0],
      predictedDemand: Number(baseDemand.toFixed(0)),
      actualDemand: i < 15 ? Number((baseDemand + (Math.random() * 300 - 150)).toFixed(0)) : null,
      lower90: Number((baseDemand * 0.85).toFixed(0)),
      upper90: Number((baseDemand * 1.15).toFixed(0)),
      horizon: "daily",
      mape: Number((8.3 + Math.random() * 5).toFixed(2)),
      promotionFlag: Math.random() > 0.7,
      weatherImpact: Number((Math.random() * 0.2 - 0.1).toFixed(3)),
      createdAt: new Date().toISOString(),
    };
  });
}

export function mockForecastSummary() {
  return {
    avgMape: 7.8,
    totalSkus: 50,
    skusBelow10pct: 42,
    skusAbove20pct: 5,
    weeklyRetrainStatus: "completed",
    lastTrainedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  };
}

export function mockForecastAccuracy(limit = 12) {
  const categories = ["Electronics", "Apparel", "FMCG", "Home", "Sports"];
  return Array.from({ length: limit }, (_, i) => ({
    skuId: 1000 + i,
    skuName: ["Wireless Headphones Pro", "Winter Coat Pro", "Coffee Beans Premium", "Air Fryer XL", "Trail Running Shoes"][i % 5],
    category: categories[i % categories.length],
    mape: Number((5 + i * 1.7 + Math.random() * 2).toFixed(2)),
    rmse: Number((Math.random() * 40 + 10).toFixed(1)),
    bias: Number((Math.random() * 4 - 2).toFixed(2)),
    coverageRate: Number((Math.random() * 10 + 88).toFixed(1)),
    rank: i + 1,
  }));
}

export function mockCustomerSummary() {
  return {
    totalCustomers: 15284,
    highRiskCount: 864,
    criticalRiskCount: 217,
    avgChurnProbability: 0.124,
    avgClv: 1842.5,
    avgRfmScore: 6.8,
    retentionRate: 0.784,
  };
}

export function mockCustomers(limit = 50) {
  const segments = ["High-Value", "Growth", "At-Risk", "Dormant", "New"];
  const risks = ["low", "medium", "high", "critical"];
  return Array.from({ length: limit }, (_, i) => ({
    id: i + 1,
    name: `Customer ${i + 1}`,
    email: `customer${i + 1}@example.com`,
    segmentId: Math.floor(i / 10) + 1,
    segmentName: segments[Math.floor(i / 10) % segments.length],
    rfmScore: Number((Math.random() * 10).toFixed(1)),
    recency: Math.floor(Math.random() * 365),
    frequency: Math.floor(Math.random() * 50) + 5,
    monetary: Number((Math.random() * 5000 + 500).toFixed(2)),
    churnRisk: risks[Math.floor(Math.random() * risks.length)],
    churnProbability: Number(Math.random().toFixed(3)),
    clv: Number((Math.random() * 15000 + 500).toFixed(2)),
    lastPurchaseDate: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    createdAt: new Date().toISOString(),
  }));
}

export function mockCustomerDetail(id = 1) {
  const base = mockCustomers(Math.max(id, 1))[Math.max(id - 1, 0)] ?? mockCustomers(1)[0];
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
    { feature: "Days Since Last Purchase", value: base.recency, shapValue: 0.34, direction: "positive" as const },
    { feature: "Purchase Frequency", value: base.frequency, shapValue: -0.28, direction: "negative" as const },
    { feature: "Total Monetary Value", value: base.monetary, shapValue: -0.22, direction: "negative" as const },
    { feature: "Category Switching Rate", value: 0.67, shapValue: 0.19, direction: "positive" as const },
    { feature: "Average Order Value", value: base.monetary / Math.max(base.frequency, 1), shapValue: -0.14, direction: "negative" as const },
    { feature: "Days Since Account Created", value: 420, shapValue: -0.09, direction: "negative" as const },
  ];
  const retentionMap: Record<string, string> = {
    critical: "Immediate outreach: personalized 30% off voucher + free shipping. Assign to retention specialist within 24h.",
    high: "Send targeted re-engagement email with product recommendations based on purchase history. Follow up with loyalty points offer.",
    medium: "Enroll in automated win-back email sequence. Offer early access to new products in preferred categories.",
    low: "Include in standard loyalty program communications. Monitor for engagement drop signals.",
  };
  return { ...base, purchaseHistory, shapFeatures, retentionRecommendation: retentionMap[base.churnRisk] ?? retentionMap.low };
}

export function mockChurnScores(limit = 50) {
  return mockCustomers(limit).map((customer, i) => ({
    customerId: customer.id,
    customerName: customer.name,
    segmentId: customer.segmentId,
    segmentName: customer.segmentName,
    churnProbability: customer.churnProbability,
    riskLevel: customer.churnRisk,
    riskDecile: Math.min(10, Math.max(1, Math.ceil(customer.churnProbability * 10))),
    predictedAt: new Date(Date.now() - i * 60 * 60 * 1000).toISOString(),
  }));
}

export function mockChurnHeatmap() {
  const segments = ["High-Value", "Growth", "At-Risk", "Dormant", "New"];
  const heatmap: Array<Record<string, unknown>> = [];
  for (let seg = 0; seg < segments.length; seg++) {
    for (let decile = 1; decile <= 10; decile++) {
      const baseProbability = (decile / 10) * (0.05 + seg * 0.08);
      heatmap.push({
        segmentId: seg + 1,
        segmentName: segments[seg],
        decile,
        count: Math.floor(Math.random() * 100) + 50,
        avgProbability: Number(Math.min(0.99, baseProbability + Math.random() * 0.05).toFixed(3)),
      });
    }
  }
  return heatmap;
}

export function mockRetentionActions() {
  return [
    { id: 1, riskLevel: "critical", title: "VIP Retention Program", description: "Personalized outreach with dedicated account manager and exclusive offers", estimatedLift: 28.5, channel: "phone", priority: 1 },
    { id: 2, riskLevel: "high", title: "Winback Campaign", description: "Email sequence with 40% discount code valid for 7 days", estimatedLift: 15.2, channel: "email", priority: 2 },
    { id: 3, riskLevel: "medium", title: "Loyalty Points Boost", description: "Double points on next purchase + exclusive member benefits", estimatedLift: 8.7, channel: "email", priority: 3 },
    { id: 4, riskLevel: "low", title: "Newsletter Reengagement", description: "Weekly product recommendations personalized by purchase history", estimatedLift: 3.2, channel: "email", priority: 4 },
  ];
}

export function mockInventoryItems(limit = 50) {
  const categories = ["Electronics", "Apparel", "FMCG", "Home", "Sports"];
  const riskLevels = ["healthy", "low_stock", "overstock", "critical", "dead_stock"];
  return Array.from({ length: limit }, (_, i) => ({
    id: i + 1,
    skuId: 1000 + i,
    skuName: `Product ${i + 1}`,
    category: categories[i % categories.length],
    currentStock: Math.floor(Math.random() * 5000),
    safetyStock: Math.floor(Math.random() * 500) + 100,
    reorderPoint: Math.floor(Math.random() * 1000) + 300,
    eoqQuantity: Math.floor(Math.random() * 2000) + 500,
    abcClass: ["A", "B", "C"][Math.floor(Math.random() * 3)],
    xyzClass: ["X", "Y", "Z"][Math.floor(Math.random() * 3)],
    riskLevel: riskLevels[Math.floor(Math.random() * riskLevels.length)],
    holdingCost: Number((Math.random() * 50 + 5).toFixed(2)),
    leadTimeDays: Math.floor(Math.random() * 30) + 5,
    supplierName: `Supplier ${Math.floor(Math.random() * 5) + 1}`,
    daysOfStock: Math.floor(Math.random() * 90),
    updatedAt: new Date().toISOString(),
  }));
}

export function mockInventoryScorecard() {
  return {
    totalSkus: 847,
    criticalCount: 12,
    overstockCount: 34,
    deadStockCount: 8,
    lowStockCount: 45,
    healthyCount: 748,
    totalValue: 4820450,
    overstockValue: 432100,
    stockoutRate: 0.042,
    fillRate: 0.968,
  };
}

export function mockReorderAlerts() {
  return [
    { id: 1, skuId: 1047, skuName: "Premium Headphones", category: "Electronics", currentStock: 12, reorderPoint: 150, eoqQuantity: 500, urgency: "critical", supplierName: "TechCorp Asia", leadTimeDays: 14, estimatedStockoutDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split("T")[0] },
    { id: 2, skuId: 2134, skuName: "Winter Coat Pro", category: "Apparel", currentStock: 45, reorderPoint: 200, eoqQuantity: 800, urgency: "high", supplierName: "Fashion Imports Inc", leadTimeDays: 21, estimatedStockoutDate: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000).toISOString().split("T")[0] },
    { id: 3, skuId: 3092, skuName: "Coffee Beans Premium", category: "FMCG", currentStock: 120, reorderPoint: 300, eoqQuantity: 2000, urgency: "high", supplierName: "Global Beverages Ltd", leadTimeDays: 7, estimatedStockoutDate: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000).toISOString().split("T")[0] },
  ];
}
