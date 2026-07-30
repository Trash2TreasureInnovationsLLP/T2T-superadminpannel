"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  CheckSquare,
  Building2,
  FileText,
  Recycle,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  HelpCircle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { logAudit } from "@/lib/audit";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatDate, formatCurrency } from "@/lib/utils";

export function ApprovalCenter() {
  const queryClient = useQueryClient();

  // Fetch Pending Queue Items
  const { data, isLoading } = useQuery({
    queryKey: ["approval-queue-items"],
    queryFn: async () => {
      const supabase = createClient();
      const [
        { data: pendingBusinesses },
        { data: pendingDocs },
        { data: pendingWaste },
        { data: pendingReports },
      ] = await Promise.all([
        supabase.from("businesses").select("*, city:cities(name)").eq("verification_status", "pending"),
        supabase.from("business_documents").select("*, business:businesses(company_name)").eq("verification_status", "pending"),
        supabase.from("waste_uploads").select("*, user:users(profile:profiles(full_name)), category:waste_categories(name)").eq("status", "pending"),
        supabase.from("reports").select("*, reporter:profiles(full_name)").eq("status", "pending"),
      ]);

      return {
        pendingBusinesses: pendingBusinesses || [],
        pendingDocs: pendingDocs || [],
        pendingWaste: pendingWaste || [],
        pendingReports: pendingReports || [],
      };
    },
  });

  const approveItemMutation = useMutation({
    mutationFn: async ({ table, id }: { table: string; id: string }) => {
      const supabase = createClient();
      const column = table === "waste_uploads" || table === "reports" ? "status" : "verification_status";
      await supabase.from(table as any).update({ [column]: "approved", updated_at: new Date().toISOString() }).eq("id", id);
      await logAudit({
        action: `APPROVAL_CENTER_APPROVE_${table.toUpperCase()}`,
        target_entity: table,
        target_id: id,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["approval-queue-items"] });
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Centralized Approval Center
        </h1>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Review and action pending business applications, KYC documents, waste collection verifications, and platform complaints.
        </p>
      </div>

      <Tabs defaultValue="businesses" className="space-y-4">
        <TabsList className="bg-zinc-100 dark:bg-zinc-900 p-1">
          <TabsTrigger value="businesses" className="text-xs gap-1.5">
            <Building2 className="h-3.5 w-3.5" />
            Pending Businesses ({data?.pendingBusinesses.length || 0})
          </TabsTrigger>
          <TabsTrigger value="documents" className="text-xs gap-1.5">
            <FileText className="h-3.5 w-3.5" />
            Pending Documents ({data?.pendingDocs.length || 0})
          </TabsTrigger>
          <TabsTrigger value="waste" className="text-xs gap-1.5">
            <Recycle className="h-3.5 w-3.5" />
            Waste Uploads ({data?.pendingWaste.length || 0})
          </TabsTrigger>
          <TabsTrigger value="reports" className="text-xs gap-1.5">
            <AlertTriangle className="h-3.5 w-3.5" />
            Complaints ({data?.pendingReports.length || 0})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="businesses">
          <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
            <CardContent className="p-4 space-y-3">
              {data?.pendingBusinesses && data.pendingBusinesses.length > 0 ? (
                data.pendingBusinesses.map((b: any) => (
                  <div key={b.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-zinc-100 dark:border-zinc-900 pb-3 text-xs gap-3">
                    <div>
                      <span className="font-bold text-zinc-900 dark:text-zinc-50 text-sm block">{b.company_name}</span>
                      <p className="text-zinc-500 font-mono">Reg: {b.registration_number || "N/A"} | Location: {b.city?.name || "N/A"}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => approveItemMutation.mutate({ table: "businesses", id: b.id })} className="h-8 text-xs bg-emerald-600 hover:bg-emerald-500 text-white gap-1">
                        <CheckCircle className="h-3.5 w-3.5" /> Approve
                      </Button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-8 text-center text-xs text-zinc-500">No pending business partner applications in queue.</div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="documents">
          <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
            <CardContent className="p-4 space-y-3">
              {data?.pendingDocs && data.pendingDocs.length > 0 ? (
                data.pendingDocs.map((doc: any) => (
                  <div key={doc.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-zinc-100 dark:border-zinc-900 pb-3 text-xs gap-3">
                    <div>
                      <span className="font-bold text-zinc-900 dark:text-zinc-50">{doc.document_name}</span>
                      <p className="text-zinc-500 font-mono">Company: {doc.business?.company_name || "N/A"}</p>
                    </div>
                    <Button size="sm" onClick={() => approveItemMutation.mutate({ table: "business_documents", id: doc.id })} className="h-8 text-xs bg-emerald-600 hover:bg-emerald-500 text-white gap-1">
                      <CheckCircle className="h-3.5 w-3.5" /> Approve Document
                    </Button>
                  </div>
                ))
              ) : (
                <div className="py-8 text-center text-xs text-zinc-500">No pending KYC documents requiring approval.</div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="waste">
          <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
            <CardContent className="p-4 space-y-3">
              {data?.pendingWaste && data.pendingWaste.length > 0 ? (
                data.pendingWaste.map((w: any) => (
                  <div key={w.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-zinc-100 dark:border-zinc-900 pb-3 text-xs gap-3">
                    <div>
                      <span className="font-bold text-zinc-900 dark:text-zinc-50">{w.category?.name || "Waste Collection"}</span>
                      <p className="text-zinc-500 font-mono">User: {w.user?.profile?.full_name || "N/A"} | Weight: {w.weight_kg} kg</p>
                    </div>
                    <Button size="sm" onClick={() => approveItemMutation.mutate({ table: "waste_uploads", id: w.id })} className="h-8 text-xs bg-emerald-600 hover:bg-emerald-500 text-white gap-1">
                      <CheckCircle className="h-3.5 w-3.5" /> Verify Collection
                    </Button>
                  </div>
                ))
              ) : (
                <div className="py-8 text-center text-xs text-zinc-500">No pending waste verifications in queue.</div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports">
          <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
            <CardContent className="p-4 space-y-3">
              {data?.pendingReports && data.pendingReports.length > 0 ? (
                data.pendingReports.map((r: any) => (
                  <div key={r.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-zinc-100 dark:border-zinc-900 pb-3 text-xs gap-3">
                    <div>
                      <span className="font-bold text-zinc-900 dark:text-zinc-50">{r.subject}</span>
                      <p className="text-zinc-500 font-mono">Reporter: {r.reporter?.full_name || "Anonymous"}</p>
                    </div>
                    <Button size="sm" onClick={() => approveItemMutation.mutate({ table: "reports", id: r.id })} className="h-8 text-xs bg-emerald-600 hover:bg-emerald-500 text-white gap-1">
                      <CheckCircle className="h-3.5 w-3.5" /> Mark Resolved
                    </Button>
                  </div>
                ))
              ) : (
                <div className="py-8 text-center text-xs text-zinc-500">No pending complaints or issue reports.</div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
