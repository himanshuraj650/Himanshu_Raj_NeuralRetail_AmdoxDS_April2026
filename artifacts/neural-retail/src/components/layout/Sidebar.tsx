import { Link, useLocation } from "wouter";
import { 
  BarChart3, 
  LineChart, 
  Users, 
  Activity, 
  Package, 
  Cpu,
  BrainCircuit
} from "lucide-react";

export function Sidebar() {
  const [location] = useLocation();

  const navItems = [
    { name: "Executive Overview", path: "/", icon: BarChart3 },
    { name: "Demand Intelligence", path: "/demand", icon: LineChart },
    { name: "Customer Hub", path: "/customers", icon: Users },
    { name: "Churn Intelligence", path: "/churn", icon: Activity },
    { name: "Inventory Health", path: "/inventory", icon: Package },
    { name: "MLOps Monitor", path: "/mlops", icon: Cpu },
  ];

  return (
    <aside className="w-64 border-r border-sidebar-border bg-sidebar h-screen flex flex-col fixed left-0 top-0">
      <div className="h-16 flex items-center px-6 border-b border-sidebar-border">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-primary flex items-center justify-center">
            <BrainCircuit className="text-primary-foreground w-5 h-5" />
          </div>
          <span className="font-bold tracking-tight text-sidebar-foreground">NeuralRetail</span>
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto py-6 px-4 flex flex-col gap-1.5">
        {navItems.map((item) => {
          const isActive = location === item.path;
          return (
            <Link
              key={item.path}
              href={item.path}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors ${
                isActive 
                  ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium" 
                  : "text-muted-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
              }`}
            >
              <item.icon className={`w-4 h-4 ${isActive ? "text-primary" : ""}`} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-sidebar-border">
        <div className="flex items-center gap-3 px-2">
          <div className="w-8 h-8 rounded-full bg-sidebar-accent flex items-center justify-center border border-sidebar-border">
            <span className="text-xs font-medium">AD</span>
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-medium text-sidebar-foreground">Admin User</span>
            <span className="text-xs text-muted-foreground">Command Center</span>
          </div>
        </div>
      </div>
    </aside>
  );
}