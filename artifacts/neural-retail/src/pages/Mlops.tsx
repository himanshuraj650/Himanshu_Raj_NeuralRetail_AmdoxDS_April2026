import { useGetMlopsSummary, useListModels, useListDriftReports, useListPipelineRuns } from "@workspace/api-client-react";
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
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">MLOps Monitor</h1>
          <p className="text-muted-foreground mt-1">Platform health, model registry, and pipeline observability</p>
        </div>
      </div>

      {isLoadingSummary || !summary ? (
        <div className="grid grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-28 rounded-lg bg-card" />)}
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-4">
          <Card className="bg-card border-card-border">
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Models in Prod</p>
                  <p className="text-3xl font-bold mt-2">{summary.championsCount} <span className="text-sm text-muted-foreground font-normal">/ {summary.totalModels}</span></p>
                </div>
                <div className="p-3 rounded-md bg-primary/10 text-primary">
                  <Database className="w-5 h-5" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card border-card-border">
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Avg Drift (PSI)</p>
                  <p className={`text-3xl font-bold mt-2 ${summary.avgDriftPsi > 0.1 ? 'text-accent' : 'text-emerald-500'}`}>
                    {summary.avgDriftPsi.toFixed(3)}
                  </p>
                </div>
                <div className="p-3 rounded-md bg-secondary/10 text-secondary">
                  <Activity className="w-5 h-5" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card border-card-border">
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Retrain Required</p>
                  <p className="text-3xl font-bold mt-2 text-destructive">{summary.retrainRequired}</p>
                </div>
                <div className="p-3 rounded-md bg-destructive/10 text-destructive">
                  <RotateCcw className="w-5 h-5" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card border-card-border">
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Pipeline Success</p>
                  <p className="text-3xl font-bold mt-2">{(summary.successRate * 100).toFixed(1)}%</p>
                </div>
                <div className="p-3 rounded-md bg-emerald-500/10 text-emerald-500">
                  <GitMerge className="w-5 h-5" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="grid grid-cols-2 gap-6">
        <Card className="bg-card border-card-border">
          <CardHeader>
            <CardTitle>Model Registry</CardTitle>
            <CardDescription>Champion / Challenger Status</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoadingModels || !models ? (
              <Skeleton className="h-64 w-full bg-card" />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-muted-foreground uppercase bg-background/50 border-b border-border">
                    <tr>
                      <th className="px-4 py-3 font-medium">Model</th>
                      <th className="px-4 py-3 font-medium text-center">Version</th>
                      <th className="px-4 py-3 font-medium text-center">Status</th>
                      <th className="px-4 py-3 font-medium text-right">Metric</th>
                    </tr>
                  </thead>
                  <tbody>
                    {models.map(model => (
                      <tr key={model.id} className="border-b border-border hover:bg-muted/30">
                        <td className="px-4 py-3">
                          <div className="font-medium">{model.name}</div>
                          <div className="text-xs text-muted-foreground">{model.type.replace('_', ' ')}</div>
                        </td>
                        <td className="px-4 py-3 text-center font-mono text-xs">{model.version}</td>
                        <td className="px-4 py-3 text-center">
                          <Badge variant="outline" className={
                            model.status === 'champion' ? 'bg-primary/10 text-primary border-primary/20' :
                            model.status === 'challenger' ? 'bg-secondary/10 text-secondary border-secondary/20' :
                            'bg-muted text-muted-foreground border-border'
                          }>
                            {model.status.toUpperCase()}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="font-mono">{model.metricValue.toFixed(3)}</div>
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
                  <div key={run.id} className="flex items-center justify-between p-3 rounded-lg bg-background border border-border">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${
                        run.status === 'success' ? 'bg-emerald-500' :
                        run.status === 'failed' ? 'bg-destructive' :
                        run.status === 'running' ? 'bg-accent animate-pulse' : 'bg-muted-foreground'
                      }`} />
                      <div>
                        <div className="font-medium text-sm">{run.dagName}</div>
                        <div className="text-xs text-muted-foreground">{new Date(run.runDate).toLocaleString()}</div>
                      </div>
                    </div>
                    <div className="text-right">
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