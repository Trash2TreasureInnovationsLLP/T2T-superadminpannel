"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { CreditCard, MoreHorizontal, Ban, CheckCircle2, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DataTableToolbar } from "@/components/ui/data-table-toolbar";
import { exportToCSV } from "@/lib/export-utils";
import { formatCurrency, formatDate } from "@/lib/utils";

export function SubscriptionsManagement() {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const { data: subscriptions = [], isLoading } = useQuery({
    queryKey: ["subscriptions-list"],
    queryFn: async () => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("subscriptions")
        .select("*, plan:plans(name, code, price), organization:organizations(name), business:businesses(company_name)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: "active" | "suspended" }) => {
      const supabase = createClient();
      const { error } = await supabase.from("subscriptions").update({ status }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["subscriptions-list"] }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const supabase = createClient();
      const { error } = await supabase.from("subscriptions").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["subscriptions-list"] }),
  });

  const bulkMutation = useMutation({
    mutationFn: async ({ action }: { action: "activate" | "suspend" | "delete" }) => {
      const supabase = createClient();
      if (selectedIds.length === 0) return;

      if (action === "delete") {
        await supabase.from("subscriptions").delete().in("id", selectedIds);
      } else {
        const targetStatus = action === "activate" ? "active" : "suspended";
        await supabase.from("subscriptions").update({ status: targetStatus }).in("id", selectedIds);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["subscriptions-list"] });
      setSelectedIds([]);
    },
  });

  const filteredSubscriptions = subscriptions.filter((sub: any) => {
    const orgName = sub.organization?.name || sub.business?.company_name || "";
    const planName = sub.plan?.name || "";
    const matchesSearch =
      orgName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      planName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || sub.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(filteredSubscriptions.map((s: any) => s.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedIds((prev) => [...prev, id]);
    } else {
      setSelectedIds((prev) => prev.filter((item) => item !== id));
    }
  };

  const handleExport = () => {
    exportToCSV(filteredSubscriptions, "subscriptions_export", [
      { key: "id", header: "Subscription ID" },
      { key: "amount", header: "Amount ($)" },
      { key: "status", header: "Status" },
      { key: "current_period_end", header: "Renewal Date" },
      { key: "created_at", header: "Created At" },
    ]);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-emerald-500" />
            Global Subscriptions Ledger
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Monitor active platform subscriptions, renewal dates, recurring billing, and account upgrades.
          </p>
        </div>
      </div>

      <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 shadow-sm dark:shadow-none">
        <CardHeader className="pb-3">
          <DataTableToolbar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            selectedCount={selectedIds.length}
            onBulkAction={(action) => bulkMutation.mutate({ action })}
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
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : filteredSubscriptions.length === 0 ? (
            <div className="p-8 text-center text-xs text-zinc-500">
              No active subscriptions recorded.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/50 text-zinc-500 font-medium">
                  <tr>
                    <th className="p-3 w-10">
                      <Checkbox
                        checked={selectedIds.length === filteredSubscriptions.length && filteredSubscriptions.length > 0}
                        onCheckedChange={(c: boolean) => handleSelectAll(c)}
                      />
                    </th>
                    <th className="p-3">Subscriber Entity</th>
                    <th className="p-3">Plan Tier</th>
                    <th className="p-3">Billing Amount</th>
                    <th className="p-3">Current Period End</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                  {filteredSubscriptions.map((sub: any) => (
                    <tr key={sub.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/30 transition-colors">
                      <td className="p-3">
                        <Checkbox
                          checked={selectedIds.includes(sub.id)}
                          onCheckedChange={(checked: boolean) => handleSelectOne(sub.id, checked)}
                        />
                      </td>
                      <td className="p-3 font-semibold text-zinc-900 dark:text-zinc-100">
                        {sub.organization?.name || sub.business?.company_name || "Direct Business Account"}
                      </td>
                      <td className="p-3">
                        <Badge variant="outline" className="font-mono text-[10px]">
                          {sub.plan?.name || "Standard Tier"}
                        </Badge>
                      </td>
                      <td className="p-3 font-mono font-bold text-zinc-900 dark:text-zinc-50">
                        {formatCurrency(sub.amount || sub.plan?.price || 0)}
                      </td>
                      <td className="p-3 font-mono text-[11px] text-zinc-500">
                        {formatDate(sub.current_period_end)}
                      </td>
                      <td className="p-3">
                        <Badge
                          variant="outline"
                          className={
                            sub.status === "active"
                              ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/30 capitalize"
                              : "bg-red-500/10 text-red-500 border-red-500/30 capitalize"
                          }
                        >
                          {sub.status}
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
                            {sub.status === "active" ? (
                              <DropdownMenuItem
                                onClick={() => updateStatusMutation.mutate({ id: sub.id, status: "suspended" })}
                                className="text-xs text-amber-600"
                              >
                                <Ban className="h-3.5 w-3.5 mr-2" />
                                Suspend Subscription
                              </DropdownMenuItem>
                            ) : (
                              <DropdownMenuItem
                                onClick={() => updateStatusMutation.mutate({ id: sub.id, status: "active" })}
                                className="text-xs text-emerald-600"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5 mr-2" />
                                Reactivate
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem
                              onClick={() => deleteMutation.mutate(sub.id)}
                              className="text-xs text-red-600"
                            >
                              <Trash2 className="h-3.5 w-3.5 mr-2" />
                              Cancel & Delete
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
    </div>
  );
}
