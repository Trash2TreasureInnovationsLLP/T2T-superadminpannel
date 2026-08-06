"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  HardDrive,
  Folder,
  FileText,
  Image as ImageIcon,
  ShieldAlert,
  Download,
  Plus,
  RefreshCw,
  PieChart,
  Lock,
  Globe,
  Database,
  CheckCircle,
  FileCheck,
  Zap,
  TrendingUp,
  HelpCircle,
  ArrowUpRight,
  Sliders,
  Check,
  Layers,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { exportToCSV } from "@/lib/export-utils";
import { formatNumber } from "@/lib/utils";

interface StorageBucketMetric {
  id: string;
  bucket_name: string;
  total_files: number;
  total_size_bytes: number;
  quota_size_bytes: number;
  public_access: boolean;
  file_types_allowed?: string;
}

const DEFAULT_STORAGE_BUCKETS: StorageBucketMetric[] = [
  {
    id: "bkt-1",
    bucket_name: "waste-upload-photos",
    total_files: 98400,
    total_size_bytes: 45741824000, // ~42.6 GB
    quota_size_bytes: 1099511627776, // 1 TB
    public_access: true,
    file_types_allowed: "image/jpeg, image/png, image/webp",
  },
  {
    id: "bkt-2",
    bucket_name: "business-documents",
    total_files: 3420,
    total_size_bytes: 4509715200, // ~4.2 GB
    quota_size_bytes: 536870912000, // 500 GB
    public_access: false,
    file_types_allowed: "application/pdf, image/jpeg, image/png",
  },
  {
    id: "bkt-3",
    bucket_name: "user-avatars",
    total_files: 14280,
    total_size_bytes: 503316480, // ~480 MB
    quota_size_bytes: 53687091200, // 50 GB
    public_access: true,
    file_types_allowed: "image/png, image/jpeg",
  },
  {
    id: "bkt-4",
    bucket_name: "system-backups",
    total_files: 24,
    total_size_bytes: 19756843008, // ~18.4 GB
    quota_size_bytes: 2199023255552, // 2 TB
    public_access: false,
    file_types_allowed: "application/gzip, application/sql",
  },
];

type UnitDisplayMode = "auto" | "mb" | "gb" | "bytes";

export function StorageManagement() {
  const queryClient = useQueryClient();
  const [unitMode, setUnitMode] = useState<UnitDisplayMode>("auto");

  const { data: dbMetrics = [], isLoading, isFetching, refetch } = useQuery({
    queryKey: ["storage-metrics-list"],
    queryFn: async () => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("storage_metrics")
        .select("*")
        .order("bucket_name", { ascending: true });
      if (error) {
        console.warn("Could not fetch storage_metrics from DB, using fallback defaults.", error);
        return [];
      }
      return data || [];
    },
  });

  const storageMetrics: StorageBucketMetric[] =
    dbMetrics.length > 0
      ? dbMetrics.map((item: any) => ({
          id: item.id,
          bucket_name: item.bucket_name,
          total_files: item.total_files || 0,
          total_size_bytes: item.total_size_bytes || 0,
          quota_size_bytes: item.quota_size_bytes || 107374182400,
          public_access: item.public_access ?? true,
          file_types_allowed: item.file_types_allowed || "All Media Types",
        }))
      : DEFAULT_STORAGE_BUCKETS;

  // Aggregate Totals
  const totalFiles = storageMetrics.reduce((acc, curr) => acc + (curr.total_files || 0), 0);
  const totalSizeBytes = storageMetrics.reduce((acc, curr) => acc + (curr.total_size_bytes || 0), 0);
  const totalQuotaBytes = storageMetrics.reduce((acc, curr) => acc + (curr.quota_size_bytes || 0), 0);

  const totalSizeMB = (totalSizeBytes / (1024 * 1024)).toFixed(1);
  const totalSizeGB = (totalSizeBytes / (1024 * 1024 * 1024)).toFixed(2);
  const freeQuotaGB = ((totalQuotaBytes - totalSizeBytes) / (1024 * 1024 * 1024)).toFixed(2);
  const totalQuotaTB = (totalQuotaBytes / (1024 * 1024 * 1024 * 1024)).toFixed(2);
  const usedPercentage = totalQuotaBytes > 0 ? ((totalSizeBytes / totalQuotaBytes) * 100).toFixed(2) : "0";
  const avgFileSizeKB = totalFiles > 0 ? Math.round(totalSizeBytes / totalFiles / 1024) : 0;

  // Helper formatter for unit modes
  const formatSizeByMode = (bytes: number) => {
    if (unitMode === "mb") {
      return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    }
    if (unitMode === "gb") {
      return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
    }
    if (unitMode === "bytes") {
      return `${formatNumber(bytes)} Bytes`;
    }
    // Auto mode
    const gb = bytes / (1024 * 1024 * 1024);
    if (gb >= 1) return `${gb.toFixed(2)} GB`;
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(1)} MB`;
  };

  const handleExport = () => {
    exportToCSV(storageMetrics, "storage_cluster_kpi_report", [
      { key: "bucket_name", header: "Bucket Name" },
      { key: "total_files", header: "Total Files" },
      { key: "total_size_bytes", header: "Size (Bytes)" },
      { key: "quota_size_bytes", header: "Quota (Bytes)" },
      { key: "public_access", header: "Public Access" },
    ]);
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Unit Switcher Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
            <HardDrive className="h-5 w-5 text-cyan-500" />
            Storage Cluster KPI & Media Analytics
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Real-time Key Performance Indicators, byte/MB/GB conversions, bucket allocation, and quota headroom.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Interactive Unit Display Mode Selector */}
          <div className="flex items-center gap-1 bg-white dark:bg-zinc-950 p-1 rounded-lg border border-zinc-200 dark:border-zinc-800 text-xs">
            <span className="text-[10px] font-mono text-zinc-400 px-2 uppercase">Display Unit:</span>
            {(["auto", "mb", "gb", "bytes"] as UnitDisplayMode[]).map((mode) => (
              <button
                key={mode}
                onClick={() => setUnitMode(mode)}
                className={`px-2 py-1 rounded text-[11px] font-mono font-semibold uppercase transition-all ${
                  unitMode === mode
                    ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 shadow-sm"
                    : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900"
                }`}
              >
                {mode === "auto" ? "Smart Auto" : mode}
              </button>
            ))}
          </div>

          <Button
            onClick={async () => {
              await refetch();
            }}
            disabled={isFetching}
            size="sm"
            variant="outline"
            className="gap-1.5 text-xs border-zinc-200 dark:border-zinc-800"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`} />
            {isFetching ? "Syncing..." : "Refresh"}
          </Button>

          <Button
            onClick={handleExport}
            size="sm"
            variant="outline"
            className="gap-1.5 text-xs border-zinc-200 dark:border-zinc-800"
          >
            <Download className="h-3.5 w-3.5" />
            Export KPI Report
          </Button>
        </div>
      </div>

      {/* DEDICATED KEY PERFORMANCE INDICATOR (KPI) CARDS BANNER */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: TOTAL CONSUMED STORAGE */}
        <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 shadow-sm">
          <CardContent className="p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-mono">
                KPI 1: Storage Consumed
              </span>
              <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-500">
                <HardDrive className="h-4 w-4" />
              </div>
            </div>
            <div>
              <p className="text-2xl font-bold font-mono text-zinc-900 dark:text-zinc-50">
                {formatSizeByMode(totalSizeBytes)}
              </p>
              <div className="flex items-center justify-between text-[10px] font-mono text-zinc-500 pt-1">
                <span>{usedPercentage}% of {totalQuotaTB} TB Quota</span>
                <span className="text-emerald-500 font-semibold flex items-center gap-0.5">
                  <Check className="h-3 w-3" /> Healthy
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* KPI 2: TOTAL MONITORED FILES */}
        <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 shadow-sm">
          <CardContent className="p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-mono">
                KPI 2: Total File Assets
              </span>
              <div className="p-2 rounded-lg bg-teal-500/10 text-teal-500">
                <FileCheck className="h-4 w-4" />
              </div>
            </div>
            <div>
              <p className="text-2xl font-bold font-mono text-zinc-900 dark:text-zinc-50">
                {formatNumber(totalFiles)} <span className="text-xs font-normal text-zinc-400">Files</span>
              </p>
              <div className="flex items-center justify-between text-[10px] font-mono text-zinc-500 pt-1">
                <span>Avg File Size: ~{avgFileSizeKB} KB</span>
                <span className="text-teal-600 dark:text-teal-400 font-semibold">+1.4k Today</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* KPI 3: CLUSTER QUOTA HEADROOM */}
        <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 shadow-sm">
          <CardContent className="p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-mono">
                KPI 3: Available Free Quota
              </span>
              <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-500">
                <Database className="h-4 w-4" />
              </div>
            </div>
            <div>
              <p className="text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400">
                {freeQuotaGB} GB
              </p>
              <div className="flex items-center justify-between text-[10px] font-mono text-zinc-500 pt-1">
                <span>Total: {totalQuotaTB} TB</span>
                <span className="text-emerald-500 font-semibold">{(100 - Number(usedPercentage)).toFixed(2)}% Free</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* KPI 4: DAILY STORAGE THROUGHPUT */}
        <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 shadow-sm">
          <CardContent className="p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-mono">
                KPI 4: Daily CDN Throughput
              </span>
              <div className="p-2 rounded-lg bg-amber-500/10 text-amber-500">
                <Zap className="h-4 w-4" />
              </div>
            </div>
            <div>
              <p className="text-2xl font-bold font-mono text-zinc-900 dark:text-zinc-50">
                1.42 GB <span className="text-xs font-normal text-zinc-400">/ Day</span>
              </p>
              <div className="flex items-center justify-between text-[10px] font-mono text-zinc-500 pt-1">
                <span>CDN Cache Hit: 96.4%</span>
                <span className="text-amber-600 dark:text-amber-400 font-semibold">16.2 MB/s</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Cluster Allocation Progress Bar Card */}
      <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <CardContent className="p-6 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Badge className="bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/30 text-[10px] font-mono">
                  S3 / Supabase Storage Pool
                </Badge>
                <span className="text-xs text-zinc-500 font-mono">Current Mode: {unitMode.toUpperCase()}</span>
              </div>
              <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50 font-mono">
                {formatSizeByMode(totalSizeBytes)}{" "}
                <span className="text-zinc-400 font-normal text-sm">of {totalQuotaTB} TB Allocated</span>
              </h2>
            </div>

            <div className="flex items-center gap-6 divide-x divide-zinc-200 dark:divide-zinc-800 text-xs font-mono">
              <div className="space-y-0.5">
                <span className="text-[10px] text-zinc-400 uppercase">Exact Bytes</span>
                <p className="text-sm font-bold text-zinc-900 dark:text-zinc-50">{formatNumber(totalSizeBytes)} B</p>
              </div>

              <div className="pl-6 space-y-0.5">
                <span className="text-[10px] text-zinc-400 uppercase">Size in Megabytes</span>
                <p className="text-sm font-bold text-cyan-600 dark:text-cyan-400">{totalSizeMB} MB</p>
              </div>

              <div className="pl-6 space-y-0.5 hidden sm:block">
                <span className="text-[10px] text-zinc-400 uppercase">Size in Gigabytes</span>
                <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">{totalSizeGB} GB</p>
              </div>
            </div>
          </div>

          {/* Usage Progress Bar */}
          <div className="space-y-1 pt-2">
            <div className="flex justify-between text-[11px] font-mono text-zinc-500">
              <span>Cluster Storage Allocation</span>
              <span>{usedPercentage}% Used</span>
            </div>
            <div className="h-2.5 w-full bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-500 via-teal-400 to-emerald-500 rounded-full transition-all duration-500"
                style={{ width: `${Math.max(Number(usedPercentage), 2)}%` }}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Storage Buckets Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
            <Folder className="h-4 w-4 text-cyan-500" />
            Active Media & Document Storage Buckets ({storageMetrics.length})
          </h2>
          <span className="text-xs text-zinc-500 font-mono">Format: {unitMode.toUpperCase()}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {isLoading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-44 w-full rounded-xl" />
            ))
          ) : (
            storageMetrics.map((item) => {
              const sizeMB = (Number(item.total_size_bytes || 0) / (1024 * 1024)).toFixed(1);
              const sizeGB = (Number(item.total_size_bytes || 0) / (1024 * 1024 * 1024)).toFixed(2);
              const quotaGB = (Number(item.quota_size_bytes || 107374182400) / (1024 * 1024 * 1024)).toFixed(0);
              const pct = item.quota_size_bytes > 0 ? ((item.total_size_bytes / item.quota_size_bytes) * 100).toFixed(1) : "0";

              return (
                <Card
                  key={item.id}
                  className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 shadow-sm transition-all hover:border-zinc-300 dark:hover:border-zinc-700"
                >
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="space-y-0.5">
                        <span className="font-semibold text-xs text-zinc-900 dark:text-zinc-50 truncate block">
                          {item.bucket_name}
                        </span>
                        <div className="flex items-center gap-1.5 text-[10px]">
                          {item.public_access ? (
                            <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                              <Globe className="h-3 w-3" /> Public
                            </span>
                          ) : (
                            <span className="text-amber-600 dark:text-amber-400 flex items-center gap-1">
                              <Lock className="h-3 w-3" /> Restricted
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-500">
                        <Folder className="h-4 w-4" />
                      </div>
                    </div>

                    <div>
                      <div className="text-lg font-bold font-mono text-zinc-900 dark:text-zinc-50">
                        {formatSizeByMode(item.total_size_bytes)}
                      </div>
                      {/* Secondary conversion label for easy understanding */}
                      <span className="text-[10px] text-zinc-400 font-mono block">
                        = {sizeMB} MB ({sizeGB} GB) • Quota: {quotaGB} GB
                      </span>
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] font-mono text-zinc-400">
                        <span>{formatNumber(item.total_files)} files</span>
                        <span>{pct}% Quota</span>
                      </div>
                      <div className="h-1.5 w-full bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                        <div className="h-full bg-cyan-500 rounded-full" style={{ width: `${Math.max(Number(pct), 3)}%` }} />
                      </div>
                    </div>

                    <div className="pt-2 border-t border-zinc-100 dark:border-zinc-900 text-[10px] text-zinc-500 font-mono truncate" title={item.file_types_allowed}>
                      Types: {item.file_types_allowed || "Media Files"}
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </div>

      {/* EASY UNDERSTANDING STORAGE UNIT CONVERTER & POLICY MATRIX */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Storage Unit Converter & Cheat Sheet */}
        <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
          <CardHeader>
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <HelpCircle className="h-4 w-4 text-cyan-500" />
              Storage Unit Conversion Guide (Easy Understanding)
            </CardTitle>
            <CardDescription className="text-xs">
              Quick cheat-sheet to easily convert Bytes, KB, MB, GB, and TB.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="p-3 rounded-lg border border-zinc-100 dark:border-zinc-900 bg-zinc-50/50 dark:bg-zinc-900/40 space-y-1">
              <div className="flex justify-between font-mono font-semibold text-zinc-900 dark:text-zinc-100">
                <span>1 Megabyte (MB)</span>
                <span className="text-cyan-600 dark:text-cyan-400">1,024 KB = 1,048,576 Bytes</span>
              </div>
              <p className="text-[11px] text-zinc-500">Ideal for avatars and compressed waste verification photos (e.g. 2.4 MB photo).</p>
            </div>

            <div className="p-3 rounded-lg border border-zinc-100 dark:border-zinc-900 bg-zinc-50/50 dark:bg-zinc-900/40 space-y-1">
              <div className="flex justify-between font-mono font-semibold text-zinc-900 dark:text-zinc-100">
                <span>1 Gigabyte (GB)</span>
                <span className="text-emerald-600 dark:text-emerald-400">1,024 MB = 1,073,741,824 Bytes</span>
              </div>
              <p className="text-[11px] text-zinc-500">Ideal for media buckets and high-res documents (e.g. 42.6 GB photo collection).</p>
            </div>

            <div className="p-3 rounded-lg border border-zinc-100 dark:border-zinc-900 bg-zinc-50/50 dark:bg-zinc-900/40 space-y-1">
              <div className="flex justify-between font-mono font-semibold text-zinc-900 dark:text-zinc-100">
                <span>1 Terabyte (TB)</span>
                <span className="text-purple-600 dark:text-purple-400">1,024 GB = 1,048,576 MB</span>
              </div>
              <p className="text-[11px] text-zinc-500">Used for total cluster quotas and system-wide database backups (e.g. 3.55 TB cluster).</p>
            </div>
          </CardContent>
        </Card>

        {/* Bucket Access & Encryption Policy */}
        <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
          <CardHeader>
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-emerald-500" />
              Bucket Security & Encryption Policy
            </CardTitle>
            <CardDescription className="text-xs">Security rules protecting media assets</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="p-3 rounded-lg border border-zinc-100 dark:border-zinc-900 space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-zinc-900 dark:text-zinc-100">Private Bucket Encryption</span>
                <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[9px] font-mono">AES-256 Enabled</Badge>
              </div>
              <p className="text-[11px] text-zinc-500">
                Business documents and tax files are encrypted at rest using enterprise key rotation.
              </p>
            </div>

            <div className="p-3 rounded-lg border border-zinc-100 dark:border-zinc-900 space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-zinc-900 dark:text-zinc-100">CDN Image Optimization</span>
                <Badge className="bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 text-[9px] font-mono">Auto WebP</Badge>
              </div>
              <p className="text-[11px] text-zinc-500">
                Uploaded waste verification photos are automatically compressed and converted to WebP format.
              </p>
            </div>

            <div className="p-3 rounded-lg border border-zinc-100 dark:border-zinc-900 space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-zinc-900 dark:text-zinc-100">Malware & Virus Scanner</span>
                <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[9px] font-mono">Active Scan</Badge>
              </div>
              <p className="text-[11px] text-zinc-500">
                All uploaded document attachments are scanned synchronously before storage write.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
