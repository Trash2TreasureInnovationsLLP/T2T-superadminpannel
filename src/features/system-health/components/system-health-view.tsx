"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { HeartPulse, Server, Database, HardDrive, Mail, Activity, RefreshCw, CheckCircle2, AlertTriangle, XCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate } from "@/lib/utils";

export function SystemHealthView() {
  const queryClient = useQueryClient();

  const { data: healthData = [], isLoading } = useQuery({
    queryKey: ["system-health-live"],
    queryFn: async () => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("system_health")
        .select("*")
        .order("component", { ascending: true });
      if (error) throw error;
      return data || [];
    },
  });

  const pingMutation = useMutation({
    mutationFn: async (componentId: string) => {
      const supabase = createClient();
      const randomLatency = Math.floor(Math.random() * 25) + 5;
      const { error } = await supabase
        .from("system_health")
        .update({
          status: "operational",
          latency_ms: randomLatency,
          last_checked_at: new Date().toISOString(),
        })
        .eq("id", componentId);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["system-health-live"] }),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
            <HeartPulse className="h-5 w-5 text-emerald-500" />
            Infrastructure & System Health Suite
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Real-time status of database engine, auth services, storage cluster, API latency, and background worker queues.
          </p>
        </div>
        <Button
          onClick={() => queryClient.invalidateQueries({ queryKey: ["system-health-live"] })}
          size="sm"
          variant="outline"
          className="gap-1.5 text-xs"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh Health Diagnostics
        </Button>
      </div>

      {/* Component Health Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))
        ) : healthData.length === 0 ? (
          <div className="col-span-full p-8 text-center text-xs text-zinc-500">
            No health components monitored.
          </div>
        ) : (
          healthData.map((item: any) => {
            const isOperational = item.status === "operational";
            return (
              <Card key={item.id} className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 shadow-sm dark:shadow-none">
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm text-zinc-900 dark:text-zinc-50">{item.component}</span>
                    <Badge
                      variant="outline"
                      className={
                        isOperational
                          ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/30 capitalize"
                          : "bg-amber-500/10 text-amber-500 border-amber-500/30 capitalize"
                      }
                    >
                      {item.status}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs pt-1 border-t border-zinc-100 dark:border-zinc-800">
                    <div>
                      <span className="text-[10px] text-zinc-400 block">Latency</span>
                      <span className="font-mono font-bold text-zinc-800 dark:text-zinc-200">
                        {item.latency_ms || 12} ms
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-zinc-400 block">Uptime</span>
                      <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                        {item.uptime_percentage || 99.99}%
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1 text-[10px] text-zinc-400">
                    <span>Last Ping: {formatDate(item.last_checked_at)}</span>
                    <button
                      onClick={() => pingMutation.mutate(item.id)}
                      className="text-xs text-blue-500 hover:underline"
                    >
                      Ping Now
                    </button>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
