import { useGetCustomerSummary, useListCustomers, useGetCustomer } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Users, AlertOctagon, HeartHandshake, TrendingUp } from "lucide-react";
import { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";

export function Customers() {
  const { data: summary, isLoading: isLoadingSummary } = useGetCustomerSummary();
  const { data: customers, isLoading: isLoadingCustomers } = useListCustomers();
  const [selectedCustomerId, setSelectedCustomerId] = useState<number | null>(null);

  const getRiskColor = (risk: string) => {
    switch(risk) {
      case 'critical': return "bg-destructive/10 text-destructive border-destructive/20";
      case 'high': return "bg-primary/10 text-primary border-primary/20";
      case 'medium': return "bg-accent/10 text-accent border-accent/20";
      default: return "bg-emerald-500/10 text-emerald-500 border-emerald-500/20";
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">Customer Hub</h1>
        <p className="text-muted-foreground mt-1 text-sm sm:text-base">Segmentation and lifetime value tracking</p>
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
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">Total Customers</p>
                  <p className="text-2xl sm:text-3xl font-bold mt-2">{(summary?.totalCustomers || 0).toLocaleString()}</p>
                </div>
                <div className="p-2 sm:p-3 rounded-md bg-secondary/10 text-secondary shrink-0">
                  <Users className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card border-card-border">
            <CardContent className="p-4 sm:p-6">
              <div className="flex justify-between items-start">
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">Average CLV</p>
                  <p className="text-2xl sm:text-3xl font-bold mt-2">${(summary?.avgClv || 0).toLocaleString(undefined, {maximumFractionDigits: 0})}</p>
                </div>
                <div className="p-2 sm:p-3 rounded-md bg-emerald-500/10 text-emerald-500 shrink-0">
                  <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card border-card-border">
            <CardContent className="p-4 sm:p-6">
              <div className="flex justify-between items-start">
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">Retention Rate</p>
                  <p className="text-2xl sm:text-3xl font-bold mt-2">{((summary?.retentionRate || 0) * 100).toFixed(1)}%</p>
                </div>
                <div className="p-2 sm:p-3 rounded-md bg-blue-500/10 text-blue-500 shrink-0">
                  <HeartHandshake className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card border-card-border">
            <CardContent className="p-4 sm:p-6">
              <div className="flex justify-between items-start">
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">Critical Risk</p>
                  <p className="text-2xl sm:text-3xl font-bold mt-2 text-destructive">{(summary?.criticalRiskCount || 0).toLocaleString()}</p>
                </div>
                <div className="p-2 sm:p-3 rounded-md bg-destructive/10 text-destructive shrink-0">
                  <AlertOctagon className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <Card className="bg-card border-card-border">
        <CardHeader>
          <CardTitle>Customer Directory</CardTitle>
          <CardDescription>Filter by segment and churn risk</CardDescription>
        </CardHeader>
        <CardContent className="px-0 sm:px-6">
          {isLoadingCustomers || !customers ? (
            <div className="space-y-4 px-6 sm:px-0">
              {[1,2,3,4,5].map(i => <Skeleton key={i} className="h-16 w-full bg-card" />)}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left min-w-[480px]">
                <thead className="text-xs text-muted-foreground uppercase bg-background/50 border-b border-border">
                  <tr>
                    <th className="px-4 py-3 font-medium">Customer</th>
                    <th className="px-4 py-3 font-medium hidden sm:table-cell">Segment</th>
                    <th className="px-4 py-3 font-medium text-center hidden md:table-cell">RFM Score</th>
                    <th className="px-4 py-3 font-medium text-right">CLV</th>
                    <th className="px-4 py-3 font-medium text-center">Risk</th>
                  </tr>
                </thead>
                <tbody>
                  {(Array.isArray(customers) ? customers : []).map(cust => (
                    <tr key={cust.id} className="border-b border-border hover:bg-muted/30 transition-colors cursor-pointer" onClick={() => setSelectedCustomerId(cust.id)}>
                      <td className="px-4 py-3">
                        <div className="font-medium text-foreground truncate max-w-[140px] sm:max-w-none">{cust.name}</div>
                        <div className="text-xs text-muted-foreground hidden sm:block">{cust.email}</div>
                      </td>
                      <td className="px-4 py-3 hidden sm:table-cell">
                        <Badge variant="secondary" className="bg-secondary/10 text-secondary border-secondary/20 text-xs">{cust.segmentName}</Badge>
                      </td>
                      <td className="px-4 py-3 text-center font-mono hidden md:table-cell">
                        {cust.rfmScore.toFixed(1)}
                      </td>
                      <td className="px-4 py-3 text-right font-medium text-xs sm:text-sm">
                        ${cust.clv.toLocaleString(undefined, {maximumFractionDigits: 0})}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <Badge variant="outline" className={`text-xs ${getRiskColor(cust.churnRisk)}`}>
                          {cust.churnRisk.toUpperCase()}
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

      <CustomerDrawer id={selectedCustomerId} onClose={() => setSelectedCustomerId(null)} />
    </div>
  );
}

function CustomerDrawer({ id, onClose }: { id: number | null, onClose: () => void }) {
  const { data: customer, isLoading } = useGetCustomer(id ?? 0);

  return (
    <Sheet open={!!id} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full sm:w-[520px] sm:max-w-none overflow-y-auto bg-card border-l border-border">
        {isLoading || !customer ? (
          <div className="space-y-6 pt-6">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        ) : (
          <>
            <SheetHeader className="pb-6 border-b border-border">
              <SheetTitle className="text-xl sm:text-2xl font-bold">{customer.name}</SheetTitle>
              <SheetDescription className="text-muted-foreground break-all">{customer.email}</SheetDescription>
              <div className="flex flex-wrap gap-2 mt-4">
                <Badge variant="secondary" className="bg-secondary/10 text-secondary">{customer.segmentName}</Badge>
                <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/20">{customer.churnRisk.toUpperCase()} RISK</Badge>
                <Badge variant="outline" className="border-border">CLV: ${customer.clv.toLocaleString()}</Badge>
              </div>
            </SheetHeader>

            <div className="py-6 space-y-8">
              <div>
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Churn Risk Drivers (SHAP)</h3>
                <div className="h-[220px] sm:h-[250px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={customer.shapFeatures} layout="vertical" margin={{ left: 60, right: 16, top: 4, bottom: 4 }}>
                      <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="hsl(var(--border))" />
                      <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
                      <YAxis type="category" dataKey="feature" stroke="hsl(var(--muted-foreground))" fontSize={10} tickLine={false} axisLine={false} width={58} />
                      <Tooltip cursor={{ fill: 'hsl(var(--muted))' }} contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }} />
                      <Bar dataKey="shapValue" radius={[0, 4, 4, 0]}>
                        {(Array.isArray(customer.shapFeatures) ? customer.shapFeatures : []).map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.direction === 'positive' ? 'hsl(var(--primary))' : 'hsl(var(--muted-foreground))'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Retention Recommendation</h3>
                <div className="p-4 rounded-lg bg-primary/10 border border-primary/20">
                  <p className="text-sm text-foreground leading-relaxed">{customer.retentionRecommendation}</p>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Purchase History</h3>
                <div className="space-y-3">
                  {(Array.isArray(customer.purchaseHistory) ? customer.purchaseHistory : []).map((ph, idx) => (
                    <div key={idx} className="flex justify-between items-center p-3 rounded bg-background border border-border">
                      <div>
                        <div className="font-medium text-sm">{ph.category}</div>
                        <div className="text-xs text-muted-foreground">{new Date(ph.date).toLocaleDateString()}</div>
                      </div>
                      <div className="font-mono text-sm shrink-0">${ph.amount.toFixed(2)}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

