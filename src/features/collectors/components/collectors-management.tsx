"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Truck, Plus, MoreHorizontal, Ban, CheckCircle2, Trash2 } from "lucide-react";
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
import { formatDate, formatNumber } from "@/lib/utils";

export function CollectorsManagement() {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    vehicle_type: "Truck",
    vehicle_number: "",
  });

  const { data: collectors = [], isLoading } = useQuery({
    queryKey: ["collectors-list"],
    queryFn: async () => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("collectors")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      const supabase = createClient();
      const { error } = await supabase.from("collectors").insert({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        vehicle_type: formData.vehicle_type,
        vehicle_number: formData.vehicle_number,
        status: "active",
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["collectors-list"] });
      setIsCreateOpen(false);
      setFormData({ name: "", email: "", phone: "", vehicle_type: "Truck", vehicle_number: "" });
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: "active" | "suspended" }) => {
      const supabase = createClient();
      const { error } = await supabase.from("collectors").update({ status }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["collectors-list"] }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const supabase = createClient();
      const { error } = await supabase.from("collectors").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["collectors-list"] }),
  });

  const bulkMutation = useMutation({
    mutationFn: async ({ action }: { action: "activate" | "suspend" | "delete" }) => {
      const supabase = createClient();
      if (selectedIds.length === 0) return;

      if (action === "delete") {
        await supabase.from("collectors").delete().in("id", selectedIds);
      } else {
        const targetStatus = action === "activate" ? "active" : "suspended";
        await supabase.from("collectors").update({ status: targetStatus }).in("id", selectedIds);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["collectors-list"] });
      setSelectedIds([]);
    },
  });

  const filteredCollectors = collectors.filter((c: any) => {
    const matchesSearch =
      c.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.vehicle_number?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(filteredCollectors.map((c: any) => c.id));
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
    exportToCSV(filteredCollectors, "collectors_export", [
      { key: "name", header: "Collector Name" },
      { key: "email", header: "Email" },
      { key: "phone", header: "Phone" },
      { key: "vehicle_type", header: "Vehicle Type" },
      { key: "vehicle_number", header: "Vehicle Number" },
      { key: "total_pickups", header: "Total Pickups" },
      { key: "total_waste_collected_kg", header: "Tonnage (kg)" },
      { key: "status", header: "Status" },
      { key: "created_at", header: "Created At" },
    ]);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
            <Truck className="h-5 w-5 text-emerald-500" />
            Waste Collector Fleet Management
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Monitor pickup personnel, vehicle fleet tracking, assigned zones, and total collected tonnage.
          </p>
        </div>
        <Button onClick={() => setIsCreateOpen(true)} size="sm" className="gap-1.5 text-xs bg-zinc-900 dark:bg-zinc-50">
          <Plus className="h-3.5 w-3.5" />
          Add Collector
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
          ) : filteredCollectors.length === 0 ? (
            <div className="p-8 text-center text-xs text-zinc-500">
              No waste collectors found matching parameters.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/50 text-zinc-500 font-medium">
                  <tr>
                    <th className="p-3 w-10">
                      <Checkbox
                        checked={selectedIds.length === filteredCollectors.length && filteredCollectors.length > 0}
                        onCheckedChange={(c: boolean) => handleSelectAll(c)}
                      />
                    </th>
                    <th className="p-3">Collector Name</th>
                    <th className="p-3">Contact</th>
                    <th className="p-3">Vehicle Details</th>
                    <th className="p-3">Total Pickups</th>
                    <th className="p-3">Tonnage</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                  {filteredCollectors.map((c: any) => (
                    <tr key={c.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/30 transition-colors">
                      <td className="p-3">
                        <Checkbox
                          checked={selectedIds.includes(c.id)}
                          onCheckedChange={(checked: boolean) => handleSelectOne(c.id, checked)}
                        />
                      </td>
                      <td className="p-3 font-semibold text-zinc-900 dark:text-zinc-100">{c.name}</td>
                      <td className="p-3">
                        <div className="space-y-0.5">
                          <p className="font-mono text-[11px] text-zinc-600 dark:text-zinc-400">{c.email}</p>
                          <p className="text-[10px] text-zinc-400">{c.phone || "No phone"}</p>
                        </div>
                      </td>
                      <td className="p-3">
                        <Badge variant="outline" className="font-mono text-[10px]">
                          {c.vehicle_type}: {c.vehicle_number || "Unassigned"}
                        </Badge>
                      </td>
                      <td className="p-3 font-mono font-bold">{formatNumber(c.total_pickups || 0)}</td>
                      <td className="p-3 font-mono font-bold text-emerald-600 dark:text-emerald-400">
                        {formatNumber(c.total_waste_collected_kg || 0)} kg
                      </td>
                      <td className="p-3">
                        <Badge
                          variant="outline"
                          className={
                            c.status === "active"
                              ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/30 capitalize"
                              : "bg-red-500/10 text-red-500 border-red-500/30 capitalize"
                          }
                        >
                          {c.status}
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
                            {c.status === "active" ? (
                              <DropdownMenuItem
                                onClick={() => updateStatusMutation.mutate({ id: c.id, status: "suspended" })}
                                className="text-xs text-amber-600"
                              >
                                <Ban className="h-3.5 w-3.5 mr-2" />
                                Suspend Collector
                              </DropdownMenuItem>
                            ) : (
                              <DropdownMenuItem
                                onClick={() => updateStatusMutation.mutate({ id: c.id, status: "active" })}
                                className="text-xs text-emerald-600"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5 mr-2" />
                                Activate Collector
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem
                              onClick={() => deleteMutation.mutate(c.id)}
                              className="text-xs text-red-600"
                            >
                              <Trash2 className="h-3.5 w-3.5 mr-2" />
                              Delete Record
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
            <DialogTitle className="text-sm font-semibold">Add Waste Collector</DialogTitle>
            <DialogDescription className="text-xs">Register new collector personnel to the fleet.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2 text-xs">
            <div className="space-y-1">
              <label className="font-medium text-zinc-700 dark:text-zinc-300">Collector Full Name</label>
              <Input
                placeholder="John Doe"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="h-8 text-xs"
              />
            </div>
            <div className="space-y-1">
              <label className="font-medium text-zinc-700 dark:text-zinc-300">Email Address</label>
              <Input
                placeholder="john.collector@t2t.org"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="h-8 text-xs font-mono"
              />
            </div>
            <div className="space-y-1">
              <label className="font-medium text-zinc-700 dark:text-zinc-300">Phone Number</label>
              <Input
                placeholder="+1 (555) 019-2834"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="h-8 text-xs font-mono"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="font-medium text-zinc-700 dark:text-zinc-300">Vehicle Type</label>
                <Input
                  placeholder="Truck / Van"
                  value={formData.vehicle_type}
                  onChange={(e) => setFormData({ ...formData, vehicle_type: e.target.value })}
                  className="h-8 text-xs"
                />
              </div>
              <div className="space-y-1">
                <label className="font-medium text-zinc-700 dark:text-zinc-300">License Plate</label>
                <Input
                  placeholder="ABC-1234"
                  value={formData.vehicle_number}
                  onChange={(e) => setFormData({ ...formData, vehicle_number: e.target.value })}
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
              disabled={!formData.name || !formData.email || createMutation.isPending}
              className="text-xs bg-zinc-900 dark:bg-zinc-50"
            >
              {createMutation.isPending ? "Saving..." : "Save Collector"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
