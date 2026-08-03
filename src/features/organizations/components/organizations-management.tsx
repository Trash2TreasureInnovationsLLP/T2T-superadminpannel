"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Globe, Plus, MoreHorizontal, Ban, CheckCircle2, Trash2 } from "lucide-react";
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

export function OrganizationsManagement() {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [formData, setFormData] = useState({ name: "", code: "", description: "" });

  const { data: organizations = [], isLoading } = useQuery({
    queryKey: ["organizations-list"],
    queryFn: async () => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("organizations")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      const supabase = createClient();
      const { error } = await supabase.from("organizations").insert({
        name: formData.name,
        code: formData.code.toLowerCase().replace(/\s+/g, "-"),
        description: formData.description,
        status: "active",
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["organizations-list"] });
      setIsCreateOpen(false);
      setFormData({ name: "", code: "", description: "" });
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: "active" | "suspended" }) => {
      const supabase = createClient();
      const { error } = await supabase.from("organizations").update({ status }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["organizations-list"] }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const supabase = createClient();
      const { error } = await supabase.from("organizations").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["organizations-list"] }),
  });

  const bulkMutation = useMutation({
    mutationFn: async ({ action }: { action: "activate" | "suspend" | "delete" }) => {
      const supabase = createClient();
      if (selectedIds.length === 0) return;

      if (action === "delete") {
        await supabase.from("organizations").delete().in("id", selectedIds);
      } else {
        const targetStatus = action === "activate" ? "active" : "suspended";
        await supabase.from("organizations").update({ status: targetStatus }).in("id", selectedIds);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["organizations-list"] });
      setSelectedIds([]);
    },
  });

  const filteredOrgs = organizations.filter((org: any) => {
    const matchesSearch =
      org.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      org.code?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || org.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(filteredOrgs.map((o: any) => o.id));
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
    exportToCSV(filteredOrgs, "organizations_export", [
      { key: "name", header: "Organization Name" },
      { key: "code", header: "Code" },
      { key: "description", header: "Description" },
      { key: "status", header: "Status" },
      { key: "created_at", header: "Created At" },
    ]);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
            <Globe className="h-5 w-5 text-blue-500" />
            Global Organization Management
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Create, suspend, monitor resource limits, assign admins, and manage subscription plans.
          </p>
        </div>
        <Button onClick={() => setIsCreateOpen(true)} size="sm" className="gap-1.5 text-xs bg-zinc-900 dark:bg-zinc-50">
          <Plus className="h-3.5 w-3.5" />
          Create Organization
        </Button>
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
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : filteredOrgs.length === 0 ? (
            <div className="p-8 text-center text-xs text-zinc-500">
              No organizations found matching parameters.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/50 text-zinc-500 font-medium">
                  <tr>
                    <th className="p-3 w-10">
                      <Checkbox
                        checked={selectedIds.length === filteredOrgs.length && filteredOrgs.length > 0}
                        onCheckedChange={(c: boolean) => handleSelectAll(c)}
                      />
                    </th>
                    <th className="p-3">Organization Name</th>
                    <th className="p-3">Code</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Created Date</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                  {filteredOrgs.map((org: any) => (
                    <tr key={org.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/30 transition-colors">
                      <td className="p-3">
                        <Checkbox
                          checked={selectedIds.includes(org.id)}
                          onCheckedChange={(checked: boolean) => handleSelectOne(org.id, checked)}
                        />
                      </td>
                      <td className="p-3 font-semibold text-zinc-900 dark:text-zinc-100">{org.name}</td>
                      <td className="p-3 font-mono text-[11px] text-zinc-500">{org.code || "N/A"}</td>
                      <td className="p-3">
                        <Badge
                          variant="outline"
                          className={
                            org.status === "active"
                              ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/30 capitalize"
                              : "bg-red-500/10 text-red-500 border-red-500/30 capitalize"
                          }
                        >
                          {org.status}
                        </Badge>
                      </td>
                      <td className="p-3 text-zinc-400 font-mono text-[11px]">{formatDate(org.created_at)}</td>
                      <td className="p-3 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            {org.status === "active" ? (
                              <DropdownMenuItem
                                onClick={() => updateStatusMutation.mutate({ id: org.id, status: "suspended" })}
                                className="text-xs text-amber-600"
                              >
                                <Ban className="h-3.5 w-3.5 mr-2" />
                                Suspend Org
                              </DropdownMenuItem>
                            ) : (
                              <DropdownMenuItem
                                onClick={() => updateStatusMutation.mutate({ id: org.id, status: "active" })}
                                className="text-xs text-emerald-600"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5 mr-2" />
                                Activate Org
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem
                              onClick={() => deleteMutation.mutate(org.id)}
                              className="text-xs text-red-600"
                            >
                              <Trash2 className="h-3.5 w-3.5 mr-2" />
                              Delete Org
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
            <DialogTitle className="text-sm font-semibold">Create New Organization</DialogTitle>
            <DialogDescription className="text-xs">Add an enterprise organization workspace to the platform.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2 text-xs">
            <div className="space-y-1">
              <label className="font-medium text-zinc-700 dark:text-zinc-300">Organization Name</label>
              <Input
                placeholder="Acme Global Inc."
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="h-8 text-xs"
              />
            </div>
            <div className="space-y-1">
              <label className="font-medium text-zinc-700 dark:text-zinc-300">Organization Code</label>
              <Input
                placeholder="acme-global"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                className="h-8 text-xs font-mono"
              />
            </div>
            <div className="space-y-1">
              <label className="font-medium text-zinc-700 dark:text-zinc-300">Description</label>
              <Input
                placeholder="Enterprise recycling enterprise account"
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
              disabled={!formData.name || createMutation.isPending}
              className="text-xs bg-zinc-900 dark:bg-zinc-50"
            >
              {createMutation.isPending ? "Creating..." : "Save Organization"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
