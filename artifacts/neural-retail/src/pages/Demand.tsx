import { useListForecasts, useGetForecastSummary, useGetForecastAccuracy } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Brain, LineChart, Target, AlertCircle } from "lucide-react";
import { ComposedChart, Line, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Legend } from "recharts";

export function Demand() {
  const { data: summary, isLoading: isLoadingSummary } = useGetForecastSummary();
  const { data: accuracy, isLoading: isLoadingAccuracy } = useGetForecastAccuracy();
  const { data: forecasts, isLoading: isLoadingForecasts } = useListForecasts();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">Demand Intelligence</h1>
        <p className="text-muted-foreground mt-1 text-sm sm:text-base">Predictive analytics and scenario simulation</p>
      </div>

      {isLoadingSummary || !summary ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-28 rounded-lg bg-card" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <Card className="bg-card border-card-border">
            <CardContent className="p-4 sm:p-6">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">Average MAPE</p>
                  <p className="text-2xl sm:text-3xl font-bold mt-2">{(summary?.avgMape || 0).toFixed(1)}%</p>
                </div>
                <div className="p-2 sm:p-3 rounded-md bg-primary/10 text-primary shrink-0">
                  <Target className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card border-card-border">
            <CardContent className="p-4 sm:p-6">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">Active Models</p>
                  <p className="text-2xl sm:text-3xl font-bold mt-2">{(summary?.totalSkus || 0).toLocaleString()}</p>
                </div>
                <div className="p-2 sm:p-3 rounded-md bg-secondary/10 text-secondary shrink-0">
                  <Brain className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card border-card-border">
            <CardContent className="p-4 sm:p-6">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">High Accuracy (&lt;10%)</p>
                  <p className="text-2xl sm:text-3xl font-bold mt-2 text-emerald-500">{summary?.skusBelow10pct || 0}</p>
                </div>
                <div className="p-2 sm:p-3 rounded-md bg-emerald-500/10 text-emerald-500 shrink-0">
                  <LineChart className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card border-card-border">
            <CardContent className="p-4 sm:p-6">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">Needs Tuning (&gt;20%)</p>
                  <p className="text-2xl sm:text-3xl font-bold mt-2 text-destructive">{summary?.skusAbove20pct || 0}</p>
                </div>
                <div className="p-2 sm:p-3 rounded-md bg-destructive/10 text-destructive shrink-0">
                  <AlertCircle className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6">
        <Card className="xl:col-span-2 bg-card border-card-border">
          <CardHeader>
            <CardTitle>Forecast vs Actual Demand</CardTitle>
            <CardDescription>Aggregate view with 90% confidence intervals</CardDescription>
          </CardHeader>
          <CardContent className="h-[280px] sm:h-[400px]">
            {isLoadingForecasts || !forecasts ? (
              <Skeleton className="w-full h-full bg-card" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={(Array.isArray(forecasts) ? forecasts : []).slice(0, 30)} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="forecastDate" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} width={40} />
                  <RechartsTooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }} />
                  <Legend />
                  <Area type="monotone" dataKey="upper90" stroke="none" fill="hsl(var(--muted))" fillOpacity={0.3} />
                  <Area type="monotone" dataKey="lower90" stroke="none" fill="hsl(var(--background))" fillOpacity={1} />
                  <Line type="monotone" dataKey="actualDemand" stroke="hsl(var(--foreground))" strokeWidth={2} dot={false} name="Actual" />
                  <Line type="monotone" dataKey="predictedDemand" stroke="hsl(var(--primary))" strokeWidth={2} strokeDasharray="5 5" dot={false} name="Predicted" />
                </ComposedChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="bg-card border-card-border">
          <CardHeader>
            <CardTitle>Accuracy Leaderboard</CardTitle>
            <CardDescription>Ranked by MAPE</CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            {isLoadingAccuracy || !accuracy ? (
              <div className="p-4 space-y-4"><Skeleton className="h-64 bg-card" /></div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left min-w-[240px]">
                  <thead className="text-xs text-muted-foreground uppercase bg-background/50 border-b border-border">
                    <tr>
                      <th className="px-4 py-3 font-medium">SKU</th>
                      <th className="px-4 py-3 font-medium text-right">MAPE</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(Array.isArray(accuracy) ? accuracy : []).slice(0, 8).map(acc => (
                      <tr key={acc.skuId} className="border-b border-border hover:bg-muted/30">
                        <td className="px-4 py-3">
                          <div className="font-medium truncate max-w-[160px]">{acc.skuName}</div>
                          <div className="text-xs text-muted-foreground">{acc.category}</div>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Badge variant="outline" className={acc.mape < 10 ? "text-emerald-500 border-emerald-500/20" : acc.mape > 20 ? "text-destructive border-destructive/20" : "text-accent border-accent/20"}>
                            {acc.mape.toFixed(1)}%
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
      </div>
    </div>
  );
}
