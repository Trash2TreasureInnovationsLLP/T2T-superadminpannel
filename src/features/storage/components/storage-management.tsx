"use client";

import { useQuery } from "@tanstack/react-query";
import { HardDrive, Folder, FileText, Image, ShieldAlert } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { exportToCSV } from "@/lib/export-utils";
import { formatNumber } from "@/lib/utils";

export function StorageManagement() {
  const { data: storageMetrics = [], isLoading } = useQuery({
    queryKey: ["storage-metrics-list"],
    queryFn: async () => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("storage_metrics")
        .select("*")
        .order("bucket_name", { ascending: true });
      if (error) throw error;
      return data || [];
    },
  });

  const handleExport = () => {
    exportToCSV(storageMetrics, "storage_metrics_export", [
      { key: "bucket_name", header: "Bucket Name" },
      { key: "total_files", header: "Total Files" },
      { key: "total_size_bytes", header: "Size (Bytes)" },
      { key: "quota_size_bytes", header: "Quota (Bytes)" },
    ]);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
            <HardDrive className="h-5 w-5 text-cyan-500" />
            Storage Cluster & Bucket Usage
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Monitor media storage buckets, total file counts, storage quotas, and aggregate bandwidth.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))
        ) : (
          storageMetrics.map((item: any) => {
            const sizeMB = (Number(item.total_size_bytes || 0) / (1024 * 1024)).toFixed(2);
            const quotaGB = (Number(item.quota_size_bytes || 107374182400) / (1024 * 1024 * 1024)).toFixed(0);

            return (
              <Card key={item.id} className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 shadow-sm dark:shadow-none">
                <CardContent className="p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm capitalize text-zinc-900 dark:text-zinc-50">
                      {item.bucket_name}
                    </span>
                    <Folder className="h-4 w-4 text-cyan-500" />
                  </div>
                  <div className="text-lg font-bold font-mono text-zinc-900 dark:text-zinc-50">
                    {sizeMB} MB
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-zinc-400 font-mono">
                    <span>{formatNumber(item.total_files || 0)} files</span>
                    <span>Quota: {quotaGB} GB</span>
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
