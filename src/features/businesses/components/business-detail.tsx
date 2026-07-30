"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import {
  Building2,
  ArrowLeft,
  FileText,
  ShieldCheck,
  CheckCircle,
  XCircle,
  CreditCard,
  Recycle,
  Gift,
  ExternalLink,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatCurrency, formatNumber, formatDate } from "@/lib/utils";

export function BusinessDetail() {
  const params = useParams();
  const router = useRouter();
  const businessId = params.id as string;

  const { data, isLoading } = useQuery({
    queryKey: ["business-detail", businessId],
    queryFn: async () => {
      const supabase = createClient();
      const [
        { data: business },
        { data: docs },
        { data: verifications },
        { data: collections },
      ] = await Promise.all([
        supabase.from("businesses").select("*, city:cities(name), state:states(name)").eq("id", businessId).single(),
        supabase.from("business_documents").select("*").eq("business_id", businessId),
        supabase.from("business_verifications").select("*").eq("business_id", businessId).order("created_at", { ascending: false }),
        supabase.from("waste_uploads").select("*, category:waste_categories(name)").eq("business_id", businessId),
      ]);

      return {
        business,
        docs: docs || [],
        verifications: verifications || [],
        collections: collections || [],
      };
    },
  });

  if (isLoading) {
    return <div className="p-12 text-center text-xs text-zinc-500">Loading business metrics and documents...</div>;
  }

  const b = data?.business;

  if (!b) {
    return (
      <div className="p-12 text-center space-y-3 text-xs">
        <p>Business entity record not found.</p>
        <Button size="sm" onClick={() => router.push("/businesses")}>
          Back to Businesses
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="outline" size="sm" onClick={() => router.push("/businesses")} className="gap-1.5 h-8">
          <ArrowLeft className="h-3.5 w-3.5" />
          Back
        </Button>
        <h1 className="text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Business Compliance & Verification Portal
        </h1>
      </div>

      <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <CardContent className="p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-zinc-900 text-white font-bold text-lg">
              <Building2 className="h-7 w-7" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-50">{b.company_name}</h2>
                <Badge variant={b.verification_status === "approved" ? "active" : "pending"} className="capitalize text-[10px]">
                  {b.verification_status}
                </Badge>
              </div>
              <p className="text-xs text-zinc-500 font-mono">
                Reg: {b.registration_number || "N/A"} | Tax ID: {b.tax_id || "N/A"}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <span className="text-zinc-400 block text-[10px]">Waste Collected</span>
              <span className="font-bold font-mono text-zinc-900 dark:text-zinc-100">
                {formatNumber(b.total_waste_collected_kg || 0)} kg
              </span>
            </div>
            <div>
              <span className="text-zinc-400 block text-[10px]">Total Payouts</span>
              <span className="font-bold font-mono text-zinc-900 dark:text-zinc-100">
                {formatCurrency(b.total_payouts || 0)}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="docs" className="space-y-4">
        <TabsList className="bg-zinc-100 dark:bg-zinc-900 p-1">
          <TabsTrigger value="docs" className="text-xs gap-1.5">
            <FileText className="h-3.5 w-3.5" />
            Documents & KYC ({data?.docs.length})
          </TabsTrigger>
          <TabsTrigger value="history" className="text-xs gap-1.5">
            <Recycle className="h-3.5 w-3.5" />
            Collection History ({data?.collections.length})
          </TabsTrigger>
          <TabsTrigger value="verifications" className="text-xs gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5" />
            Audit Trail ({data?.verifications.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="docs">
          <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
            <CardContent className="p-4 space-y-3">
              {data?.docs && data.docs.length > 0 ? (
                data.docs.map((doc: any) => (
                  <div key={doc.id} className="flex justify-between items-center border-b border-zinc-100 dark:border-zinc-900 pb-2 text-xs">
                    <div>
                      <span className="font-semibold text-zinc-900 dark:text-zinc-100">{doc.document_name}</span>
                      <p className="text-zinc-500 font-mono">{doc.document_type}</p>
                    </div>
                    <Button variant="outline" size="sm" className="h-7 text-[11px] gap-1" asChild>
                      <a href={doc.file_url} target="_blank" rel="noreferrer">
                        View License <ExternalLink className="h-3 w-3" />
                      </a>
                    </Button>
                  </div>
                ))
              ) : (
                <div className="py-8 text-center text-xs text-zinc-500">No KYC license documents uploaded yet.</div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history">
          <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
            <CardContent className="p-4 space-y-3">
              {data?.collections && data.collections.length > 0 ? (
                data.collections.map((col: any) => (
                  <div key={col.id} className="flex justify-between items-center border-b border-zinc-100 dark:border-zinc-900 pb-2 text-xs">
                    <div>
                      <span className="font-semibold text-zinc-900 dark:text-zinc-100">{col.category?.name || "Waste"}</span>
                      <p className="text-zinc-500 font-mono">{col.weight_kg} kg — {formatCurrency(col.payout_amount)}</p>
                    </div>
                    <Badge variant="outline" className="capitalize text-[10px]">{col.status}</Badge>
                  </div>
                ))
              ) : (
                <div className="py-8 text-center text-xs text-zinc-500">No collection history recorded.</div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="verifications">
          <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
            <CardContent className="p-4 space-y-3">
              {data?.verifications && data.verifications.length > 0 ? (
                data.verifications.map((v: any) => (
                  <div key={v.id} className="border-b border-zinc-100 dark:border-zinc-900 pb-2 text-xs space-y-1">
                    <div className="flex justify-between">
                      <span className="font-semibold capitalize text-zinc-900 dark:text-zinc-100">{v.status}</span>
                      <span className="text-[10px] text-zinc-400">{formatDate(v.created_at)}</span>
                    </div>
                    <p className="text-zinc-500">{v.notes || "System status verification entry"}</p>
                  </div>
                ))
              ) : (
                <div className="py-8 text-center text-xs text-zinc-500">No verification log history.</div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
