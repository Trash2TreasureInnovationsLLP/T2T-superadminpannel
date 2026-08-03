"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { HelpCircle, MoreHorizontal } from "lucide-react";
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

export function SupportTicketsManagement() {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<any>(null);
  const [resolutionNotes, setResolutionNotes] = useState("");

  const { data: tickets = [], isLoading } = useQuery({
    queryKey: ["tickets-list"],
    queryFn: async () => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("support_tickets")
        .select("*, user:users(id, profile_id, profile:profiles(full_name, email))")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status, notes }: { id: string; status: string; notes?: string }) => {
      const supabase = createClient();
      const updatePayload: any = { status };
      if (notes) updatePayload.resolution_notes = notes;
      if (status === "resolved") updatePayload.resolved_at = new Date().toISOString();

      const { error } = await supabase.from("support_tickets").update(updatePayload).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tickets-list"] });
      setSelectedTicket(null);
    },
  });

  const filteredTickets = tickets.filter((t: any) => {
    const userEmail = t.user?.profile?.email || "";
    const matchesSearch =
      t.subject?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      userEmail.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || t.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(filteredTickets.map((t: any) => t.id));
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
    exportToCSV(filteredTickets, "support_tickets_export", [
      { key: "subject", header: "Subject" },
      { key: "category", header: "Category" },
      { key: "priority", header: "Priority" },
      { key: "status", header: "Status" },
      { key: "created_at", header: "Created At" },
    ]);
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case "urgent":
        return <Badge variant="outline" className="bg-red-500/10 text-red-500 border-red-500/30 uppercase text-[10px]">Urgent</Badge>;
      case "high":
        return <Badge variant="outline" className="bg-amber-500/10 text-amber-500 border-amber-500/30 uppercase text-[10px]">High</Badge>;
      case "medium":
        return <Badge variant="outline" className="bg-blue-500/10 text-blue-500 border-blue-500/30 uppercase text-[10px]">Medium</Badge>;
      default:
        return <Badge variant="outline" className="bg-zinc-500/10 text-zinc-500 border-zinc-500/30 uppercase text-[10px]">Low</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-amber-500" />
            Support Tickets Resolution Queue
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Monitor recycler and business support requests, assign tickets to admins, and post resolutions.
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
            statusOptions={[
              { label: "All Statuses", value: "all" },
              { label: "Open", value: "open" },
              { label: "In Progress", value: "in_progress" },
              { label: "Resolved", value: "resolved" },
              { label: "Closed", value: "closed" },
            ]}
            selectedCount={selectedIds.length}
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
          ) : filteredTickets.length === 0 ? (
            <div className="p-8 text-center text-xs text-zinc-500">
              No support tickets found matching search.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/50 text-zinc-500 font-medium">
                  <tr>
                    <th className="p-3 w-10">
                      <Checkbox
                        checked={selectedIds.length === filteredTickets.length && filteredTickets.length > 0}
                        onCheckedChange={(c: boolean) => handleSelectAll(c)}
                      />
                    </th>
                    <th className="p-3">Subject / Issue</th>
                    <th className="p-3">Requester</th>
                    <th className="p-3">Priority</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Created</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                  {filteredTickets.map((t: any) => (
                    <tr key={t.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/30 transition-colors">
                      <td className="p-3">
                        <Checkbox
                          checked={selectedIds.includes(t.id)}
                          onCheckedChange={(checked: boolean) => handleSelectOne(t.id, checked)}
                        />
                      </td>
                      <td className="p-3">
                        <div className="space-y-0.5">
                          <p className="font-semibold text-zinc-900 dark:text-zinc-100">{t.subject}</p>
                          <p className="text-[11px] text-zinc-500 line-clamp-1">{t.description}</p>
                        </div>
                      </td>
                      <td className="p-3 font-mono text-[11px] text-zinc-600 dark:text-zinc-400">
                        {t.user?.profile?.email || "User"}
                      </td>
                      <td className="p-3">{getPriorityBadge(t.priority)}</td>
                      <td className="p-3">
                        <Badge
                          variant="outline"
                          className={
                            t.status === "resolved"
                              ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/30 capitalize"
                              : t.status === "in_progress"
                              ? "bg-blue-500/10 text-blue-500 border-blue-500/30 capitalize"
                              : "bg-amber-500/10 text-amber-500 border-amber-500/30 capitalize"
                          }
                        >
                          {t.status.replace("_", " ")}
                        </Badge>
                      </td>
                      <td className="p-3 font-mono text-[11px] text-zinc-400">{formatDate(t.created_at)}</td>
                      <td className="p-3 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={() => {
                                setSelectedTicket(t);
                                setResolutionNotes(t.resolution_notes || "");
                              }}
                              className="text-xs"
                            >
                              Inspect & Resolve
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => updateStatusMutation.mutate({ id: t.id, status: "in_progress" })}
                              className="text-xs text-blue-600"
                            >
                              Mark In Progress
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => updateStatusMutation.mutate({ id: t.id, status: "closed" })}
                              className="text-xs text-zinc-600"
                            >
                              Close Ticket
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

      {/* Ticket Inspect & Resolve Dialog */}
      <Dialog open={!!selectedTicket} onOpenChange={() => setSelectedTicket(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-sm font-semibold">Ticket Details & Resolution</DialogTitle>
            <DialogDescription className="text-xs font-mono">{selectedTicket?.id}</DialogDescription>
          </DialogHeader>
          {selectedTicket && (
            <div className="space-y-3 py-2 text-xs">
              <div>
                <span className="font-semibold text-zinc-900 dark:text-zinc-100 block">Subject</span>
                <p className="text-zinc-600 dark:text-zinc-400">{selectedTicket.subject}</p>
              </div>
              <div>
                <span className="font-semibold text-zinc-900 dark:text-zinc-100 block">Description</span>
                <div className="p-2.5 rounded border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300">
                  {selectedTicket.description}
                </div>
              </div>
              <div className="space-y-1">
                <label className="font-medium text-zinc-700 dark:text-zinc-300">Resolution Notes</label>
                <Input
                  placeholder="Provide resolution details for user..."
                  value={resolutionNotes}
                  onChange={(e) => setResolutionNotes(e.target.value)}
                  className="h-9 text-xs"
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setSelectedTicket(null)} className="text-xs">
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={() =>
                updateStatusMutation.mutate({
                  id: selectedTicket.id,
                  status: "resolved",
                  notes: resolutionNotes,
                })
              }
              className="text-xs bg-emerald-600 text-white hover:bg-emerald-700"
            >
              Resolve Ticket
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
