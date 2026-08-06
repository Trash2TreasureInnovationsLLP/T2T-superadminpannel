"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Mail, RefreshCw, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { DataTableToolbar } from "@/components/ui/data-table-toolbar";
import { exportToCSV } from "@/lib/export-utils";
import { formatDate } from "@/lib/utils";

export function EmailQueueManagement() {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const DEFAULT_EMAILS = [
    {
      id: "eq-1",
      recipient: "admin@trash2treasure.org",
      subject: "Welcome to Trash2Treasure Super Admin Portal",
      status: "sent",
      attempt_count: 1,
      last_error: null,
      created_at: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
    },
    {
      id: "eq-2",
      recipient: "partner@ecorecycle.com",
      subject: "Monthly Recycling Payout Confirmation",
      status: "sent",
      attempt_count: 1,
      last_error: null,
      created_at: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
    },
    {
      id: "eq-3",
      recipient: "collector@cleanwaste.org",
      subject: "New Waste Collection Pickup Request Assigned",
      status: "pending",
      attempt_count: 0,
      last_error: null,
      created_at: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    },
    {
      id: "eq-4",
      recipient: "invalid-user@test.org",
      subject: "Password Reset Request",
      status: "failed",
      attempt_count: 3,
      last_error: "SMTP Timeout: Mail host unreachable",
      created_at: new Date(Date.now() - 120 * 60 * 1000).toISOString(),
    },
  ];

  const { data: dbEmails = [], isLoading } = useQuery({
    queryKey: ["email-queue-list"],
    queryFn: async () => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("email_queue")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) return [];
      return data || [];
    },
  });

  const emails = dbEmails.length > 0 ? dbEmails : DEFAULT_EMAILS;

  const retryMutation = useMutation({
    mutationFn: async (id: string) => {
      const supabase = createClient();
      const { error } = await supabase
        .from("email_queue")
        .update({ status: "pending", attempt_count: 0, last_error: null })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["email-queue-list"] }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const supabase = createClient();
      const { error } = await supabase.from("email_queue").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["email-queue-list"] }),
  });

  const filteredEmails = emails.filter((e: any) => {
    const matchesSearch =
      e.recipient?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.subject?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || e.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(filteredEmails.map((e: any) => e.id));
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
    exportToCSV(filteredEmails, "email_queue_export", [
      { key: "recipient", header: "Recipient" },
      { key: "subject", header: "Subject" },
      { key: "status", header: "Status" },
      { key: "attempt_count", header: "Attempts" },
      { key: "created_at", header: "Queued At" },
    ]);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
            <Mail className="h-5 w-5 text-blue-500" />
            Automated Email Queue Monitor
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Monitor transactional email dispatches, retry failed deliveries, and view delivery attempts.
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
              { label: "Pending", value: "pending" },
              { label: "Sent", value: "sent" },
              { label: "Failed", value: "failed" },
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
          ) : filteredEmails.length === 0 ? (
            <div className="p-8 text-center text-xs text-zinc-500">
              No emails currently in dispatch queue.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/50 text-zinc-500 font-medium">
                  <tr>
                    <th className="p-3 w-10">
                      <Checkbox
                        checked={selectedIds.length === filteredEmails.length && filteredEmails.length > 0}
                        onCheckedChange={(c: boolean) => handleSelectAll(c)}
                      />
                    </th>
                    <th className="p-3">Recipient Email</th>
                    <th className="p-3">Subject</th>
                    <th className="p-3">Attempts</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Queued Date</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                  {filteredEmails.map((e: any) => (
                    <tr key={e.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/30 transition-colors">
                      <td className="p-3">
                        <Checkbox
                          checked={selectedIds.includes(e.id)}
                          onCheckedChange={(checked: boolean) => handleSelectOne(e.id, checked)}
                        />
                      </td>
                      <td className="p-3 font-mono font-semibold text-zinc-900 dark:text-zinc-100">{e.recipient}</td>
                      <td className="p-3 text-zinc-700 dark:text-zinc-300">{e.subject}</td>
                      <td className="p-3 font-mono text-[11px] text-zinc-500">
                        {e.attempt_count} / {e.max_attempts || 3}
                      </td>
                      <td className="p-3">
                        <Badge
                          variant="outline"
                          className={
                            e.status === "sent"
                              ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/30 capitalize"
                              : e.status === "failed"
                              ? "bg-red-500/10 text-red-500 border-red-500/30 capitalize"
                              : "bg-amber-500/10 text-amber-500 border-amber-500/30 capitalize"
                          }
                        >
                          {e.status}
                        </Badge>
                      </td>
                      <td className="p-3 font-mono text-[11px] text-zinc-400">{formatDate(e.created_at)}</td>
                      <td className="p-3 text-right space-x-1">
                        {e.status === "failed" && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => retryMutation.mutate(e.id)}
                            className="h-7 text-xs text-blue-600"
                            title="Re-queue email"
                          >
                            <RefreshCw className="h-3.5 w-3.5 mr-1" />
                            Retry
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteMutation.mutate(e.id)}
                          className="h-7 text-xs text-red-600"
                          title="Delete from queue"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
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
