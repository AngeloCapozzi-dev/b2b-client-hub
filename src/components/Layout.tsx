import { Link, useLocation } from "react-router-dom";
import { Building2, Users, Package, Search, Tags } from "lucide-react";

const navItems = [
  { to: "/", label: "Dashboard", icon: Search },
  { to: "/aziende", label: "Aziende", icon: Building2 },
  { to: "/contatti", label: "Contatti", icon: Users },
  { to: "/categorie", label: "Categorie", icon: Tags },
  { to: "/prodotti", label: "Prodotti", icon: Package },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();

  return (
    <div className="min-h-screen flex">
      <aside className="w-64 bg-card border-r border-border flex flex-col">
        <div className="p-6 border-b border-border">
          <h1 className="text-xl font-bold text-primary">CRM B2B</h1>
          <p className="text-xs text-muted-foreground mt-1">Gestione Clienti & Fornitori</p>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <main className="flex-1 p-8 overflow-auto">{children}</main>
    </div>
  );
}
