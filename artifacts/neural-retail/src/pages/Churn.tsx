import { useGetChurnModelMetrics, useGetChurnHeatmap, useListRetentionActions, useListChurnScores } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DownloadCloud, ShieldAlert, Cpu } from "lucide-react";
import { ResponsiveContainer, ScatterChart, Scatter, XAxis, YAxis, ZAxis, Tooltip, Cell, CartesianGrid } from "recharts";

export function Churn() {
  const { data: metrics, isLoading: isLoadingMetrics } = useGetChurnModelMetrics();
  const { data: heatmap, isLoading: isLoadingHeatmap } = useGetChurnHeatmap();
  const { data: actions, isLoading: isLoadingActions } = useListRetentionActions();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-3 justify-between items-start sm:items-center">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">Churn Intelligence</h1>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base">Predictive attrition models and retention strategies</p>
        </div>
        <Button className="bg-primary text-primary-foreground hover:bg-primary/90 shrink-0">
          <DownloadCloud className="w-4 h-4 mr-2" />
          <span className="hidden sm:inline">Export to CRM</span>
          <span className="sm:hidden">Export</span>
        </Button>
      </div>

      {isLoadingMetrics || !metrics ? (
        <Skeleton className="h-16 w-full rounded-lg bg-card" />
      ) : (
        <div className="p-4 rounded-lg bg-card border border-card-border text-sm">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <div className="flex items-center gap-2 shrink-0">
              <Cpu className="w-5 h-5 text-secondary" />
              <span className="font-semibold text-foreground">XGBoost Classifier</span>
              <Badge variant="outline" className="ml-1 bg-emerald-500/10 text-emerald-500 border-emerald-500/20">{metrics?.status || 'unknown'}</Badge>
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-1 text-muted-foreground">
              <span><span className="font-medium text-foreground">AUC-ROC:</span> {(metrics?.aucRoc || 0).toFixed(3)}</span>
              <span><span className="font-medium text-foreground">Precision@20%:</span> {(metrics?.precisionAt20 || 0).toFixed(3)}</span>
              <span className="hidden sm:inline"><span className="font-medium text-foreground">F1 Score:</span> {(metrics?.f1Score || 0).toFixed(3)}</span>
              <span><span className="font-medium text-foreground">Drift PSI:</span> <span className={(metrics?.driftPsi || 0) > 0.1 ? 'text-accent' : 'text-emerald-500'}>{(metrics?.driftPsi || 0).toFixed(3)}</span></span>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6">
        <Card className="xl:col-span-2 bg-card border-card-border">
          <CardHeader>
            <CardTitle>Churn Risk Matrix</CardTitle>
            <CardDescription>Segment by Risk Decile (Darker orange = higher average probability)</CardDescription>
          </CardHeader>
          <CardContent className="h-[320px] sm:h-[400px]">
            {isLoadingHeatmap || !heatmap ? (
              <Skeleton className="w-full h-full bg-card" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis type="number" dataKey="decile" name="Risk Decile" stroke="hsl(var(--muted-foreground))" tickCount={10} domain={[1, 10]} fontSize={11} />
                  <YAxis type="category" dataKey="segmentName" name="Segment" stroke="hsl(var(--muted-foreground))" width={90} fontSize={11} />
                  <ZAxis type="number" dataKey="avgProbability" range={[40, 350]} name="Avg Probability" />
                  <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }} />
                  <Scatter name="Risk" data={Array.isArray(heatmap) ? heatmap : []}>
                    {(Array.isArray(heatmap) ? heatmap : []).map((entry, index) => {
                      const opacity = Math.min(1, Math.max(0.2, entry.avgProbability));
                      return <Cell key={`cell-${index}`} fill={`rgba(232, 78, 27, ${opacity})`} />;
                    })}
                  </Scatter>
                </ScatterChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="bg-card border-card-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-accent" /> Recommended Actions
            </CardTitle>
          </CardHeader>
          <CardContent className="overflow-y-auto max-h-[420px] sm:max-h-none">
            {isLoadingActions || !actions ? (
              <div className="space-y-4"><Skeleton className="h-32 bg-card" /></div>
            ) : (
              <div className="space-y-3">
                {(Array.isArray(actions) ? actions : []).map(action => (
                  <div key={action.id} className="p-3 rounded-lg bg-background border border-border">
                    <div className="flex justify-between items-start mb-2 gap-2">
                      <Badge variant="outline" className={`shrink-0 text-xs ${
                        action.riskLevel === 'critical' ? 'bg-destructive/10 text-destructive border-destructive/20' :
                        action.riskLevel === 'high' ? 'bg-primary/10 text-primary border-primary/20' : 'bg-accent/10 text-accent border-accent/20'
                      }`}>
                        {action.riskLevel.toUpperCase()}
                      </Badge>
                      <span className="text-xs font-semibold text-emerald-500 shrink-0">+{action.estimatedLift.toFixed(1)}% Lift</span>
                    </div>
                    <h4 className="text-sm font-semibold mb-1">{action.title}</h4>
                    <p className="text-xs text-muted-foreground">{action.description}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
