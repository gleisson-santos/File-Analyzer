import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import { Loader2, Play, Download, History, ChevronRight, FileText, Calendar as CalendarIcon } from "lucide-react";

import { useExtractions, useCreateExtraction, useExtraction } from "@/hooks/use-extractions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";

import { Header } from "@/components/Header";
import { StatusBadge } from "@/components/StatusBadge";
import { LogsViewer } from "@/components/LogsViewer";
import { cn } from "@/lib/utils";

// Custom validation for DD/MM/YYYY
const datePattern = /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[012])\/(19|20)\d\d$/;

const formSchema = z.object({
  startDate: z.string().regex(datePattern, "Use format DD/MM/YYYY"),
  endDate: z.string().regex(datePattern, "Use format DD/MM/YYYY"),
});

export default function Dashboard() {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const { data: extractions, isLoading: isLoadingList } = useExtractions();
  const { data: activeExtraction, isLoading: isLoadingDetails } = useExtraction(selectedId);
  const createMutation = useCreateExtraction();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      startDate: format(new Date(), "dd/MM/yyyy"),
      endDate: format(new Date(), "dd/MM/yyyy"),
    },
  });

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    createMutation.mutate(data, {
      onSuccess: (newExtraction) => {
        setSelectedId(newExtraction.id);
      }
    });
  };

  // Auto-select most recent on load if nothing selected
  if (!selectedId && extractions && extractions.length > 0 && !isLoadingList) {
    setSelectedId(extractions[0].id);
  }

  const logs = (activeExtraction?.logs as string[]) || [];
  const progressPercent = activeExtraction?.total 
    ? Math.round((activeExtraction.progress || 0) / activeExtraction.total * 100) 
    : 0;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-sans">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT COLUMN: Form & History */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* NEW EXTRACTION CARD */}
            <Card className="border-none shadow-lg shadow-indigo-500/5 overflow-hidden">
              <div className="h-1 w-full bg-gradient-to-r from-primary to-accent" />
              <CardHeader>
                <CardTitle className="text-xl">New Extraction</CardTitle>
                <CardDescription>Define date range to process</CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="startDate"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-xs uppercase tracking-wide text-muted-foreground font-semibold">Start</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <CalendarIcon className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                <Input className="pl-9 font-mono text-sm" placeholder="DD/MM/YYYY" {...field} />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="endDate"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-xs uppercase tracking-wide text-muted-foreground font-semibold">End</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <CalendarIcon className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                <Input className="pl-9 font-mono text-sm" placeholder="DD/MM/YYYY" {...field} />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    <Button 
                      type="submit" 
                      className="w-full bg-gradient-to-r from-primary to-primary/90 hover:to-primary shadow-lg shadow-primary/20 transition-all duration-300"
                      disabled={createMutation.isPending}
                    >
                      {createMutation.isPending ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Starting...
                        </>
                      ) : (
                        <>
                          <Play className="mr-2 h-4 w-4 fill-current" />
                          Start Extraction
                        </>
                      )}
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>

            {/* HISTORY LIST */}
            <Card className="border shadow-sm">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base flex items-center gap-2">
                    <History className="h-4 w-4 text-muted-foreground" />
                    Recent Activity
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="h-[400px]">
                  {isLoadingList ? (
                    <div className="p-4 text-center text-sm text-muted-foreground">Loading history...</div>
                  ) : extractions?.length === 0 ? (
                    <div className="p-8 text-center text-muted-foreground text-sm">No extractions found</div>
                  ) : (
                    <div className="divide-y">
                      {extractions?.map((extraction) => (
                        <button
                          key={extraction.id}
                          onClick={() => setSelectedId(extraction.id)}
                          className={cn(
                            "w-full text-left p-4 hover:bg-muted/50 transition-colors flex items-center justify-between group",
                            selectedId === extraction.id ? "bg-muted/40 border-l-4 border-l-primary" : "border-l-4 border-l-transparent"
                          )}
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-xs font-semibold text-foreground">#{extraction.id}</span>
                              <StatusBadge status={extraction.status} />
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {extraction.startDate} - {extraction.endDate}
                            </div>
                          </div>
                          <ChevronRight className={cn(
                            "h-4 w-4 text-muted-foreground transition-transform", 
                            selectedId === extraction.id ? "translate-x-1 text-primary" : "group-hover:translate-x-1"
                          )} />
                        </button>
                      ))}
                    </div>
                  )}
                </ScrollArea>
              </CardContent>
            </Card>
          </div>

          {/* RIGHT COLUMN: Active Status & Logs */}
          <div className="lg:col-span-8 space-y-6">
            {!activeExtraction ? (
              <div className="h-full flex flex-col items-center justify-center p-12 bg-white/50 border border-dashed rounded-xl text-center">
                <div className="bg-muted/50 p-4 rounded-full mb-4">
                  <FileText className="h-8 w-8 text-muted-foreground/50" />
                </div>
                <h3 className="text-lg font-medium text-foreground">No Extraction Selected</h3>
                <p className="text-muted-foreground max-w-sm mt-2">
                  Select an extraction from the history list or start a new one to view details and logs.
                </p>
              </div>
            ) : (
              <>
                {/* STATUS CARD */}
                <Card className="border-none shadow-md overflow-hidden relative">
                  {/* Background Pattern */}
                  <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
                     <ActivityPattern />
                  </div>

                  <CardHeader className="pb-4">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-3 mb-1">
                          <h2 className="text-2xl font-bold font-display">Extraction #{activeExtraction.id}</h2>
                          <StatusBadge status={activeExtraction.status} className="text-sm px-3 py-1" />
                        </div>
                        <p className="text-muted-foreground text-sm flex items-center gap-2">
                          <CalendarIcon className="h-3.5 w-3.5" />
                          Target Range: <span className="font-medium text-foreground">{activeExtraction.startDate} — {activeExtraction.endDate}</span>
                        </p>
                      </div>

                      {activeExtraction.downloadUrl && (
                        <Button className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-600/20" asChild>
                          <a href={activeExtraction.downloadUrl} download target="_blank" rel="noopener noreferrer">
                            <Download className="mr-2 h-4 w-4" />
                            Download Results
                          </a>
                        </Button>
                      )}
                    </div>
                  </CardHeader>

                  <CardContent className="pb-8">
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-muted-foreground font-medium">Progress</span>
                        <span className="font-mono font-bold text-primary">
                          {activeExtraction.progress} / {activeExtraction.total || "?"}
                        </span>
                      </div>
                      <Progress value={progressPercent} className="h-3 bg-slate-100 dark:bg-slate-800" />
                      <p className="text-xs text-muted-foreground text-right mt-1.5 font-mono">
                        {progressPercent}% Complete
                      </p>
                    </div>

                    {activeExtraction.message && (
                      <div className="mt-6 p-4 bg-slate-50 border rounded-lg text-sm text-slate-700 dark:bg-slate-900/50 dark:text-slate-300">
                        <span className="font-semibold block mb-1">System Message:</span>
                        {activeExtraction.message}
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* LOGS VIEWER */}
                <LogsViewer logs={logs} className="h-[500px]" />
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

function ActivityPattern() {
  return (
    <svg width="200" height="200" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="100" cy="100" r="80" stroke="currentColor" strokeWidth="20" strokeDasharray="30 10" />
      <circle cx="100" cy="100" r="50" stroke="currentColor" strokeWidth="15" strokeDasharray="20 10" />
    </svg>
  );
}
