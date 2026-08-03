"use client";

import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  FolderTree,
  Plus,
  Search,
  Edit,
  Trash2,
  CheckCircle2,
  XCircle,
  FolderPlus,
  Coins,
  Gift,
  Scale,
  MoreVertical,
  RefreshCw,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { logAudit } from "@/lib/audit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { formatCurrency, formatNumber } from "@/lib/utils";

export function CategoriesManagement() {
  const [search, setSearch] = useState("");
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<any>(null);

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    points_per_kg: 10,
    price_per_kg: 0.25,
    description: "",
    status: "active",
  });

  const queryClient = useQueryClient();

  // Fetch Waste Categories
  const { data: categories, isLoading } = useQuery({
    queryKey: ["waste-categories-manage"],
    queryFn: async () => {
      const supabase = createClient();
      const { data, error } = await supabase.from("waste_categories").select("*").order("name");
      if (error) throw error;
      return data || [];
    },
  });

  // Filter Categories
  const filteredCategories = useMemo(() => {
    if (!categories) return [];
    return categories.filter((cat: any) => {
      const name = (cat.name || "").toLowerCase();
      const desc = (cat.description || "").toLowerCase();
      const query = search.toLowerCase();
      return name.includes(query) || desc.includes(query);
    });
  }, [categories, search]);

  // Metric Summaries
  const stats = useMemo(() => {
    if (!categories || categories.length === 0) return { total: 0, active: 0, avgPoints: 0, avgPrice: 0 };
    const active = categories.filter((c: any) => c.status === "active").length;
    const sumPoints = categories.reduce((acc: number, c: any) => acc + (Number(c.points_per_kg) || 0), 0);
    const sumPrice = categories.reduce((acc: number, c: any) => acc + (Number(c.price_per_kg) || 0), 0);

    return {
      total: categories.length,
      active,
      avgPoints: (sumPoints / categories.length).toFixed(1),
      avgPrice: (sumPrice / categories.length).toFixed(2),
    };
  }, [categories]);

  // Create Mutation
  const createMutation = useMutation({
    mutationFn: async () => {
      const supabase = createClient();
      const newCategory = {
        name: formData.name.trim(),
        points_per_kg: Number(formData.points_per_kg) || 0,
        price_per_kg: Number(formData.price_per_kg) || 0,
        description: formData.description.trim() || null,
        status: formData.status,
      };

      const { data, error } = await supabase.from("waste_categories").insert(newCategory).select().single();
      if (error) throw error;

      await logAudit({
        action: "CREATE_WASTE_CATEGORY",
        target_entity: `Created waste category: ${data.name} (${data.points_per_kg} pts/kg, $${data.price_per_kg}/kg)`,
        target_id: data.id,
        payload: { categoryName: data.name, points: data.points_per_kg, price: data.price_per_kg },
      });

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["waste-categories-manage"] });
      setCreateModalOpen(false);
      resetForm();
    },
  });

  // Edit Mutation
  const editMutation = useMutation({
    mutationFn: async () => {
      if (!selectedCategory) return;
      const supabase = createClient();
      const updates = {
        name: formData.name.trim(),
        points_per_kg: Number(formData.points_per_kg) || 0,
        price_per_kg: Number(formData.price_per_kg) || 0,
        description: formData.description.trim() || null,
        status: formData.status,
        updated_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from("waste_categories")
        .update(updates)
        .eq("id", selectedCategory.id)
        .select()
        .single();

      if (error) throw error;

      await logAudit({
        action: "UPDATE_WASTE_CATEGORY",
        target_entity: `Updated waste category: ${data.name} (${data.points_per_kg} pts/kg, ${data.price_per_kg}/kg, status: ${data.status})`,
        target_id: data.id,
        payload: { categoryName: data.name, points: data.points_per_kg, price: data.price_per_kg, status: data.status },
      });

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["waste-categories-manage"] });
      setEditModalOpen(false);
      setSelectedCategory(null);
      resetForm();
    },
  });

  // Delete Mutation
  const deleteMutation = useMutation({
    mutationFn: async () => {
      if (!selectedCategory) return;
      const supabase = createClient();
      const { error } = await supabase.from("waste_categories").delete().eq("id", selectedCategory.id);
      if (error) throw error;

      await logAudit({
        action: "DELETE_WASTE_CATEGORY",
        target_entity: `Deleted waste category: ${selectedCategory.name}`,
        target_id: selectedCategory.id,
        payload: { categoryName: selectedCategory.name },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["waste-categories-manage"] });
      setDeleteModalOpen(false);
      setSelectedCategory(null);
    },
  });

  // Toggle Status Mutation
  const toggleStatusMutation = useMutation({
    mutationFn: async (category: any) => {
      const supabase = createClient();
      const newStatus = category.status === "active" ? "inactive" : "active";
      const { data, error } = await supabase
        .from("waste_categories")
        .update({ status: newStatus, updated_at: new Date().toISOString() })
        .eq("id", category.id)
        .select()
        .single();

      if (error) throw error;

      await logAudit({
        action: "TOGGLE_WASTE_CATEGORY_STATUS",
        target_entity: `Toggled status of ${data.name} to ${newStatus}`,
        target_id: data.id,
        payload: { categoryName: data.name, newStatus },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["waste-categories-manage"] });
    },
  });

  const resetForm = () => {
    setFormData({
      name: "",
      points_per_kg: 10,
      price_per_kg: 0.25,
      description: "",
      status: "active",
    });
  };

  const handleOpenEdit = (category: any) => {
    setSelectedCategory(category);
    setFormData({
      name: category.name || "",
      points_per_kg: category.points_per_kg || 0,
      price_per_kg: category.price_per_kg || 0,
      description: category.description || "",
      status: category.status || "active",
    });
    setEditModalOpen(true);
  };

  const handleOpenDelete = (category: any) => {
    setSelectedCategory(category);
    setDeleteModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
            <FolderTree className="h-5 w-5 text-emerald-500" />
            Waste Category Configuration & Rates
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Configure reward points per kg, platform valuation rates, and active state rules for all recycling waste categories.
          </p>
        </div>
        <Button
          onClick={() => {
            resetForm();
            setCreateModalOpen(true);
          }}
          className="gap-2 bg-zinc-900 dark:bg-zinc-50 dark:text-zinc-950 hover:bg-zinc-800 text-xs font-semibold"
        >
          <Plus className="h-4 w-4" />
          Add Waste Category
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 shadow-sm dark:shadow-none">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">Total Categories</p>
              <p className="text-lg font-bold font-mono text-zinc-900 dark:text-zinc-50">
                {stats.total} Streams
              </p>
            </div>
            <div className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-500">
              <FolderTree className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 shadow-sm dark:shadow-none">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">Active Status</p>
              <p className="text-lg font-bold font-mono text-zinc-900 dark:text-zinc-50">
                {stats.active} / {stats.total} Enabled
              </p>
            </div>
            <div className="p-2.5 rounded-lg bg-cyan-500/10 text-cyan-500">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 shadow-sm dark:shadow-none">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">Avg Reward Rate</p>
              <p className="text-lg font-bold font-mono text-zinc-900 dark:text-zinc-50">
                {stats.avgPoints} pts / kg
              </p>
            </div>
            <div className="p-2.5 rounded-lg bg-amber-500/10 text-amber-500">
              <Gift className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 shadow-sm dark:shadow-none">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">Avg Price Valuation</p>
              <p className="text-lg font-bold font-mono text-zinc-900 dark:text-zinc-50">
                {stats.avgPrice} / kg
              </p>
            </div>
            <div className="p-2.5 rounded-lg bg-purple-500/10 text-purple-500">
              <Coins className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Categories Table Card */}
      <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 shadow-sm dark:shadow-none">
        <CardHeader className="border-b border-zinc-200 dark:border-zinc-800 pb-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <CardTitle className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">Configured Waste Streams</CardTitle>
              <CardDescription className="text-xs">Manage parameters, reward multiplier, and price rates</CardDescription>
            </div>
            <div className="relative w-full md:w-64">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-zinc-400" />
              <Input
                placeholder="Search category name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 h-9 text-xs border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus-visible:ring-emerald-500"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader className="bg-zinc-50/80 dark:bg-zinc-900/60">
              <TableRow className="border-b border-zinc-200 dark:border-zinc-800">
                <TableHead className="font-semibold text-zinc-700 dark:text-zinc-300">Category Name</TableHead>
                <TableHead className="font-semibold text-zinc-700 dark:text-zinc-300">Reward Points / kg</TableHead>
                <TableHead className="font-semibold text-zinc-700 dark:text-zinc-300">Price Valuation / kg</TableHead>
                <TableHead className="font-semibold text-zinc-700 dark:text-zinc-300">Description</TableHead>
                <TableHead className="font-semibold text-zinc-700 dark:text-zinc-300">Status</TableHead>
                <TableHead className="text-right font-semibold text-zinc-700 dark:text-zinc-300">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <TableRow key={i} className="border-b border-zinc-100 dark:border-zinc-800">
                    <TableCell><div className="h-4 w-24 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-16 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-16 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-48 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-12 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-12 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse ml-auto" /></TableCell>
                  </TableRow>
                ))
              ) : filteredCategories && filteredCategories.length > 0 ? (
                filteredCategories.map((cat: any) => (
                  <TableRow key={cat.id} className="border-b border-zinc-100 dark:border-zinc-800/60 hover:bg-zinc-50/80 dark:hover:bg-zinc-900/50 transition-colors">
                    <TableCell className="font-bold text-xs text-zinc-900 dark:text-zinc-100">
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-emerald-500" />
                        {cat.name}
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                      <Badge variant="outline" className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30 font-mono text-[11px]">
                        {cat.points_per_kg} pts / kg
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 font-mono text-[11px]">
                        {formatCurrency(cat.price_per_kg)} / kg
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-zinc-500 dark:text-zinc-400 max-w-xs truncate">
                      {cat.description || "Default waste category rate"}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={`capitalize text-[10px] font-semibold cursor-pointer ${
                          cat.status === "active"
                            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
                            : "bg-zinc-500/10 text-zinc-500 border-zinc-500/30"
                        }`}
                        onClick={() => toggleStatusMutation.mutate(cat)}
                      >
                        {cat.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-500">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel className="text-xs">Category Actions</DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => handleOpenEdit(cat)} className="text-xs gap-2">
                            <Edit className="h-3.5 w-3.5 text-zinc-500" />
                            <span>Edit Category Rates</span>
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => toggleStatusMutation.mutate(cat)} className="text-xs gap-2">
                            <RefreshCw className="h-3.5 w-3.5 text-zinc-500" />
                            <span>Toggle Active State</span>
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => handleOpenDelete(cat)} className="text-xs gap-2 text-red-600 dark:text-red-400">
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Delete Category</span>
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="h-32 text-center text-xs text-zinc-500">
                    No waste categories found matching your filter.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* CREATE CATEGORY MODAL */}
      <Dialog open={createModalOpen} onOpenChange={setCreateModalOpen}>
        <DialogContent className="max-w-md bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100">
          <DialogHeader>
            <DialogTitle className="text-sm font-semibold flex items-center gap-2">
              <FolderPlus className="h-4 w-4 text-emerald-500" />
              Add New Waste Category
            </DialogTitle>
            <DialogDescription className="text-xs text-zinc-500">
              Create a new recyclable category with reward points and valuation pricing per kg.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Category Name</label>
              <Input
                placeholder="e.g. Plastic, Bio-Waste, Textiles"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="h-9 text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Reward Points / kg</label>
                <Input
                  type="number"
                  min="0"
                  step="1"
                  placeholder="10"
                  value={formData.points_per_kg}
                  onChange={(e) => setFormData({ ...formData, points_per_kg: Number(e.target.value) })}
                  className="h-9 text-xs font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Price Valuation ($ / kg)</label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.25"
                  value={formData.price_per_kg}
                  onChange={(e) => setFormData({ ...formData, price_per_kg: Number(e.target.value) })}
                  className="h-9 text-xs font-mono"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Description & Guidelines</label>
              <Input
                placeholder="Guidelines or specifications for recyclable items..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="h-9 text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Initial Status</label>
              <Select value={formData.status} onValueChange={(val) => setFormData({ ...formData, status: val })}>
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active" className="text-xs">Active</SelectItem>
                  <SelectItem value="inactive" className="text-xs">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={() => createMutation.mutate()}
              disabled={!formData.name.trim() || createMutation.isPending}
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
            >
              {createMutation.isPending ? "Creating..." : "Save Waste Category"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* EDIT CATEGORY MODAL */}
      <Dialog open={editModalOpen} onOpenChange={setEditModalOpen}>
        <DialogContent className="max-w-md bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100">
          <DialogHeader>
            <DialogTitle className="text-sm font-semibold flex items-center gap-2">
              <Edit className="h-4 w-4 text-emerald-500" />
              Edit Waste Category: {selectedCategory?.name}
            </DialogTitle>
            <DialogDescription className="text-xs text-zinc-500">
              Modify points per kg, valuation price, description, or active status.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Category Name</label>
              <Input
                placeholder="Category Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="h-9 text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Reward Points / kg</label>
                <Input
                  type="number"
                  min="0"
                  step="1"
                  value={formData.points_per_kg}
                  onChange={(e) => setFormData({ ...formData, points_per_kg: Number(e.target.value) })}
                  className="h-9 text-xs font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Price Valuation ($ / kg)</label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.price_per_kg}
                  onChange={(e) => setFormData({ ...formData, price_per_kg: Number(e.target.value) })}
                  className="h-9 text-xs font-mono"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Description & Guidelines</label>
              <Input
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="h-9 text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Status</label>
              <Select value={formData.status} onValueChange={(val) => setFormData({ ...formData, status: val })}>
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active" className="text-xs">Active</SelectItem>
                  <SelectItem value="inactive" className="text-xs">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setEditModalOpen(false)}>
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={() => editMutation.mutate()}
              disabled={!formData.name.trim() || editMutation.isPending}
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
            >
              {editMutation.isPending ? "Updating..." : "Update Category"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* DELETE CONFIRMATION MODAL */}
      <Dialog open={deleteModalOpen} onOpenChange={setDeleteModalOpen}>
        <DialogContent className="max-w-sm bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100">
          <DialogHeader>
            <DialogTitle className="text-sm font-semibold text-red-600 flex items-center gap-2">
              <Trash2 className="h-4 w-4" />
              Delete Waste Category
            </DialogTitle>
            <DialogDescription className="text-xs text-zinc-500 pt-1">
              Are you sure you want to delete category <strong>{selectedCategory?.name}</strong>? This action will remove it from future recycling upload options.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="pt-2">
            <Button variant="outline" size="sm" onClick={() => setDeleteModalOpen(false)}>
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={() => deleteMutation.mutate()}
              disabled={deleteMutation.isPending}
              className="bg-red-600 hover:bg-red-700 text-white text-xs font-semibold"
            >
              {deleteMutation.isPending ? "Deleting..." : "Delete Permanently"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
