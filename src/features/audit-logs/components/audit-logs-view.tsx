"use client";

import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { ShieldAlert, Activity, Eye, Terminal, Search, Filter, Shield, Users, Clock, Database, Layers } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatDate, formatNumber } from "@/lib/utils";

export function AuditLogsView({ isAuditOnly = false }: { isAuditOnly?: boolean }) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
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

  // Filter logs based on search query & category
  const filteredLogs = useMemo(() => {
    if (!logs) return [];
    return logs.filter((log: any) => {
      const actorName = (log.actor?.full_name || log.profile?.full_name || "System").toLowerCase();
      const actorEmail = (log.actor?.email || log.profile?.email || "").toLowerCase();
      const action = (log.action || log.activity_type || "").toLowerCase();
      const target = (log.target_entity || log.description || "").toLowerCase();
      const ip = (log.ip_address || "").toLowerCase();

      const matchesSearch =
        !search ||
        actorName.includes(search.toLowerCase()) ||
        actorEmail.includes(search.toLowerCase()) ||
        action.includes(search.toLowerCase()) ||
        target.includes(search.toLowerCase()) ||
        ip.includes(search.toLowerCase());

      if (!matchesSearch) return false;

      if (categoryFilter === "all") return true;
      if (categoryFilter === "security") {
        return action.includes("auth") || action.includes("login") || action.includes("role") || action.includes("impersonat") || action.includes("security");
      }
      if (categoryFilter === "waste") {
        return action.includes("waste") || action.includes("upload") || action.includes("collection") || target.includes("waste");
      }
      if (categoryFilter === "system") {
        return action.includes("system") || action.includes("setting") || action.includes("admin") || !log.profile_id;
      }
      return true;
    });
  }, [logs, search, categoryFilter]);

  // Compute Summary Metrics
  const stats = useMemo(() => {
    if (!logs) return { total: 0, uniqueActors: 0, securityCount: 0, lastEvent: "N/A" };
    const actorsSet = new Set(logs.map((l: any) => l.actor?.email || l.profile?.email || "system"));
    const securityEvents = logs.filter((l: any) => {
      const act = (l.action || l.activity_type || "").toLowerCase();
      return act.includes("login") || act.includes("role") || act.includes("auth") || act.includes("impersonat");
    }).length;
    const lastEvent = logs[0] ? formatDate(logs[0].created_at) : "N/A";

    return {
      total: logs.length,
      uniqueActors: actorsSet.size,
      securityCount: securityEvents,
      lastEvent,
    };
  }, [logs]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
            {isAuditOnly ? (
              <ShieldAlert className="h-5 w-5 text-amber-500" />
            ) : (
              <Activity className="h-5 w-5 text-emerald-500" />
            )}
            {isAuditOnly ? "Immutable Security Audit Logs" : "Platform Activity & User Logs"}
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {isAuditOnly
              ? "Comprehensive security trail capturing authentication, impersonations, role changes, IP signatures, and admin overrides."
              : "Real-time activity logs tracking user interactions, waste submissions, approvals, and system triggers across the platform."}
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 shadow-sm dark:shadow-none">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">Total Log Entries</p>
              <p className="text-lg font-bold font-mono text-zinc-900 dark:text-zinc-50">
                {formatNumber(stats.total)}
              </p>
            </div>
            <div className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-500">
              <Database className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 shadow-sm dark:shadow-none">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">Active Logged Actors</p>
              <p className="text-lg font-bold font-mono text-zinc-900 dark:text-zinc-50">
                {formatNumber(stats.uniqueActors)} Accounts
              </p>
            </div>
            <div className="p-2.5 rounded-lg bg-cyan-500/10 text-cyan-500">
              <Users className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 shadow-sm dark:shadow-none">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">Security & Auth Logs</p>
              <p className="text-lg font-bold font-mono text-zinc-900 dark:text-zinc-50">
                {formatNumber(stats.securityCount)}
              </p>
            </div>
            <div className="p-2.5 rounded-lg bg-amber-500/10 text-amber-500">
              <Shield className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 shadow-sm dark:shadow-none">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">Latest Event Logged</p>
              <p className="text-xs font-semibold font-mono text-zinc-900 dark:text-zinc-50 truncate max-w-[130px]">
                {stats.lastEvent}
              </p>
            </div>
            <div className="p-2.5 rounded-lg bg-purple-500/10 text-purple-500">
              <Clock className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Table Card */}
      <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 shadow-sm dark:shadow-none">
        <CardHeader className="border-b border-zinc-200 dark:border-zinc-800 pb-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            {/* Filter Tabs */}
            <Tabs defaultValue="all" onValueChange={setCategoryFilter} className="w-full md:w-auto">
              <TabsList className="bg-zinc-100 dark:bg-zinc-900 p-1">
                <TabsTrigger value="all" className="text-xs">All Activity ({logs?.length || 0})</TabsTrigger>
                <TabsTrigger value="security" className="text-xs">Security & Auth</TabsTrigger>
                <TabsTrigger value="waste" className="text-xs">Waste & Collection</TabsTrigger>
                <TabsTrigger value="system" className="text-xs">System & Admin</TabsTrigger>
              </TabsList>
            </Tabs>

            {/* Search Input */}
            <div className="relative w-full md:w-72">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-zinc-400" />
              <Input
                placeholder="Search user, action, IP, or details..."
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
                <TableHead className="font-semibold text-zinc-700 dark:text-zinc-300">Actor / User</TableHead>
                <TableHead className="font-semibold text-zinc-700 dark:text-zinc-300">Action Type</TableHead>
                <TableHead className="font-semibold text-zinc-700 dark:text-zinc-300">Target Entity / Details</TableHead>
                <TableHead className="font-semibold text-zinc-700 dark:text-zinc-300">IP Signature</TableHead>
                <TableHead className="font-semibold text-zinc-700 dark:text-zinc-300">Timestamp</TableHead>
                <TableHead className="text-right font-semibold text-zinc-700 dark:text-zinc-300">Payload</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <TableRow key={i} className="border-b border-zinc-100 dark:border-zinc-800">
                    <TableCell><div className="h-4 w-32 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-24 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-40 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-20 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-24 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-8 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse ml-auto" /></TableCell>
                  </TableRow>
                ))
              ) : filteredLogs && filteredLogs.length > 0 ? (
                filteredLogs.map((log: any) => {
                  const actorName = log.actor?.full_name || log.profile?.full_name || "System Automated";
                  const actorEmail = log.actor?.email || log.profile?.email || "system@t2t.internal";
                  const action = log.action || log.activity_type || "UNKNOWN_ACTION";
                  const isSecurity = action.toLowerCase().includes("auth") || action.toLowerCase().includes("login") || action.toLowerCase().includes("role");

                  return (
                    <TableRow
                      key={log.id}
                      className="border-b border-zinc-100 dark:border-zinc-800/60 hover:bg-zinc-50/80 dark:hover:bg-zinc-900/50 transition-colors"
                    >
                      <TableCell>
                        <div className="flex items-center gap-2.5">
                          <div className="h-7 w-7 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center font-bold text-[10px] text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700 shrink-0">
                            {actorName.substring(0, 2).toUpperCase()}
                          </div>
                          <div className="flex flex-col min-w-0">
                            <span className="font-semibold text-xs text-zinc-900 dark:text-zinc-100 truncate">
                              {actorName}
                            </span>
                            <span className="text-zinc-500 font-mono text-[11px] truncate">
                              {actorEmail}
                            </span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={`font-mono text-[10px] uppercase font-bold ${
                            isSecurity
                              ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30"
                              : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
                          }`}
                        >
                          {action}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-zinc-700 dark:text-zinc-300 max-w-[280px] truncate">
                        {log.target_entity || log.description || "N/A"}
                      </TableCell>
                      <TableCell className="font-mono text-[11px] text-zinc-500">
                        <span className="bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 px-1.5 py-0.5 rounded">
                          {log.ip_address || "127.0.0.1"}
                        </span>
                      </TableCell>
                      <TableCell className="text-xs text-zinc-500 whitespace-nowrap">
                        {formatDate(log.created_at)}
                      </TableCell>
                      <TableCell className="text-right">
                        {(log.payload || log.metadata) ? (
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-7 px-2 text-[11px] gap-1.5 border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300"
                            onClick={() => setSelectedPayload(log.payload || log.metadata)}
                          >
                            <Terminal className="h-3.5 w-3.5 text-emerald-500" />
                            View
                          </Button>
                        ) : (
                          <span className="text-[10px] text-zinc-400 font-mono">-</span>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="h-32 text-center text-xs text-zinc-500">
                    No matching activity log events found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* JSON Payload Inspector Modal */}
      <Dialog open={!!selectedPayload} onOpenChange={() => setSelectedPayload(null)}>
        <DialogContent className="max-w-lg bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100">
          <DialogHeader>
            <DialogTitle className="text-sm font-mono flex items-center gap-2">
              <Terminal className="h-4 w-4 text-emerald-500" />
              Event Payload & Metadata Inspector
            </DialogTitle>
          </DialogHeader>
          <div className="relative">
            <pre className="p-4 bg-zinc-900 dark:bg-zinc-950 text-emerald-400 rounded-lg font-mono text-xs overflow-x-auto border border-zinc-800 max-h-96 shadow-inner">
              {JSON.stringify(selectedPayload, null, 2)}
            </pre>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
