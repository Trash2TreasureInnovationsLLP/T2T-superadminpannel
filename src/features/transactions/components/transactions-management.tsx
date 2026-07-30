"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Receipt, Search, Download, CreditCard, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { exportToCSV, formatDate, formatCurrency } from "@/lib/utils";

export function TransactionsManagement() {
  const [search, setSearch] = useState("");

  const { data: txData, isLoading } = useQuery({
    queryKey: ["transactions-list", search],
    queryFn: async () => {
      const supabase = createClient();
      let query = supabase.from("transactions").select("*, profile:profiles(full_name, email)");
      const { data, error } = await query.order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Platform Financial Transactions
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Audit payout records, recycling credits, reward points conversions and monetary settlements.
          </p>
        </div>
      </div>

      <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User / Account</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Points</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Timestamp</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><div className="h-4 w-32 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-16 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-16 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-16 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-40 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-24 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" /></TableCell>
                  </TableRow>
                ))
              ) : txData && txData.length > 0 ? (
                txData.map((tx: any) => (
                  <TableRow key={tx.id}>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-semibold text-zinc-900 dark:text-zinc-100">{tx.profile?.full_name || "User"}</span>
                        <span className="text-zinc-500 font-mono text-[11px]">{tx.profile?.email}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="capitalize text-[10px] font-mono">
                        {tx.type}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-xs font-bold text-zinc-900 dark:text-zinc-100">
                      {formatCurrency(tx.amount)}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-zinc-500">
                      {tx.points || 0} pts
                    </TableCell>
                    <TableCell className="text-xs text-zinc-600 dark:text-zinc-400">
                      {tx.description || "N/A"}
                    </TableCell>
                    <TableCell className="text-xs text-zinc-500">
                      {formatDate(tx.created_at)}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="h-32 text-center text-xs text-zinc-500">
                    No financial transaction history recorded.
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
