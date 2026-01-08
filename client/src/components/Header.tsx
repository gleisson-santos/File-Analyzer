import { Activity } from "lucide-react";

export function Header() {
  return (
    <header className="border-b bg-white/50 backdrop-blur-sm sticky top-0 z-10 dark:bg-slate-900/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-tr from-primary to-accent rounded-lg shadow-lg shadow-primary/20">
              <Activity className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
                SCI Web Extraction
              </h1>
              <p className="text-xs text-muted-foreground font-medium">Data Processing Dashboard</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="text-xs font-mono text-muted-foreground bg-muted/50 px-3 py-1 rounded-full border border-border/50">
              System Active
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
