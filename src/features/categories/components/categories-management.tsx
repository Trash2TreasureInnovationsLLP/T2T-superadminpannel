"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { FolderTree, Edit, Save } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { logAudit } from "@/lib/audit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";

export function CategoriesManagement() {
  const queryClient = useQueryClient();

  const { data: categories, isLoading } = useQuery({
    queryKey: ["waste-categories-manage"],
    queryFn: async () => {
      const supabase = createClient();
      const { data, error } = await supabase.from("waste_categories").select("*").order("name");
      if (error) throw error;
      return data || [];
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Waste Category Configuration & Rates
        </h1>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Configure reward points per kg and platform price valuation per kg for Plastic, Paper, Metal, Glass, E-Waste, and Organic categories.
        </p>
      </div>

      <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Category Name</TableHead>
                <TableHead>Reward Points / kg</TableHead>
                <TableHead>Price Valuation / kg</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><div className="h-4 w-24 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-16 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-16 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-48 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-12 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" /></TableCell>
                  </TableRow>
                ))
              ) : categories && categories.length > 0 ? (
                categories.map((cat: any) => (
                  <TableRow key={cat.id}>
                    <TableCell className="font-bold text-xs text-zinc-900 dark:text-zinc-100">{cat.name}</TableCell>
                    <TableCell className="font-mono text-xs font-semibold">{cat.points_per_kg} pts / kg</TableCell>
                    <TableCell className="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      {formatCurrency(cat.price_per_kg)} / kg
                    </TableCell>
                    <TableCell className="text-xs text-zinc-500">{cat.description || "Default category rate"}</TableCell>
                    <TableCell className="capitalize text-xs font-medium text-emerald-600">{cat.status}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="h-32 text-center text-xs text-zinc-500">
                    No waste categories defined.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
