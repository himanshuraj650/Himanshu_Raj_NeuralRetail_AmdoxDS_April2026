import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { setBaseUrl } from "@workspace/api-client-react";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { Layout } from "@/components/layout/Layout";
import { Home } from "@/pages/Home";
import { Demand } from "@/pages/Demand";
import { Customers } from "@/pages/Customers";
import { Churn } from "@/pages/Churn";
import { Inventory } from "@/pages/Inventory";
import { Mlops } from "@/pages/Mlops";

// Configure API base URL
const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:3000";
setBaseUrl(apiUrl);

const queryClient = new QueryClient();

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/demand" component={Demand} />
        <Route path="/customers" component={Customers} />
        <Route path="/churn" component={Churn} />
        <Route path="/inventory" component={Inventory} />
        <Route path="/mlops" component={Mlops} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;