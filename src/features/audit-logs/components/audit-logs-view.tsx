"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ShieldAlert, Activity, Eye, Terminal } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";

export function AuditLogsView({ isAuditOnly = false }: { isAuditOnly?: boolean }) {
  const [selectedPayload, setSelectedPayload] = useState<any>(null);

  const { data: logs, isLoading } = useQuery({
    queryKey: ["audit-activity-logs", isAuditOnly],
    queryFn: async () => {
      const supabase = createClient();
      if (isAuditOnly) {
        const { data, error } = await supabase
          .from("audit_logs")
          .select("*, actor:profiles(full_name, email)")
          .order("created_at", { ascending: false });
        if (error) throw error;
        return data || [];
      } else {
        const { data, error } = await supabase
          .from("activity_logs")
          .select("*, profile:profiles(full_name, email)")
          .order("created_at", { ascending: false });
        if (error) throw error;
        return data || [];
      }
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          {isAuditOnly ? "Immutable Security Audit Logs" : "Platform Activity Stream"}
        </h1>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          {isAuditOnly
            ? "Comprehensive audit trail capturing impersonations, role changes, credential mutations, IP addresses, and user-agent signatures."
            : "Real-time stream of operations logged across users, businesses, waste collections, and settings."}
        </p>
      </div>

      <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Actor / User</TableHead>
                <TableHead>Action / Type</TableHead>
                <TableHead>Target Entity</TableHead>
                <TableHead>IP Address</TableHead>
                <TableHead>Timestamp</TableHead>
                <TableHead className="text-right">Payload</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><div className="h-4 w-32 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-24 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-20 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-20 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-24 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-8 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse ml-auto" /></TableCell>
                  </TableRow>
                ))
              ) : logs && logs.length > 0 ? (
                logs.map((log: any) => (
                  <TableRow key={log.id}>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-semibold text-xs text-zinc-900 dark:text-zinc-100">
                          {log.actor?.full_name || log.profile?.full_name || "System"}
                        </span>
                        <span className="text-zinc-500 font-mono text-[11px]">
                          {log.actor?.email || log.profile?.email || "system@t2t.internal"}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="font-mono text-[10px] uppercase">
                        {log.action || log.activity_type}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-zinc-600 dark:text-zinc-400 font-mono">
                      {log.target_entity || log.description || "N/A"}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-zinc-500">
                      {log.ip_address || "127.0.0.1"}
                    </TableCell>
                    <TableCell className="text-xs text-zinc-500">{formatDate(log.created_at)}</TableCell>
                    <TableCell className="text-right">
                      {(log.payload || log.metadata) && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => setSelectedPayload(log.payload || log.metadata)}
                        >
                          <Terminal className="h-3.5 w-3.5 text-zinc-500" />
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="h-32 text-center text-xs text-zinc-500">
                    No log events recorded in database yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* JSON Payload Inspector Dialog */}
      <Dialog open={!!selectedPayload} onOpenChange={() => setSelectedPayload(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-sm font-mono">Audit Event Payload Inspector</DialogTitle>
          </DialogHeader>
          <pre className="p-4 bg-zinc-950 text-emerald-400 rounded-md font-mono text-xs overflow-x-auto border border-zinc-800">
            {JSON.stringify(selectedPayload, null, 2)}
          </pre>
        </DialogContent>
      </Dialog>
    </div>
  );
}
