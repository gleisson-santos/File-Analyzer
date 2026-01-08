import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type InsertExtraction, type Extraction } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

// Fetch all extractions
export function useExtractions() {
  return useQuery({
    queryKey: [api.extractions.list.path],
    queryFn: async () => {
      const res = await fetch(api.extractions.list.path);
      if (!res.ok) throw new Error("Failed to fetch extractions");
      return api.extractions.list.responses[200].parse(await res.json());
    },
  });
}

// Fetch single extraction details with polling for active status
export function useExtraction(id: number | null) {
  return useQuery({
    queryKey: [api.extractions.get.path, id],
    enabled: !!id,
    refetchInterval: (query) => {
      const data = query.state.data as Extraction | undefined;
      // Poll if status is active
      if (data && ["pending", "processing"].includes(data.status)) {
        return 1000; // Poll every second
      }
      return false;
    },
    queryFn: async () => {
      if (!id) return null;
      const url = buildUrl(api.extractions.get.path, { id });
      const res = await fetch(url);
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch extraction details");
      return api.extractions.get.responses[200].parse(await res.json());
    },
  });
}

// Create new extraction
export function useCreateExtraction() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertExtraction) => {
      const validated = api.extractions.create.input.parse(data);
      const res = await fetch(api.extractions.create.path, {
        method: api.extractions.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
      });

      if (!res.ok) {
        if (res.status === 400) {
          const error = api.extractions.create.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Failed to create extraction");
      }
      return api.extractions.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.extractions.list.path] });
      toast({
        title: "Extraction Started",
        description: "The data extraction process has begun.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}
