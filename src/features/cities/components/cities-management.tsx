"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { MapPin, Plus, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { logAudit } from "@/lib/audit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";

export function CitiesManagement() {
  const [modalOpen, setModalOpen] = useState(false);
  const [cityName, setCityName] = useState("");
  const [stateCode, setStateCode] = useState("CA");
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["cities-full-list"],
    queryFn: async () => {
      const supabase = createClient();
      const [{ data: cities }, { data: states }] = await Promise.all([
        supabase.from("cities").select("*, state:states(name, code)"),
        supabase.from("states").select("*"),
      ]);
      return { cities: cities || [], states: states || [] };
    },
  });

  const createCityMutation = useMutation({
    mutationFn: async () => {
      const supabase = createClient();
      // Select state ID
      const targetState = data?.states.find((s: any) => s.code === stateCode) || data?.states[0];
      if (!targetState) return;

      const { error } = await supabase.from("cities").insert({
        name: cityName,
        state_id: targetState.id,
        state_code: targetState.code,
      });

      if (error) throw error;
      await logAudit({ action: "CREATE_CITY", target_entity: "cities", payload: { cityName, stateCode } });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cities-full-list"] });
      setModalOpen(false);
      setCityName("");
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Territory & Cities Management
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Define active operating territories, cities, states, and regional boundaries for collection logistics.
          </p>
        </div>
        <Button size="sm" onClick={() => setModalOpen(true)} className="text-xs gap-1.5 bg-white text-zinc-950 hover:bg-zinc-200">
          <Plus className="h-3.5 w-3.5" />
          Add Operating City
        </Button>
      </div>

      <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>City Name</TableHead>
                <TableHead>State / Province</TableHead>
                <TableHead>State Code</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><div className="h-4 w-32 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-24 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-12 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-16 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" /></TableCell>
                  </TableRow>
                ))
              ) : data?.cities && data.cities.length > 0 ? (
                data.cities.map((c: any) => (
                  <TableRow key={c.id}>
                    <TableCell className="font-semibold text-xs text-zinc-900 dark:text-zinc-100">{c.name}</TableCell>
                    <TableCell className="text-xs text-zinc-600 dark:text-zinc-400">{c.state?.name || "N/A"}</TableCell>
                    <TableCell className="font-mono text-xs font-bold">{c.state_code || c.state?.code || "N/A"}</TableCell>
                    <TableCell className="capitalize text-xs text-emerald-600 font-medium">{c.status}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="h-32 text-center text-xs text-zinc-500">
                    No operating cities configured.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add Operating City</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2 text-xs">
            <div className="space-y-1">
              <label className="font-medium text-zinc-700 dark:text-zinc-300">City Name</label>
              <Input placeholder="e.g. Seattle" value={cityName} onChange={(e) => setCityName(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={() => createCityMutation.mutate()} disabled={!cityName}>Save City</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
