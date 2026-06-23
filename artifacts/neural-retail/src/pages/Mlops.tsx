import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useGetMlopsSummary, useListModels, useListPipelineRuns } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Activity, Database, GitMerge, RotateCcw, X, Plus, Play, CheckCircle2 } from "lucide-react";

export function Mlops() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: summary, isLoading: isLoadingSummary } = useGetMlopsSummary();
  const { data: models, isLoading: isLoadingModels } = useListModels();
  const { data: pipelines, isLoading: isLoadingPipelines } = useListPipelineRuns();

  // Modal states
  const [isOpenPipelineModal, setIsOpenPipelineModal] = useState(false);
  const [isOpenModelModal, setIsOpenModelModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Pipeline form states
  const [dagName, setDagName] = useState("Daily ETL Pipeline");
  const [pipelineStatus, setPipelineStatus] = useState("success");
  const [durationSeconds, setDurationSeconds] = useState("120");
  const [recordsProcessed, setRecordsProcessed] = useState("1500000");

  // Model form states
  const [modelName, setModelName] = useState("");
  const [modelType, setModelType] = useState("demand_forecasting");
  const [modelVersion, setModelVersion] = useState("1.0.0");
  const [modelStatus, setModelStatus] = useState("challenger");
  const [primaryMetric, setPrimaryMetric] = useState("AUC-ROC");
  const [metricValue, setMetricValue] = useState("0.91");
  const [metricThreshold, setMetricThreshold] = useState("0.90");
  const [driftPsi, setDriftPsi] = useState("0.05");
  const [retrainRequired, setRetrainRequired] = useState(false);

  // Submit new pipeline run
  const handlePipelineSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:3000";
    try {
      const response = await fetch(`${apiUrl}/api/mlops/pipeline-runs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dagId: dagName.toLowerCase().replace(/\s+/g, "_"),
          dagName,
          status: pipelineStatus,
          durationSeconds: Number(durationSeconds),
          triggeredBy: "manual",
          recordsProcessed: recordsProcessed ? Number(recordsProcessed) : null,
        }),
      });

      if (!response.ok) throw new Error("Failed to trigger pipeline run");

      toast({
        title: "Pipeline Triggered",
        description: `Successfully triggered ${dagName} manually.`,
      });

      // Invalidate queries to refresh dashboard data
      queryClient.invalidateQueries({ queryKey: ["/api/mlops/pipeline-runs"] });
      queryClient.invalidateQueries({ queryKey: ["/api/mlops/summary"] });

      setIsOpenPipelineModal(false);
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: err.message || "Failed to trigger pipeline run",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Submit new model registration
  const handleModelSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modelName.trim()) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Model name is required.",
      });
      return;
    }
    setIsSubmitting(true);

    const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:3000";
    try {
      const response = await fetch(`${apiUrl}/api/mlops/models`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: modelName,
          type: modelType,
          version: modelVersion,
          status: modelStatus,
          primaryMetric,
          metricValue: Number(metricValue),
          metricThreshold: Number(metricThreshold),
          driftPsi: Number(driftPsi),
          retrainRequired,
        }),
      });

      if (!response.ok) throw new Error("Failed to register model");

      toast({
        title: "Model Registered",
        description: `Successfully registered model: ${modelName}.`,
      });

      // Invalidate queries to refresh dashboard data
      queryClient.invalidateQueries({ queryKey: ["/api/mlops/models"] });
      queryClient.invalidateQueries({ queryKey: ["/api/mlops/summary"] });

      setIsOpenModelModal(false);
      setModelName("");
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: err.message || "Failed to register model",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-3 justify-between items-start sm:items-center">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">MLOps Monitor</h1>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base">Platform health, model registry, and pipeline observability</p>
        </div>
        <div className="flex gap-2 shrink-0">
          <Button variant="outline" className="bg-card border-card-border text-white" onClick={() => setIsOpenPipelineModal(true)}>
            <Play className="w-4 h-4 mr-2 text-primary" />
            Trigger Pipeline
          </Button>
          <Button className="bg-primary text-primary-foreground border-primary-border" onClick={() => setIsOpenModelModal(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Register Model
          </Button>
        </div>
      </div>

      {isLoadingSummary || !summary ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-28 rounded-lg bg-card" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <Card className="bg-card border-card-border">
            <CardContent className="p-4 sm:p-6">
              <div className="flex justify-between items-start">
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">Models in Prod</p>
                  <p className="text-2xl sm:text-3xl font-bold mt-2">{summary?.championsCount || 0} <span className="text-xs sm:text-sm text-muted-foreground font-normal">/ {summary?.totalModels || 0}</span></p>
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
                  <p className={`text-2xl sm:text-3xl font-bold mt-2 ${(summary?.avgDriftPsi || 0) > 0.1 ? 'text-accent' : 'text-emerald-500'}`}>
                    {(summary?.avgDriftPsi || 0).toFixed(3)}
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
                  <p className="text-2xl sm:text-3xl font-bold mt-2 text-destructive">{summary?.retrainRequired || 0}</p>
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
                  <p className="text-2xl sm:text-3xl font-bold mt-2">{((summary?.successRate || 0) * 100).toFixed(1)}%</p>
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
                    {(Array.isArray(models) ? models : []).map(model => (
                      <tr key={model.id} className="border-b border-border hover:bg-muted/30">
                        <td className="px-4 py-3">
                          <div className="font-medium text-sm leading-tight max-w-[160px] text-white">{model.name}</div>
                          <div className="text-xs text-muted-foreground mt-0.5 capitalize">{model.type.replace('_', ' ')}</div>
                        </td>
                        <td className="px-4 py-3 text-center font-mono text-xs hidden sm:table-cell text-muted-foreground">{model.version}</td>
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
                          <div className="font-mono text-xs sm:text-sm text-white">{model.metricValue.toFixed(3)}</div>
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
                {(Array.isArray(pipelines) ? pipelines : []).slice(0, 6).map(run => (
                  <div key={run.id} className="flex items-center justify-between gap-3 p-3 rounded-lg bg-background border border-border">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-2 h-2 rounded-full shrink-0 ${
                        run.status === 'success' ? 'bg-emerald-500' :
                        run.status === 'failed' ? 'bg-destructive' :
                        run.status === 'running' ? 'bg-accent animate-pulse' : 'bg-muted-foreground'
                      }`} />
                      <div className="min-w-0">
                        <div className="font-medium text-sm truncate text-white">{run.dagName}</div>
                        <div className="text-xs text-muted-foreground">{new Date(run.runDate).toLocaleString()}</div>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <Badge variant="outline" className="bg-background border-border text-xs text-muted-foreground">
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

      {/* Trigger Pipeline Modal */}
      {isOpenPipelineModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-card border border-card-border rounded-lg max-w-md w-full p-6 space-y-4 shadow-xl relative animate-in fade-in-50 zoom-in-95">
            <button className="absolute right-4 top-4 text-muted-foreground hover:text-white" onClick={() => setIsOpenPipelineModal(false)}>
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Play className="w-5 h-5 text-primary" />
              Trigger Pipeline Run
            </h2>
            <form onSubmit={handlePipelineSubmit} className="space-y-4 text-sm">
              <div className="space-y-2">
                <label className="text-muted-foreground font-medium">Pipeline DAG Name</label>
                <select 
                  className="w-full bg-background border border-border rounded-md px-3 py-2 text-white outline-none focus:border-primary"
                  value={dagName} 
                  onChange={(e) => setDagName(e.target.value)}
                >
                  <option value="Daily ETL Pipeline">Daily ETL Pipeline</option>
                  <option value="Feature Engineering">Feature Engineering</option>
                  <option value="Model Scoring Batch">Model Scoring Batch</option>
                  <option value="Data Quality Check">Data Quality Check</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-muted-foreground font-medium">Run Status</label>
                <select 
                  className="w-full bg-background border border-border rounded-md px-3 py-2 text-white outline-none focus:border-primary"
                  value={pipelineStatus} 
                  onChange={(e) => setPipelineStatus(e.target.value)}
                >
                  <option value="success">Success</option>
                  <option value="failed">Failed</option>
                  <option value="running">Running</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-muted-foreground font-medium">Duration (seconds)</label>
                  <input 
                    type="number" 
                    className="w-full bg-background border border-border rounded-md px-3 py-2 text-white outline-none focus:border-primary"
                    value={durationSeconds} 
                    onChange={(e) => setDurationSeconds(e.target.value)} 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-muted-foreground font-medium">Records Processed</label>
                  <input 
                    type="number" 
                    className="w-full bg-background border border-border rounded-md px-3 py-2 text-white outline-none focus:border-primary"
                    value={recordsProcessed} 
                    onChange={(e) => setRecordsProcessed(e.target.value)} 
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" className="bg-card border-card-border text-white" onClick={() => setIsOpenPipelineModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Running..." : "Trigger Run"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Register Model Modal */}
      {isOpenModelModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-card border border-card-border rounded-lg max-w-lg w-full p-6 space-y-4 shadow-xl relative animate-in fade-in-50 zoom-in-95">
            <button className="absolute right-4 top-4 text-muted-foreground hover:text-white" onClick={() => setIsOpenModelModal(false)}>
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Database className="w-5 h-5 text-primary" />
              Register New Model
            </h2>
            <form onSubmit={handleModelSubmit} className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2 col-span-2">
                  <label className="text-muted-foreground font-medium">Model Name</label>
                  <input 
                    type="text" 
                    className="w-full bg-background border border-border rounded-md px-3 py-2 text-white outline-none focus:border-primary"
                    placeholder="e.g. Price Elasticity Classifier"
                    value={modelName} 
                    onChange={(e) => setModelName(e.target.value)} 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-muted-foreground font-medium">Model Type</label>
                  <select 
                    className="w-full bg-background border border-border rounded-md px-3 py-2 text-white outline-none focus:border-primary"
                    value={modelType} 
                    onChange={(e) => setModelType(e.target.value)}
                  >
                    <option value="demand_forecasting">Demand Forecasting</option>
                    <option value="churn_classification">Churn Classification</option>
                    <option value="customer_segmentation">Customer Segmentation</option>
                    <option value="price_elasticity">Price Elasticity</option>
                    <option value="inventory_eoq">Inventory EOQ</option>
                    <option value="revenue_forecasting">Revenue Forecasting</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-muted-foreground font-medium">Version</label>
                  <input 
                    type="text" 
                    className="w-full bg-background border border-border rounded-md px-3 py-2 text-white outline-none focus:border-primary"
                    value={modelVersion} 
                    onChange={(e) => setModelVersion(e.target.value)} 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-muted-foreground font-medium">Status</label>
                  <select 
                    className="w-full bg-background border border-border rounded-md px-3 py-2 text-white outline-none focus:border-primary"
                    value={modelStatus} 
                    onChange={(e) => setModelStatus(e.target.value)}
                  >
                    <option value="champion">Champion</option>
                    <option value="challenger">Challenger</option>
                    <option value="staging">Staging</option>
                    <option value="retired">Retired</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-muted-foreground font-medium">Primary Metric</label>
                  <input 
                    type="text" 
                    className="w-full bg-background border border-border rounded-md px-3 py-2 text-white outline-none focus:border-primary"
                    value={primaryMetric} 
                    onChange={(e) => setPrimaryMetric(e.target.value)} 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-muted-foreground font-medium">Metric Value</label>
                  <input 
                    type="number" 
                    step="0.001"
                    className="w-full bg-background border border-border rounded-md px-3 py-2 text-white outline-none focus:border-primary"
                    value={metricValue} 
                    onChange={(e) => setMetricValue(e.target.value)} 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-muted-foreground font-medium">Threshold</label>
                  <input 
                    type="number" 
                    step="0.001"
                    className="w-full bg-background border border-border rounded-md px-3 py-2 text-white outline-none focus:border-primary"
                    value={metricThreshold} 
                    onChange={(e) => setMetricThreshold(e.target.value)} 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-muted-foreground font-medium">Drift PSI</label>
                  <input 
                    type="number" 
                    step="0.01"
                    className="w-full bg-background border border-border rounded-md px-3 py-2 text-white outline-none focus:border-primary"
                    value={driftPsi} 
                    onChange={(e) => setDriftPsi(e.target.value)} 
                  />
                </div>
                <div className="flex items-center gap-2 pt-6">
                  <input 
                    type="checkbox" 
                    id="retrainRequired"
                    className="h-4 w-4 bg-background border-border rounded outline-none accent-primary"
                    checked={retrainRequired}
                    onChange={(e) => setRetrainRequired(e.target.checked)} 
                  />
                  <label htmlFor="retrainRequired" className="text-muted-foreground font-medium select-none cursor-pointer">
                    Retrain Required
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" className="bg-card border-card-border text-white" onClick={() => setIsOpenModelModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Registering..." : "Register Model"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
