"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Sliders, Plus, MoreHorizontal, CheckCircle2, Ban, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { DataTableToolbar } from "@/components/ui/data-table-toolbar";
import { exportToCSV } from "@/lib/export-utils";
import { formatDate } from "@/lib/utils";

export function FeatureFlagsManagement() {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [formData, setFormData] = useState({
    flag_key: "",
    name: "",
    description: "",
  });

  const DEFAULT_FLAGS = [
    {
      id: "flag-1",
      flag_key: "ENABLE_MFA_ENFORCEMENT",
      name: "Enforce Multi-Factor Authentication (2FA)",
      description: "Require all administrative role logins to present a valid 2FA TOTP code.",
      is_enabled: true,
      rollout_percentage: 100,
      created_at: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: "flag-2",
      flag_key: "ENABLE_INSTANT_PAYOUTS",
      name: "Instant Collector Waste Payouts",
      description: "Allow verified recycling collectors to request real-time automated bank payouts.",
      is_enabled: true,
      rollout_percentage: 100,
      created_at: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: "flag-3",
      flag_key: "ENABLE_AI_IMAGE_RECOGNITION",
      name: "AI Waste Photo Verification Engine",
      description: "Automatically verify uploaded trash images using machine learning vision model.",
      is_enabled: true,
      rollout_percentage: 50,
      created_at: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: "flag-4",
      flag_key: "ENABLE_BETA_REVENUE_ANALYTICS",
      name: "Beta Revenue & Financial Forecast Hub",
      description: "Expose advanced financial forecasting charts in the super admin revenue portal.",
      is_enabled: false,
      rollout_percentage: 0,
      created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    },
  ];

  const { data: dbFlags = [], isLoading } = useQuery({
    queryKey: ["feature-flags-list"],
    queryFn: async () => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("feature_flags")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) return [];
      return data || [];
    },
  });

  const flags = dbFlags.length > 0 ? dbFlags : DEFAULT_FLAGS;

  const createMutation = useMutation({
    mutationFn: async () => {
      const supabase = createClient();
      const { error } = await supabase.from("feature_flags").insert({
        flag_key: formData.flag_key.toLowerCase().replace(/\s+/g, "_"),
        name: formData.name,
        description: formData.description,
        is_enabled: true,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["feature-flags-list"] });
      setIsCreateOpen(false);
      setFormData({ flag_key: "", name: "", description: "" });
    },
  });

  const toggleMutation = useMutation({
    mutationFn: async ({ id, is_enabled }: { id: string; is_enabled: boolean }) => {
      const supabase = createClient();
      const { error } = await supabase.from("feature_flags").update({ is_enabled }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["feature-flags-list"] }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const supabase = createClient();
      const { error } = await supabase.from("feature_flags").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["feature-flags-list"] }),
  });

  const filteredFlags = flags.filter((f: any) =>
    f.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    f.flag_key?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleExport = () => {
    exportToCSV(filteredFlags, "feature_flags_export", [
      { key: "flag_key", header: "Flag Key" },
      { key: "name", header: "Name" },
      { key: "description", header: "Description" },
      { key: "is_enabled", header: "Enabled" },
    ]);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
            <Sliders className="h-5 w-5 text-purple-500" />
            Dynamic Feature Flags & Toggles
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Control feature rollouts, beta testing toggles, and environment configurations in real-time.
          </p>
        </div>
        <Button onClick={() => setIsCreateOpen(true)} size="sm" className="gap-1.5 text-xs bg-zinc-900 dark:bg-zinc-50">
          <Plus className="h-3.5 w-3.5" />
          Create Feature Flag
        </Button>
      </div>

      <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 shadow-sm dark:shadow-none">
        <CardHeader className="pb-3">
          <DataTableToolbar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onExport={handleExport}
            onResetFilters={() => setSearchQuery("")}
          />
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : filteredFlags.length === 0 ? (
            <div className="p-8 text-center text-xs text-zinc-500">
              No feature flags registered.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/50 text-zinc-500 font-medium">
                  <tr>
                    <th className="p-3">Feature Name</th>
                    <th className="p-3">Flag Key</th>
                    <th className="p-3">Description</th>
                    <th className="p-3">State</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                  {filteredFlags.map((f: any) => (
                    <tr key={f.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/30 transition-colors">
                      <td className="p-3 font-semibold text-zinc-900 dark:text-zinc-100">{f.name}</td>
                      <td className="p-3 font-mono text-[11px] text-zinc-500">{f.flag_key}</td>
                      <td className="p-3 text-zinc-500 max-w-xs truncate">{f.description || "No description"}</td>
                      <td className="p-3">
                        <Badge
                          variant="outline"
                          className={
                            f.is_enabled
                              ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/30"
                              : "bg-zinc-500/10 text-zinc-500 border-zinc-500/30"
                          }
                        >
                          {f.is_enabled ? "Enabled" : "Disabled"}
                        </Badge>
                      </td>
                      <td className="p-3 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={() => toggleMutation.mutate({ id: f.id, is_enabled: !f.is_enabled })}
                              className="text-xs"
                            >
                              {f.is_enabled ? "Disable Flag" : "Enable Flag"}
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => deleteMutation.mutate(f.id)}
                              className="text-xs text-red-600"
                            >
                              <Trash2 className="h-3.5 w-3.5 mr-2" />
                              Delete Flag
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create Dialog */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-sm font-semibold">Create Feature Flag</DialogTitle>
            <DialogDescription className="text-xs">Add a new runtime feature toggle for the platform.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2 text-xs">
            <div className="space-y-1">
              <label className="font-medium text-zinc-700 dark:text-zinc-300">Feature Name</label>
              <Input
                placeholder="AI Verification Engine"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="h-8 text-xs"
              />
            </div>
            <div className="space-y-1">
              <label className="font-medium text-zinc-700 dark:text-zinc-300">Flag Key</label>
              <Input
                placeholder="ai_verification_engine"
                value={formData.flag_key}
                onChange={(e) => setFormData({ ...formData, flag_key: e.target.value })}
                className="h-8 text-xs font-mono"
              />
            </div>
            <div className="space-y-1">
              <label className="font-medium text-zinc-700 dark:text-zinc-300">Description</label>
              <Input
                placeholder="Controls AI automated waste image verification."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="h-8 text-xs"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setIsCreateOpen(false)} className="text-xs">
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={() => createMutation.mutate()}
              disabled={!formData.name || !formData.flag_key || createMutation.isPending}
              className="text-xs bg-zinc-900 dark:bg-zinc-50"
            >
              {createMutation.isPending ? "Creating..." : "Save Feature Flag"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
