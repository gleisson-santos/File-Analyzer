import { useEffect, useRef } from "react";
import { Terminal, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

interface LogsViewerProps {
  logs: string[];
  className?: string;
  autoScroll?: boolean;
}

export function LogsViewer({ logs, className, autoScroll = true }: LogsViewerProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (autoScroll && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs, autoScroll]);

  return (
    <div className={cn("flex flex-col rounded-xl border bg-slate-950 shadow-inner overflow-hidden", className)}>
      <div className="flex items-center justify-between px-4 py-2 border-b border-slate-800 bg-slate-900/50">
        <div className="flex items-center gap-2 text-slate-400">
          <Terminal className="h-4 w-4" />
          <span className="text-xs font-mono font-medium">System Logs</span>
        </div>
        <div className="flex items-center gap-2 text-slate-500 text-xs">
          <Clock className="h-3 w-3" />
          <span>Real-time</span>
        </div>
      </div>
      
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 font-mono text-xs md:text-sm space-y-1 log-scroll min-h-[300px] max-h-[500px]"
      >
        {logs.length === 0 ? (
          <div className="text-slate-600 italic">Waiting for process logs...</div>
        ) : (
          logs.map((log, i) => (
            <div key={i} className="flex gap-3 text-slate-300 hover:bg-slate-900/50 px-2 -mx-2 rounded transition-colors">
              <span className="text-slate-600 select-none w-8 text-right shrink-0">{i + 1}</span>
              <span className="break-all">{log}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
