"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Layers, Plus, MoreHorizontal, CheckCircle2, Ban, Trash2 } from "lucide-react";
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
import { formatCurrency, formatDate } from "@/lib/utils";

export function PlansManagement() {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    code: "",
    price: 49,
    max_users: 10,
    max_businesses: 5,
    max_storage_gb: 50,
  });

  const { data: plans = [], isLoading } = useQuery({
    queryKey: ["plans-list"],
    queryFn: async () => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("plans")
        .select("*")
        .order("price", { ascending: true });
      if (error) throw error;
      return data || [];
    },
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      const supabase = createClient();
      const { error } = await supabase.from("plans").insert({
        name: formData.name,
        code: formData.code.toLowerCase().replace(/\s+/g, "-"),
        price: Number(formData.price),
        max_users: Number(formData.max_users),
        max_businesses: Number(formData.max_businesses),
        max_storage_gb: Number(formData.max_storage_gb),
        status: "active",
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["plans-list"] });
      setIsCreateOpen(false);
      setFormData({ name: "", code: "", price: 49, max_users: 10, max_businesses: 5, max_storage_gb: 50 });
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: "active" | "suspended" }) => {
      const supabase = createClient();
      const { error } = await supabase.from("plans").update({ status }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["plans-list"] }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const supabase = createClient();
      const { error } = await supabase.from("plans").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["plans-list"] }),
  });

  const filteredPlans = plans.filter((p: any) => {
    const matchesSearch =
      p.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.code?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleExport = () => {
    exportToCSV(filteredPlans, "plans_export", [
      { key: "name", header: "Plan Name" },
      { key: "code", header: "Code" },
      { key: "price", header: "Price ($)" },
      { key: "max_users", header: "Max Users" },
      { key: "max_businesses", header: "Max Businesses" },
      { key: "max_storage_gb", header: "Storage (GB)" },
      { key: "status", header: "Status" },
    ]);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
            <Layers className="h-5 w-5 text-indigo-500" />
            SaaS Subscriptions & Tiered Plans
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Define pricing tiers, user limits, business thresholds, and storage quotas for organizations.
          </p>
        </div>
        <Button onClick={() => setIsCreateOpen(true)} size="sm" className="gap-1.5 text-xs bg-zinc-900 dark:bg-zinc-50">
          <Plus className="h-3.5 w-3.5" />
          Create New Plan
        </Button>
      </div>

      <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 shadow-sm dark:shadow-none">
        <CardHeader className="pb-3">
          <DataTableToolbar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            onExport={handleExport}
            onResetFilters={() => {
              setSearchQuery("");
              setStatusFilter("all");
            }}
          />
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : filteredPlans.length === 0 ? (
            <div className="p-8 text-center text-xs text-zinc-500">
              No SaaS plans configured.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/50 text-zinc-500 font-medium">
                  <tr>
                    <th className="p-3">Plan Name</th>
                    <th className="p-3">Code</th>
                    <th className="p-3">Monthly Price</th>
                    <th className="p-3">Limits (Users / Orgs / Storage)</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                  {filteredPlans.map((p: any) => (
                    <tr key={p.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/30 transition-colors">
                      <td className="p-3 font-semibold text-zinc-900 dark:text-zinc-100">{p.name}</td>
                      <td className="p-3 font-mono text-[11px] text-zinc-500">{p.code}</td>
                      <td className="p-3 font-mono font-bold text-zinc-900 dark:text-zinc-50">
                        {formatCurrency(p.price)} / mo
                      </td>
                      <td className="p-3 font-mono text-[11px] text-zinc-600 dark:text-zinc-400">
                        {p.max_users} users • {p.max_businesses} orgs • {p.max_storage_gb} GB
                      </td>
                      <td className="p-3">
                        <Badge
                          variant="outline"
                          className={
                            p.status === "active"
                              ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/30 capitalize"
                              : "bg-red-500/10 text-red-500 border-red-500/30 capitalize"
                          }
                        >
                          {p.status}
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
                            {p.status === "active" ? (
                              <DropdownMenuItem
                                onClick={() => updateStatusMutation.mutate({ id: p.id, status: "suspended" })}
                                className="text-xs text-amber-600"
                              >
                                <Ban className="h-3.5 w-3.5 mr-2" />
                                Disable Tier
                              </DropdownMenuItem>
                            ) : (
                              <DropdownMenuItem
                                onClick={() => updateStatusMutation.mutate({ id: p.id, status: "active" })}
                                className="text-xs text-emerald-600"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5 mr-2" />
                                Activate Tier
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem
                              onClick={() => deleteMutation.mutate(p.id)}
                              className="text-xs text-red-600"
                            >
                              <Trash2 className="h-3.5 w-3.5 mr-2" />
                              Delete Plan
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

      {/* Create Modal */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-sm font-semibold">Create SaaS Plan</DialogTitle>
            <DialogDescription className="text-xs">Define limits and pricing tier for organizations.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2 text-xs">
            <div className="space-y-1">
              <label className="font-medium text-zinc-700 dark:text-zinc-300">Plan Title</label>
              <Input
                placeholder="Enterprise Scale"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="h-8 text-xs"
              />
            </div>
            <div className="space-y-1">
              <label className="font-medium text-zinc-700 dark:text-zinc-300">Plan Code</label>
              <Input
                placeholder="enterprise-scale"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                className="h-8 text-xs font-mono"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="font-medium text-zinc-700 dark:text-zinc-300">Monthly Price ($)</label>
                <Input
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                  className="h-8 text-xs font-mono"
                />
              </div>
              <div className="space-y-1">
                <label className="font-medium text-zinc-700 dark:text-zinc-300">Max Users</label>
                <Input
                  type="number"
                  value={formData.max_users}
                  onChange={(e) => setFormData({ ...formData, max_users: Number(e.target.value) })}
                  className="h-8 text-xs font-mono"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="font-medium text-zinc-700 dark:text-zinc-300">Max Businesses</label>
                <Input
                  type="number"
                  value={formData.max_businesses}
                  onChange={(e) => setFormData({ ...formData, max_businesses: Number(e.target.value) })}
                  className="h-8 text-xs font-mono"
                />
              </div>
              <div className="space-y-1">
                <label className="font-medium text-zinc-700 dark:text-zinc-300">Storage (GB)</label>
                <Input
                  type="number"
                  value={formData.max_storage_gb}
                  onChange={(e) => setFormData({ ...formData, max_storage_gb: Number(e.target.value) })}
                  className="h-8 text-xs font-mono"
                />
              </div>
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
              {createMutation.isPending ? "Saving..." : "Save Plan"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
