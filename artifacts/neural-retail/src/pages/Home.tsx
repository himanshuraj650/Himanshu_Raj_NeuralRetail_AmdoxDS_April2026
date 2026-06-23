import { useGetDashboardKpis, useGetRevenueTrend, useGetDashboardAlerts, useGetTopSkus, useHealthCheck } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { AlertCircle, ArrowDownIcon, ArrowUpIcon, Activity, AlertTriangle, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";

export function Home() {
  const { data: kpis, isLoading: isLoadingKpis } = useGetDashboardKpis();
  const { data: trend, isLoading: isLoadingTrend } = useGetRevenueTrend();
  const { data: alerts, isLoading: isLoadingAlerts } = useGetDashboardAlerts();
  const { data: topSkus, isLoading: isLoadingSkus } = useGetTopSkus();
  const { data: health } = useHealthCheck();

  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  return (
    <motion.div className="space-y-6" variants={container} initial="hidden" animate="show">
      <div className="flex flex-wrap gap-3 justify-between items-start sm:items-center">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">Executive Overview</h1>
        {health && (
          <Badge variant="outline" className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 shrink-0">
            <CheckCircle2 className="w-4 h-4 mr-2" />
            System {health.status}
          </Badge>
        )}
      </div>

      {isLoadingKpis || !kpis ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-3 sm:gap-4">
          {[1,2,3,4,5].map(i => <Skeleton key={i} className="h-28 rounded-lg bg-card" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-3 sm:gap-4">
          <KpiCard title="Total Revenue" value={`$${((kpis.totalRevenue || 0) / 1000000).toFixed(2)}M`} change={kpis.revenueChange} />
          <KpiCard title="Active SKUs" value={(kpis.activeSkus || 0).toLocaleString()} change={2.4} />
          <KpiCard title="Avg MAPE" value={`${(kpis.avgMape || 0).toFixed(1)}%`} change={-1.2} inverse />
          <KpiCard title="Churn Rate" value={`${((kpis.churnRate || 0) * 100).toFixed(1)}%`} change={(kpis.churnRateChange || 0) * 100} inverse />
          <KpiCard title="Stockout Rate" value={`${((kpis.stockoutRate || 0) * 100).toFixed(1)}%`} change={(kpis.stockoutRateChange || 0) * 100} inverse />
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6">
        <Card className="xl:col-span-2 bg-card border-card-border">
          <CardHeader>
            <CardTitle>Revenue vs Forecast Trend</CardTitle>
            <CardDescription>30-day trailing performance</CardDescription>
          </CardHeader>
          <CardContent className="h-[280px] sm:h-[350px]">
            {isLoadingTrend || !trend ? (
              <Skeleton className="w-full h-full bg-card" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={Array.isArray(trend) ? trend : []} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorFcst" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--muted-foreground))" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="hsl(var(--muted-foreground))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v/1000}k`} width={52} />
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))' }} itemStyle={{ color: 'hsl(var(--foreground))' }} />
                  <Legend />
                  <Area type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" strokeWidth={2} fillOpacity={1} fill="url(#colorRev)" name="Actual Revenue" />
                  <Area type="monotone" dataKey="forecast" stroke="hsl(var(--muted-foreground))" strokeWidth={2} strokeDasharray="5 5" fillOpacity={1} fill="url(#colorFcst)" name="Forecasted" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="bg-card border-card-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-primary" /> Active Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoadingAlerts || !alerts ? (
              <div className="space-y-4">
                {[1,2,3,4].map(i => <Skeleton key={i} className="h-16 w-full bg-card" />)}
              </div>
            ) : (
              <div className="space-y-3">
                {(Array.isArray(alerts) ? alerts : []).slice(0, 5).map(alert => (
                  <div key={alert.id} className="flex items-start gap-3 p-3 rounded-lg bg-background/50 border border-border">
                    {alert.severity === 'critical' ? (
                      <AlertCircle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
                    ) : alert.severity === 'warning' ? (
                      <AlertTriangle className="w-5 h-5 text-accent shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0">
                      <h4 className="text-sm font-semibold capitalize">{alert.type.replace('_', ' ')}</h4>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{alert.message}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="bg-card border-card-border">
        <CardHeader>
          <CardTitle>Top Performing SKUs</CardTitle>
        </CardHeader>
        <CardContent className="px-0 sm:px-6">
          {isLoadingSkus || !topSkus ? (
            <Skeleton className="h-64 w-full bg-card mx-6" />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left min-w-[500px]">
                <thead className="text-xs text-muted-foreground uppercase bg-background/50 border-b border-border">
                  <tr>
                    <th className="px-4 py-3 font-medium">SKU</th>
                    <th className="px-4 py-3 font-medium hidden sm:table-cell">Category</th>
                    <th className="px-4 py-3 font-medium">Revenue</th>
                    <th className="px-4 py-3 font-medium hidden md:table-cell">Units</th>
                    <th className="px-4 py-3 font-medium">Trend</th>
                  </tr>
                </thead>
                <tbody>
                  {(Array.isArray(topSkus) ? topSkus : []).map((sku) => (
                    <tr key={sku.skuId} className="border-b border-border hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3 font-medium max-w-[160px] truncate">{sku.name}</td>
                      <td className="px-4 py-3 hidden sm:table-cell">
                        <Badge variant="secondary" className="bg-secondary/10 text-secondary">{sku.category}</Badge>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs sm:text-sm">${sku.revenue.toLocaleString()}</td>
                      <td className="px-4 py-3 hidden md:table-cell">{sku.units.toLocaleString()}</td>
                      <td className="px-4 py-3">
                        <div className={`flex items-center gap-1 text-xs sm:text-sm ${sku.trend > 0 ? 'text-emerald-500' : 'text-destructive'}`}>
                          {sku.trend > 0 ? <ArrowUpIcon className="w-3 h-3" /> : <ArrowDownIcon className="w-3 h-3" />}
                          {Math.abs(sku.trend)}%
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}

function KpiCard({ title, value, change, inverse = false }: { title: string, value: string, change: number, inverse?: boolean }) {
  const isPositive = change > 0;
  const isGood = inverse ? !isPositive : isPositive;

  return (
    <Card className="bg-card border-card-border overflow-hidden relative group">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      <CardHeader className="pb-2 relative z-10 px-4 pt-4">
        <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider leading-tight">{title}</CardTitle>
      </CardHeader>
      <CardContent className="relative z-10 px-4 pb-4">
        <div className="text-xl sm:text-2xl font-bold tracking-tight">{value}</div>
        <div className="flex items-center mt-1 text-xs">
          <span className={`flex items-center font-medium ${isGood ? 'text-emerald-500' : 'text-destructive'}`}>
            {isPositive ? <ArrowUpIcon className="w-3 h-3 mr-0.5" /> : <ArrowDownIcon className="w-3 h-3 mr-0.5" />}
            {Math.abs(change)}%
          </span>
          <span className="text-muted-foreground ml-1.5 hidden sm:inline">vs last month</span>
        </div>
      </CardContent>
    </Card>
  );
}
