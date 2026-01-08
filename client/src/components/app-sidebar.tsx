import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarHeader } from "@/components/ui/sidebar";
import { LayoutDashboard, Download, HelpCircle, Activity, Globe } from "lucide-react";
import { Link, useLocation } from "wouter";

const items = [
  {
    title: "Dashboard",
    url: "/",
    icon: LayoutDashboard,
  },
  {
    title: "Download Worker",
    url: "/api/download/worker",
    icon: Download,
    external: true,
  },
];

export function AppSidebar() {
  const [location] = useLocation();

  return (
    <Sidebar className="border-r shadow-sm">
      <SidebarHeader className="p-6 border-b bg-card/50">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary text-primary-foreground shadow-lg shadow-primary/20">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <div className="font-bold text-sm">SCI System</div>
            <div className="text-[10px] text-muted-foreground">Automation Suite</div>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent className="p-4">
        <SidebarGroup>
          <SidebarGroupLabel className="px-2 mb-4 text-[10px] uppercase tracking-wider font-semibold opacity-50">
            Menu Principal
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton 
                    asChild 
                    isActive={location === item.url}
                    className="h-10 px-4 transition-all hover:bg-primary/5 active-elevate-2"
                  >
                    {item.external ? (
                      <a href={item.url} download>
                        <item.icon className="w-4 h-4 mr-3" />
                        <span className="font-medium text-sm">{item.title}</span>
                      </a>
                    ) : (
                      <Link href={item.url}>
                        <item.icon className="w-4 h-4 mr-3" />
                        <span className="font-medium text-sm">{item.title}</span>
                      </Link>
                    )}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup className="mt-8">
          <SidebarGroupLabel className="px-2 mb-4 text-[10px] uppercase tracking-wider font-semibold opacity-50">
            Recursos
          </SidebarGroupLabel>
          <div className="px-4 py-4 rounded-xl bg-gradient-to-br from-primary/10 to-purple-500/10 border border-primary/10">
            <div className="flex items-center gap-2 mb-2">
              <Activity className="w-4 h-4 text-primary" />
              <span className="text-xs font-semibold">Dica Pro</span>
            </div>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              Use o Worker Local se estiver enfrentando erros de DNS ou se o sistema estiver em uma intranet.
            </p>
          </div>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
