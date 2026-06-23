import { useGetMlopsSummary, useListModels, useListPipelineRuns } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Activity, Database, GitMerge, RotateCcw } from "lucide-react";

export function Mlops() {
  const { data: summary, isLoading: isLoadingSummary } = useGetMlopsSummary();
  const { data: models, isLoading: isLoadingModels } = useListModels();
  const { data: pipelines, isLoading: isLoadingPipelines } = useListPipelineRuns();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">MLOps Monitor</h1>
        <p className="text-muted-foreground mt-1 text-sm sm:text-base">Platform health, model registry, and pipeline observability</p>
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
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">Models in Prod</p>
                  <p className="text-2xl sm:text-3xl font-bold mt-2">{summary.championsCount} <span className="text-xs sm:text-sm text-muted-foreground font-normal">/ {summary.totalModels}</span></p>
                </div>
                <div className="p-2 sm:p-3 rounded-md bg-primary/10 text-primary shrink-0">
                  <Database className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card border-card-border">
            <CardContent className="p-4 sm:p-6">
              <div className="flex justify-between items-start">
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">Avg Drift (PSI)</p>
                  <p className={`text-2xl sm:text-3xl font-bold mt-2 ${summary.avgDriftPsi > 0.1 ? 'text-accent' : 'text-emerald-500'}`}>
                    {summary.avgDriftPsi.toFixed(3)}
                  </p>
                </div>
                <div className="p-2 sm:p-3 rounded-md bg-secondary/10 text-secondary shrink-0">
                  <Activity className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card border-card-border">
            <CardContent className="p-4 sm:p-6">
              <div className="flex justify-between items-start">
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">Retrain Required</p>
                  <p className="text-2xl sm:text-3xl font-bold mt-2 text-destructive">{summary.retrainRequired}</p>
                </div>
                <div className="p-2 sm:p-3 rounded-md bg-destructive/10 text-destructive shrink-0">
                  <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card border-card-border">
            <CardContent className="p-4 sm:p-6">
              <div className="flex justify-between items-start">
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">Pipeline Success</p>
                  <p className="text-2xl sm:text-3xl font-bold mt-2">{(summary.successRate * 100).toFixed(1)}%</p>
                </div>
                <div className="p-2 sm:p-3 rounded-md bg-emerald-500/10 text-emerald-500 shrink-0">
                  <GitMerge className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <Card className="bg-card border-card-border">
          <CardHeader>
            <CardTitle>Model Registry</CardTitle>
            <CardDescription>Champion / Challenger Status</CardDescription>
          </CardHeader>
          <CardContent className="px-0 sm:px-6">
            {isLoadingModels || !models ? (
              <Skeleton className="h-64 w-full bg-card" />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left min-w-[380px]">
                  <thead className="text-xs text-muted-foreground uppercase bg-background/50 border-b border-border">
                    <tr>
                      <th className="px-4 py-3 font-medium">Model</th>
                      <th className="px-4 py-3 font-medium text-center hidden sm:table-cell">Version</th>
                      <th className="px-4 py-3 font-medium text-center">Status</th>
                      <th className="px-4 py-3 font-medium text-right">Metric</th>
                    </tr>
                  </thead>
                  <tbody>
                    {models.map(model => (
                      <tr key={model.id} className="border-b border-border hover:bg-muted/30">
                        <td className="px-4 py-3">
                          <div className="font-medium text-sm leading-tight max-w-[160px]">{model.name}</div>
                          <div className="text-xs text-muted-foreground mt-0.5 capitalize">{model.type.replace('_', ' ')}</div>
                        </td>
                        <td className="px-4 py-3 text-center font-mono text-xs hidden sm:table-cell">{model.version}</td>
                        <td className="px-4 py-3 text-center">
                          <Badge variant="outline" className={`text-xs ${
                            model.status === 'champion' ? 'bg-primary/10 text-primary border-primary/20' :
                            model.status === 'challenger' ? 'bg-secondary/10 text-secondary border-secondary/20' :
                            'bg-muted text-muted-foreground border-border'
                          }`}>
                            {model.status.toUpperCase()}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="font-mono text-xs sm:text-sm">{model.metricValue.toFixed(3)}</div>
                          <div className="text-xs text-muted-foreground">{model.primaryMetric}</div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="bg-card border-card-border">
          <CardHeader>
            <CardTitle>Recent Pipeline Runs</CardTitle>
            <CardDescription>DAG Executions and Status</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoadingPipelines || !pipelines ? (
              <Skeleton className="h-64 w-full bg-card" />
            ) : (
              <div className="space-y-3">
                {pipelines.slice(0, 6).map(run => (
                  <div key={run.id} className="flex items-center justify-between gap-3 p-3 rounded-lg bg-background border border-border">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-2 h-2 rounded-full shrink-0 ${
                        run.status === 'success' ? 'bg-emerald-500' :
                        run.status === 'failed' ? 'bg-destructive' :
                        run.status === 'running' ? 'bg-accent animate-pulse' : 'bg-muted-foreground'
                      }`} />
                      <div className="min-w-0">
                        <div className="font-medium text-sm truncate">{run.dagName}</div>
                        <div className="text-xs text-muted-foreground">{new Date(run.runDate).toLocaleString()}</div>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <Badge variant="outline" className="bg-background border-border text-xs">
                        {run.durationSeconds}s
                      </Badge>
                      {run.recordsProcessed && (
                        <div className="text-xs text-muted-foreground mt-1 font-mono">{run.recordsProcessed.toLocaleString()} rec</div>
                      )}
                    </div>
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
