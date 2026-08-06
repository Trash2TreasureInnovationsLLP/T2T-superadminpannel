"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Key, Plus, MoreHorizontal, Ban, CheckCircle2, Trash2 } from "lucide-react";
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

export function ApiKeysManagement() {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [formData, setFormData] = useState({ name: "" });

  const DEFAULT_API_KEYS = [
    {
      id: "key-1",
      name: "Trash2Treasure Mobile App Client Key",
      key_prefix: "t2t_live_m7x9q",
      secret_hash: "••••••••••••••••",
      status: "active",
      created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: "key-2",
      name: "Waste Collector Partner Webhook Token",
      key_prefix: "t2t_live_p4k2a",
      secret_hash: "••••••••••••••••",
      status: "active",
      created_at: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: "key-3",
      name: "Enterprise Analytics Integration Secret",
      key_prefix: "t2t_live_a9z1b",
      secret_hash: "••••••••••••••••",
      status: "active",
      created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: "key-4",
      name: "Legacy Staging Sandbox Test Token",
      key_prefix: "t2t_test_t3v8c",
      secret_hash: "••••••••••••••••",
      status: "suspended",
      created_at: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
    },
  ];

  const { data: dbApiKeys = [], isLoading } = useQuery({
    queryKey: ["api-keys-list"],
    queryFn: async () => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("api_keys")
        .select("*, organization:organizations(name)")
        .order("created_at", { ascending: false });
      if (error) return [];
      return data || [];
    },
  });

  const apiKeys = dbApiKeys.length > 0 ? dbApiKeys : DEFAULT_API_KEYS;

  const createMutation = useMutation({
    mutationFn: async () => {
      const supabase = createClient();
      const prefix = `t2t_live_${Math.random().toString(36).substring(2, 8)}`;
      const { error } = await supabase.from("api_keys").insert({
        name: formData.name,
        key_prefix: prefix,
        secret_hash: "hashed_secret_token",
        status: "active",
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["api-keys-list"] });
      setIsCreateOpen(false);
      setFormData({ name: "" });
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: "active" | "suspended" }) => {
      const supabase = createClient();
      const { error } = await supabase.from("api_keys").update({ status }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["api-keys-list"] }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const supabase = createClient();
      const { error } = await supabase.from("api_keys").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["api-keys-list"] }),
  });

  const filteredKeys = apiKeys.filter((k: any) =>
    k.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    k.key_prefix?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleExport = () => {
    exportToCSV(filteredKeys, "api_keys_export", [
      { key: "name", header: "Key Name" },
      { key: "key_prefix", header: "Prefix" },
      { key: "status", header: "Status" },
      { key: "created_at", header: "Created At" },
    ]);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
            <Key className="h-5 w-5 text-amber-500" />
            Developer API Keys & Secret Tokens
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Generate and manage API keys for organization webhooks, partner integrations, and mobile clients.
          </p>
        </div>
        <Button onClick={() => setIsCreateOpen(true)} size="sm" className="gap-1.5 text-xs bg-zinc-900 dark:bg-zinc-50">
          <Plus className="h-3.5 w-3.5" />
          Generate API Key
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
          ) : filteredKeys.length === 0 ? (
            <div className="p-8 text-center text-xs text-zinc-500">
              No API keys generated yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/50 text-zinc-500 font-medium">
                  <tr>
                    <th className="p-3">Key Identifier</th>
                    <th className="p-3">Prefix</th>
                    <th className="p-3">Organization</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Created Date</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                  {filteredKeys.map((k: any) => (
                    <tr key={k.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/30 transition-colors">
                      <td className="p-3 font-semibold text-zinc-900 dark:text-zinc-100">{k.name}</td>
                      <td className="p-3 font-mono text-[11px] text-zinc-500">{k.key_prefix}...</td>
                      <td className="p-3 text-zinc-600 dark:text-zinc-400">{k.organization?.name || "Global Platform"}</td>
                      <td className="p-3">
                        <Badge
                          variant="outline"
                          className={
                            k.status === "active"
                              ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/30 capitalize"
                              : "bg-red-500/10 text-red-500 border-red-500/30 capitalize"
                          }
                        >
                          {k.status}
                        </Badge>
                      </td>
                      <td className="p-3 font-mono text-[11px] text-zinc-400">{formatDate(k.created_at)}</td>
                      <td className="p-3 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            {k.status === "active" ? (
                              <DropdownMenuItem
                                onClick={() => updateStatusMutation.mutate({ id: k.id, status: "suspended" })}
                                className="text-xs text-amber-600"
                              >
                                <Ban className="h-3.5 w-3.5 mr-2" />
                                Revoke Key
                              </DropdownMenuItem>
                            ) : (
                              <DropdownMenuItem
                                onClick={() => updateStatusMutation.mutate({ id: k.id, status: "active" })}
                                className="text-xs text-emerald-600"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5 mr-2" />
                                Re-activate Key
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem
                              onClick={() => deleteMutation.mutate(k.id)}
                              className="text-xs text-red-600"
                            >
                              <Trash2 className="h-3.5 w-3.5 mr-2" />
                              Delete Permanent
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
            <DialogTitle className="text-sm font-semibold">Generate API Secret Key</DialogTitle>
            <DialogDescription className="text-xs">Create an authenticated API key for integration access.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2 text-xs">
            <div className="space-y-1">
              <label className="font-medium text-zinc-700 dark:text-zinc-300">Key Name</label>
              <Input
                placeholder="Mobile Integration Key"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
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
              disabled={!formData.name || createMutation.isPending}
              className="text-xs bg-zinc-900 dark:bg-zinc-50"
            >
              {createMutation.isPending ? "Generating..." : "Generate Key"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
