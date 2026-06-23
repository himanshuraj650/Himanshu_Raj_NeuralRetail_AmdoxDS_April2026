import { useGetInventoryScorecard, useListInventory, useListReorderAlerts, useCalculateEoq } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { PackageX, TrendingDown, Layers, AlertTriangle, Calculator } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export function Inventory() {
  const { data: scorecard, isLoading: isLoadingScorecard } = useGetInventoryScorecard();
  const { data: alerts, isLoading: isLoadingAlerts } = useListReorderAlerts();
  const { data: inventory, isLoading: isLoadingInventory } = useListInventory({ limit: 15 });
  const eoqMutation = useCalculateEoq();

  const [eoqInputs, setEoqInputs] = useState({ demand: "1200", ordering: "50", holding: "2" });
  const [eoqResult, setEoqResult] = useState<any>(null);

  const handleEoqCalc = () => {
    eoqMutation.mutate({
      data: {
        annualDemand: Number(eoqInputs.demand),
        orderingCost: Number(eoqInputs.ordering),
        holdingCostPerUnit: Number(eoqInputs.holding)
      }
    }, {
      onSuccess: (res) => setEoqResult(res)
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">Inventory Health</h1>
        <p className="text-muted-foreground mt-1 text-sm sm:text-base">Capital efficiency and stockout prevention</p>
      </div>

      {isLoadingScorecard || !scorecard ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-32 rounded-lg bg-card" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <Card className="bg-card border-card-border">
            <CardContent className="p-4 sm:p-6">
              <div className="flex justify-between items-start">
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">Total Value</p>
                  <p className="text-2xl sm:text-3xl font-bold mt-2">${((scorecard?.totalValue || 0) / 1000000).toFixed(2)}M</p>
                </div>
                <div className="p-2 sm:p-3 rounded-md bg-secondary/10 text-secondary shrink-0">
                  <Layers className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card border-card-border">
            <CardContent className="p-4 sm:p-6">
              <div className="w-full">
                <p className="text-xs sm:text-sm font-medium text-muted-foreground flex justify-between">
                  <span>Fill Rate</span>
                  <span className="text-emerald-500">{((scorecard?.fillRate || 0) * 100).toFixed(1)}%</span>
                </p>
                <Progress value={(scorecard?.fillRate || 0) * 100} className="h-2 mt-3 bg-muted" indicatorClassName="bg-emerald-500" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card border-card-border">
            <CardContent className="p-4 sm:p-6">
              <div className="flex justify-between items-start">
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">Critical Stock</p>
                  <p className="text-2xl sm:text-3xl font-bold mt-2 text-destructive">{scorecard?.criticalCount || 0}</p>
                </div>
                <div className="p-2 sm:p-3 rounded-md bg-destructive/10 text-destructive shrink-0">
                  <PackageX className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card border-card-border">
            <CardContent className="p-4 sm:p-6">
              <div className="flex justify-between items-start">
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">Overstock Risk</p>
                  <p className="text-2xl sm:text-3xl font-bold mt-2 text-accent">{scorecard?.overstockCount || 0}</p>
                </div>
                <div className="p-2 sm:p-3 rounded-md bg-accent/10 text-accent shrink-0">
                  <TrendingDown className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6">
        <Card className="xl:col-span-2 bg-card border-card-border">
          <CardHeader>
            <CardTitle>Inventory Items</CardTitle>
            <CardDescription>ABC-XYZ classification</CardDescription>
          </CardHeader>
          <CardContent className="px-0 sm:px-6">
            {isLoadingInventory || !inventory ? (
              <div className="px-6 sm:px-0"><Skeleton className="h-[300px] w-full bg-card" /></div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left min-w-[420px]">
                  <thead className="text-xs text-muted-foreground uppercase bg-background/50 border-b border-border">
                    <tr>
                      <th className="px-4 py-3 font-medium">Item</th>
                      <th className="px-4 py-3 font-medium text-center">Class</th>
                      <th className="px-4 py-3 font-medium text-right">Stock</th>
                      <th className="px-4 py-3 font-medium text-right hidden sm:table-cell">EOQ</th>
                      <th className="px-4 py-3 font-medium text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(Array.isArray(inventory) ? inventory : []).map(item => (
                      <tr key={item.id} className="border-b border-border hover:bg-muted/30">
                        <td className="px-4 py-3">
                          <div className="font-medium truncate max-w-[130px] sm:max-w-[200px]">{item.skuName}</div>
                          <div className="text-xs text-muted-foreground">Lead: {item.leadTimeDays}d</div>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <Badge variant="outline" className="font-mono bg-background border-border text-xs">
                            {item.abcClass}{item.xyzClass}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-xs sm:text-sm">
                          {item.currentStock.toLocaleString()}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-primary text-xs sm:text-sm hidden sm:table-cell">
                          {item.eoqQuantity.toLocaleString()}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <Badge variant="outline" className={`text-xs ${
                            item.riskLevel === 'critical' ? 'bg-destructive/10 text-destructive border-destructive/20' :
                            item.riskLevel === 'overstock' ? 'bg-accent/10 text-accent border-accent/20' :
                            item.riskLevel === 'low_stock' ? 'bg-primary/10 text-primary border-primary/20' :
                            'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                          }`}>
                            {item.riskLevel.replace('_', ' ').toUpperCase()}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-4 sm:space-y-6">
          <Card className="bg-card border-card-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-destructive" /> Reorder Alerts
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoadingAlerts || !alerts ? (
                <div className="space-y-4"><Skeleton className="h-64 w-full bg-card" /></div>
              ) : (
                <div className="space-y-3">
                  {(Array.isArray(alerts) ? alerts : []).map(alert => (
                    <div key={alert.id} className="p-3 rounded-lg bg-background border border-border border-l-4" style={{
                      borderLeftColor: alert.urgency === 'critical' ? 'hsl(var(--destructive))' :
                                      alert.urgency === 'high' ? 'hsl(var(--primary))' : 'hsl(var(--accent))'
                    }}>
                      <div className="flex justify-between items-start mb-1 gap-2">
                        <span className="font-semibold text-sm line-clamp-1 flex-1 min-w-0">{alert.skuName}</span>
                        <span className="text-xs text-muted-foreground shrink-0">{new Date(alert.estimatedStockoutDate).toLocaleDateString(undefined, {month: 'short', day: 'numeric'})}</span>
                      </div>
                      <div className="flex justify-between text-xs mt-2">
                        <span className="text-muted-foreground">Stock: <span className="text-foreground font-mono">{alert.currentStock}</span></span>
                        <span className="text-muted-foreground">Order: <span className="text-primary font-mono font-medium">{alert.eoqQuantity}</span></span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="bg-card border-card-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="w-5 h-5 text-secondary" /> EOQ Calculator
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Annual Demand</Label>
                    <Input className="h-8 text-sm bg-background" value={eoqInputs.demand} onChange={e => setEoqInputs({...eoqInputs, demand: e.target.value})} />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Ordering Cost</Label>
                    <Input className="h-8 text-sm bg-background" value={eoqInputs.ordering} onChange={e => setEoqInputs({...eoqInputs, ordering: e.target.value})} />
                  </div>
                  <div className="space-y-1 col-span-2 sm:col-span-1">
                    <Label className="text-xs text-muted-foreground">Holding Cost</Label>
                    <Input className="h-8 text-sm bg-background" value={eoqInputs.holding} onChange={e => setEoqInputs({...eoqInputs, holding: e.target.value})} />
                  </div>
                </div>
                <Button className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/90 h-8 text-sm" onClick={handleEoqCalc} disabled={eoqMutation.isPending}>
                  {eoqMutation.isPending ? "Calculating..." : "Calculate Optimal Quantity"}
                </Button>
                {eoqResult && (
                  <div className="mt-2 p-3 rounded bg-primary/10 border border-primary/20">
                    <div className="text-xs text-muted-foreground text-center">Recommended Order Quantity</div>
                    <div className="text-2xl font-bold text-primary text-center mt-1">{eoqResult.eoqQuantity} units</div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
