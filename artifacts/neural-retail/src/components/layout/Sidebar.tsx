import { Link, useLocation } from "wouter";
import { 
  BarChart3, 
  LineChart, 
  Users, 
  Activity, 
  Package, 
  Cpu,
  BrainCircuit,
  X
} from "lucide-react";

const navItems = [
  { name: "Executive Overview", path: "/", icon: BarChart3 },
  { name: "Demand Intelligence", path: "/demand", icon: LineChart },
  { name: "Customer Hub", path: "/customers", icon: Users },
  { name: "Churn Intelligence", path: "/churn", icon: Activity },
  { name: "Inventory Health", path: "/inventory", icon: Package },
  { name: "MLOps Monitor", path: "/mlops", icon: Cpu },
];

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const [location] = useLocation();

  const NavContent = () => (
    <>
      <div className="h-16 flex items-center px-6 border-b border-sidebar-border shrink-0">
        <Link href="/" className="flex items-center gap-3" onClick={onClose}>
          <div className="w-8 h-8 rounded bg-primary flex items-center justify-center shrink-0">
            <BrainCircuit className="text-primary-foreground w-5 h-5" />
          </div>
          <span className="font-bold tracking-tight text-sidebar-foreground">NeuralRetail</span>
        </Link>
        <button
          className="ml-auto lg:hidden text-muted-foreground hover:text-foreground transition-colors"
          onClick={onClose}
          aria-label="Close menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto py-6 px-4 flex flex-col gap-1.5">
        {navItems.map((item) => {
          const isActive = location === item.path;
          return (
            <Link
              key={item.path}
              href={item.path}
              onClick={onClose}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors ${
                isActive 
                  ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium" 
                  : "text-muted-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
              }`}
            >
              <item.icon className={`w-4 h-4 shrink-0 ${isActive ? "text-primary" : ""}`} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-sidebar-border shrink-0">
        <div className="flex items-center gap-3 px-2">
          <div className="w-8 h-8 rounded-full bg-sidebar-accent flex items-center justify-center border border-sidebar-border shrink-0">
            <span className="text-xs font-medium">AD</span>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-sm font-medium text-sidebar-foreground truncate">Admin User</span>
            <span className="text-xs text-muted-foreground truncate">Command Center</span>
          </div>
        </div>
      </div>
    </>
  );

  return (
    <>
      {/* Desktop sidebar — always visible ≥ lg */}
      <aside className="hidden lg:flex w-64 border-r border-sidebar-border bg-sidebar h-screen flex-col fixed left-0 top-0 z-30">
        <NavContent />
      </aside>

      {/* Mobile backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Mobile slide-out drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-sidebar border-r border-sidebar-border flex flex-col transform transition-transform duration-300 ease-in-out lg:hidden ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <NavContent />
      </aside>
    </>
  );
}
