"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { DollarSign, TrendingUp, CreditCard, ArrowUpRight, ShieldCheck, Scale } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { DataTableToolbar } from "@/components/ui/data-table-toolbar";
import { exportToCSV } from "@/lib/export-utils";
import { formatCurrency, formatNumber, formatDate } from "@/lib/utils";

export function RevenueManagement() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const { data: revenueData, isLoading } = useQuery({
    queryKey: ["revenue-analytics-full"],
    queryFn: async () => {
      const supabase = createClient();
      const [
        { data: transactions },
        { data: subscriptions },
        { data: businesses },
      ] = await Promise.all([
        supabase.from("transactions").select("*, profile:profiles(full_name, email)").order("created_at", { ascending: false }),
        supabase.from("subscriptions").select("amount, created_at"),
        supabase.from("businesses").select("company_name, total_revenue, total_payouts"),
      ]);

      let totalGrossRevenue = 0;
      let totalPayouts = 0;
      let subscriptionRevenue = 0;

      (transactions || []).forEach((tx: any) => {
        const amt = Number(tx.amount) || 0;
        if (tx.type === "credit" || tx.type === "redemption") {
          totalGrossRevenue += amt;
        } else if (tx.type === "debit" || tx.type === "payout") {
          totalPayouts += amt;
        }
      });

      (subscriptions || []).forEach((sub: any) => {
        subscriptionRevenue += Number(sub.amount) || 0;
      });

      const netRevenue = totalGrossRevenue + subscriptionRevenue - totalPayouts;

      return {
        transactions: transactions || [],
        businesses: businesses || [],
        totalGrossRevenue,
        subscriptionRevenue,
        totalPayouts,
        netRevenue,
      };
    },
  });

  const filteredTransactions = (revenueData?.transactions || []).filter((tx: any) => {
    const name = tx.profile?.full_name || tx.profile?.email || "";
    const matchesSearch =
      name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tx.type?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || tx.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleExport = () => {
    exportToCSV(filteredTransactions, "revenue_transactions_export", [
      { key: "id", header: "Transaction ID" },
      { key: "type", header: "Type" },
      { key: "amount", header: "Amount ($)" },
      { key: "points", header: "Points" },
      { key: "status", header: "Status" },
      { key: "created_at", header: "Date" },
    ]);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
            <DollarSign className="h-5 w-5 text-emerald-500" />
            Enterprise Financial Revenue Suite
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Real-time gross revenue, subscription ARR/MRR, recycler payouts, and transaction ledgers.
          </p>
        </div>
      </div>

      {/* Revenue Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 shadow-sm dark:shadow-none">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">Net Platform Profit</p>
              <p className="text-xl font-bold font-mono text-emerald-600 dark:text-emerald-400">
                {formatCurrency(revenueData?.netRevenue || 0)}
              </p>
            </div>
            <div className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-500">
              <TrendingUp className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 shadow-sm dark:shadow-none">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">Gross Transaction Value</p>
              <p className="text-xl font-bold font-mono text-zinc-900 dark:text-zinc-50">
                {formatCurrency(revenueData?.totalGrossRevenue || 0)}
              </p>
            </div>
            <div className="p-2.5 rounded-lg bg-blue-500/10 text-blue-500">
              <CreditCard className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 shadow-sm dark:shadow-none">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">Subscription ARR</p>
              <p className="text-xl font-bold font-mono text-indigo-600 dark:text-indigo-400">
                {formatCurrency(revenueData?.subscriptionRevenue || 0)}
              </p>
            </div>
            <div className="p-2.5 rounded-lg bg-indigo-500/10 text-indigo-500">
              <DollarSign className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 shadow-sm dark:shadow-none">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">Total Recycler Payouts</p>
              <p className="text-xl font-bold font-mono text-amber-600 dark:text-amber-400">
                {formatCurrency(revenueData?.totalPayouts || 0)}
              </p>
            </div>
            <div className="p-2.5 rounded-lg bg-amber-500/10 text-amber-500">
              <Scale className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Transactions Ledger */}
      <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 shadow-sm dark:shadow-none">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
            Live Platform Financial Transactions
          </CardTitle>
          <DataTableToolbar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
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
          ) : filteredTransactions.length === 0 ? (
            <div className="p-8 text-center text-xs text-zinc-500">
              No transactions recorded matching filters.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/50 text-zinc-500 font-medium">
                  <tr>
                    <th className="p-3">User / Account</th>
                    <th className="p-3">Type</th>
                    <th className="p-3">Amount</th>
                    <th className="p-3">Points</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                  {filteredTransactions.map((tx: any) => (
                    <tr key={tx.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/30 transition-colors">
                      <td className="p-3 font-semibold text-zinc-900 dark:text-zinc-100">
                        {tx.profile?.full_name || tx.profile?.email || "Platform System"}
                      </td>
                      <td className="p-3">
                        <Badge variant="outline" className="capitalize font-mono text-[10px]">
                          {tx.type}
                        </Badge>
                      </td>
                      <td className="p-3 font-mono font-bold text-zinc-900 dark:text-zinc-50">
                        {formatCurrency(tx.amount || 0)}
                      </td>
                      <td className="p-3 font-mono text-[11px] text-amber-500">{tx.points || 0} pts</td>
                      <td className="p-3">
                        <Badge
                          variant="outline"
                          className={
                            tx.status === "active"
                              ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/30 capitalize"
                              : "bg-zinc-500/10 text-zinc-500 border-zinc-500/30 capitalize"
                          }
                        >
                          {tx.status}
                        </Badge>
                      </td>
                      <td className="p-3 text-right font-mono text-[11px] text-zinc-400">
                        {formatDate(tx.created_at)}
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
