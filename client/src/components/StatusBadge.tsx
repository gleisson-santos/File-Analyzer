import { cn } from "@/lib/utils";

type Status = "pending" | "processing" | "completed" | "error";

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const styles = {
    pending: "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800",
    processing: "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800 animate-pulse",
    completed: "bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800",
    error: "bg-rose-100 text-rose-700 border-rose-200 dark:bg-rose-900/30 dark:text-rose-300 dark:border-rose-800",
  };

  const labels = {
    pending: "Pending",
    processing: "Processing",
    completed: "Completed",
    error: "Failed",
  };

  const normalizedStatus = status.toLowerCase() as Status;
  const styleClass = styles[normalizedStatus] || styles.pending;
  const label = labels[normalizedStatus] || status;

  return (
    <span className={cn(
      "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border",
      styleClass,
      className
    )}>
      {normalizedStatus === "processing" && (
        <span className="w-1.5 h-1.5 mr-1.5 rounded-full bg-current animate-bounce" />
      )}
      {label}
    </span>
  );
}
