import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Download, Monitor, Server, Play, History, Terminal } from "lucide-react";
import type { Extraction, Worker } from "@shared/schema";
import { io } from "socket.io-client";

const socket = io(window.location.origin);

export default function Dashboard() {
  const { toast } = useToast();
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const { data: extractions = [] } = useQuery<Extraction[]>({
    queryKey: ["/api/extractions"],
    refetchInterval: 2000,
  });

  const { data: workers = [], refetch: refetchWorkers } = useQuery<Worker[]>({
    queryKey: ["/api/workers"],
    refetchInterval: 5000,
  });

  useEffect(() => {
    socket.on("extraction_update", (data: any) => {
      queryClient.setQueryData<Extraction[]>(["/api/extractions"], (old = []) => {
        return old.map(e => {
          if (e.id === data.id) {
            return {
              ...e,
              progress: data.progress,
              status: data.status,
              logs: e.logs ? [...e.logs, data.newLog] : [data.newLog]
            };
          }
          return e;
        });
      });
    });

    socket.on("workers_update", () => {
      refetchWorkers();
    });

    return () => {
      socket.off("extraction_update");
      socket.off("workers_update");
    };
  }, [refetchWorkers]);

  const mutation = useMutation({
    mutationFn: async (data: { startDate: string; endDate: string }) => {
      return apiRequest("POST", api.extractions.create.path, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/extractions"] });
      toast({ title: "Extração Iniciada", description: "O processo foi delegado ao melhor worker disponível." });
    },
    onError: (error: any) => {
      toast({ title: "Erro", description: error.message, variant: "destructive" });
    },
  });

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    if (!startDate || !endDate) return;
    mutation.mutate({ startDate, endDate });
  };

  const activeExtraction = extractions.find(e => e.status === "processing");
  const completedExtractions = extractions.filter(e => e.status !== "processing");

  const progressValue = activeExtraction 
    ? (activeExtraction.total && activeExtraction.total > 0 
        ? (activeExtraction.progress || 0) / activeExtraction.total * 100 
        : (activeExtraction.progress || 0) % 100) // Fallback to show movement if total is 0
    : 0;

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* New Extraction Form */}
        <Card className="md:col-span-1 shadow-sm border-primary/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Play className="w-5 h-5 text-primary" />
              Nova Extração
            </CardTitle>
            <CardDescription>Configure o período de busca</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleStart} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="startDate">Data Início</Label>
                <Input
                  id="startDate"
                  placeholder="DD/MM/YYYY"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endDate">Data Fim</Label>
                <Input
                  id="endDate"
                  placeholder="DD/MM/YYYY"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
              <Button 
                type="submit" 
                className="w-full" 
                disabled={mutation.isPending}
              >
                {mutation.isPending ? "Iniciando..." : "Iniciar Extração"}
              </Button>
            </form>

            <div className="mt-6 pt-6 border-t">
              <h4 className="text-sm font-semibold mb-2">Worker Local</h4>
              <p className="text-xs text-muted-foreground mb-4">
                Se o site estiver em uma intranet, use o worker local em seu PC.
              </p>
              <Button variant="outline" className="w-full gap-2" asChild>
                <a href="/api/download/worker" download>
                  <Download className="w-4 h-4" />
                  Baixar Client Python
                </a>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Workers & Status */}
        <div className="md:col-span-2 space-y-6">
          {activeExtraction && (
            <Card className="border-primary/20 shadow-md bg-primary/5">
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg">Extração em Andamento</CardTitle>
                    <CardDescription>ID: #{activeExtraction.id}</CardDescription>
                  </div>
                  <Badge variant="secondary" className="animate-pulse bg-primary/20 text-primary border-primary/20">
                    Processando
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Downloads: {activeExtraction.progress}</span>
                    <span>{Math.round(progressValue)}%</span>
                  </div>
                  <Progress value={progressValue} />
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    <Terminal className="w-4 h-4" />
                    Logs em Tempo Real
                  </div>
                  <ScrollArea className="h-40 w-full rounded-md border bg-black/90 p-3 font-mono text-xs text-green-400">
                    {activeExtraction.logs?.map((log, i) => (
                      <div key={i} className="mb-1">{log}</div>
                    ))}
                    {(!activeExtraction.logs || activeExtraction.logs.length === 0) && (
                      <div className="text-muted-foreground italic">Aguardando logs...</div>
                    )}
                  </ScrollArea>
                </div>
              </CardContent>
            </Card>
          )}

          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Monitor className="w-5 h-5 text-primary" />
                Workers Ativos ({workers.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {workers.map((worker) => (
                  <div key={worker.id} className="flex items-center gap-3 p-3 rounded-lg border bg-card">
                    <div className="p-2 rounded-full bg-green-100 dark:bg-green-900/30">
                      <Server className="w-4 h-4 text-green-600" />
                    </div>
                    <div>
                      <div className="text-sm font-medium">{(worker.hostInfo as any)?.host || "Local PC"}</div>
                      <div className="text-xs text-muted-foreground flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-green-500" />
                        Online
                      </div>
                    </div>
                  </div>
                ))}
                {workers.length === 0 && (
                  <div className="col-span-2 text-center py-6 text-muted-foreground italic border rounded-lg border-dashed">
                    Nenhum worker local conectado. O sistema usará o servidor Replit.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* History */}
      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="w-5 h-5 text-primary" />
            Histórico de Extrações
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr className="border-b">
                  <th className="p-3 text-left font-medium">ID</th>
                  <th className="p-3 text-left font-medium">Período</th>
                  <th className="p-3 text-left font-medium">Status</th>
                  <th className="p-3 text-left font-medium">Início</th>
                  <th className="p-3 text-left font-medium">Downloads</th>
                </tr>
              </thead>
              <tbody>
                {completedExtractions.map((e) => (
                  <tr key={e.id} className="border-b hover:bg-muted/50 transition-colors">
                    <td className="p-3">#{e.id}</td>
                    <td className="p-3">{e.startDate} - {e.endDate}</td>
                    <td className="p-3">
                      <Badge variant={e.status === "completed" ? "default" : "destructive"}>
                        {e.status}
                      </Badge>
                    </td>
                    <td className="p-3">{new Date(e.createdAt!).toLocaleString()}</td>
                    <td className="p-3">{e.progress}</td>
                  </tr>
                ))}
                {completedExtractions.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-muted-foreground italic">
                      Nenhuma extração realizada ainda.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
