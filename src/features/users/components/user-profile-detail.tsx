"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Shield,
  ArrowLeft,
  Recycle,
  Gift,
  CreditCard,
  AlertTriangle,
  Activity,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate, formatCurrency, formatNumber } from "@/lib/utils";

export function UserProfileDetail() {
  const params = useParams();
  const router = useRouter();
  const userId = params.id as string;

  const { data, isLoading } = useQuery({
    queryKey: ["user-profile-detail", userId],
    queryFn: async () => {
      const supabase = createClient();
      const [
        { data: profile },
        { data: userRecord },
        { data: wasteUploads },
        { data: transactions },
        { data: rewardPoints },
        { data: complaints },
        { data: activities },
      ] = await Promise.all([
        supabase.from("profiles").select("*, city:cities(name), state:states(name)").eq("id", userId).single(),
        supabase.from("users").select("*").eq("profile_id", userId).maybeSingle(),
        supabase.from("waste_uploads").select("*, category:waste_categories(name)").eq("user_id", userId),
        supabase.from("transactions").select("*").eq("profile_id", userId),
        supabase.from("reward_points").select("*").eq("profile_id", userId).maybeSingle(),
        supabase.from("reports").select("*").eq("reporter_id", userId),
        supabase.from("activity_logs").select("*").eq("profile_id", userId).order("created_at", { ascending: false }),
      ]);

      return {
        profile,
        userRecord,
        wasteUploads: wasteUploads || [],
        transactions: transactions || [],
        rewardPoints,
        complaints: complaints || [],
        activities: activities || [],
      };
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const profile = data?.profile;

  if (!profile) {
    return (
      <div className="p-12 text-center space-y-4">
        <p className="text-sm text-zinc-500">User profile not found.</p>
        <Button size="sm" onClick={() => router.push("/users")}>
          Back to Users
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex items-center gap-3">
        <Button variant="outline" size="sm" onClick={() => router.push("/users")} className="gap-1.5 h-8">
          <ArrowLeft className="h-3.5 w-3.5" />
          Back
        </Button>
        <h1 className="text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          User Profile Details
        </h1>
      </div>

      {/* User Header Card */}
      <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <CardContent className="p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 font-bold text-lg">
              {profile.full_name?.substring(0, 2).toUpperCase() || "U"}
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-50">{profile.full_name || "N/A"}</h2>
                <Badge variant="outline" className="capitalize text-[10px]">
                  {profile.role}
                </Badge>
                <Badge variant={profile.status === "active" ? "active" : "suspended"} className="capitalize text-[10px]">
                  {profile.status}
                </Badge>
              </div>
              <p className="text-xs text-zinc-500 font-mono flex items-center gap-2">
                <Mail className="h-3.5 w-3.5" /> {profile.email}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
            <div className="space-y-1">
              <span className="text-zinc-400 block text-[10px]">Total Waste Uploaded</span>
              <span className="font-bold font-mono text-zinc-900 dark:text-zinc-100">
                {formatNumber(data?.userRecord?.total_waste_kg || 0)} kg
              </span>
            </div>
            <div className="space-y-1">
              <span className="text-zinc-400 block text-[10px]">Reward Points</span>
              <span className="font-bold font-mono text-zinc-900 dark:text-zinc-100">
                {formatNumber(data?.rewardPoints?.points_balance || 0)} pts
              </span>
            </div>
            <div className="space-y-1">
              <span className="text-zinc-400 block text-[10px]">Registered Date</span>
              <span className="font-medium text-zinc-700 dark:text-zinc-300">
                {formatDate(profile.created_at)}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs View */}
      <Tabs defaultValue="activities" className="space-y-4">
        <TabsList className="bg-zinc-100 dark:bg-zinc-900 p-1">
          <TabsTrigger value="activities" className="text-xs gap-1.5">
            <Activity className="h-3.5 w-3.5" />
            Activity Logs
          </TabsTrigger>
          <TabsTrigger value="waste" className="text-xs gap-1.5">
            <Recycle className="h-3.5 w-3.5" />
            Uploaded Waste ({data?.wasteUploads.length})
          </TabsTrigger>
          <TabsTrigger value="rewards" className="text-xs gap-1.5">
            <Gift className="h-3.5 w-3.5" />
            Rewards
          </TabsTrigger>
          <TabsTrigger value="transactions" className="text-xs gap-1.5">
            <CreditCard className="h-3.5 w-3.5" />
            Transactions ({data?.transactions.length})
          </TabsTrigger>
          <TabsTrigger value="complaints" className="text-xs gap-1.5">
            <AlertTriangle className="h-3.5 w-3.5" />
            Complaints ({data?.complaints.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="activities">
          <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
            <CardContent className="p-4 space-y-3">
              {data?.activities && data.activities.length > 0 ? (
                data.activities.map((act: any) => (
                  <div key={act.id} className="flex justify-between border-b border-zinc-100 dark:border-zinc-900 pb-2 text-xs">
                    <div>
                      <span className="font-semibold text-zinc-900 dark:text-zinc-100">{act.activity_type}</span>
                      <p className="text-zinc-500">{act.description}</p>
                    </div>
                    <span className="text-[10px] text-zinc-400 font-mono">{formatDate(act.created_at)}</span>
                  </div>
                ))
              ) : (
                <div className="py-8 text-center text-xs text-zinc-500">No activity logged for this user.</div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="waste">
          <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
            <CardContent className="p-4 space-y-3">
              {data?.wasteUploads && data.wasteUploads.length > 0 ? (
                data.wasteUploads.map((w: any) => (
                  <div key={w.id} className="flex justify-between items-center border-b border-zinc-100 dark:border-zinc-900 pb-2 text-xs">
                    <div>
                      <span className="font-semibold text-zinc-900 dark:text-zinc-100">{w.category?.name || "Waste Item"}</span>
                      <p className="text-zinc-500 font-mono">{w.weight_kg} kg — {w.points_earned} points earned</p>
                    </div>
                    <Badge variant="outline" className="capitalize text-[10px]">{w.status}</Badge>
                  </div>
                ))
              ) : (
                <div className="py-8 text-center text-xs text-zinc-500">No waste collection uploads recorded yet.</div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="rewards">
          <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
            <CardContent className="p-6 text-xs space-y-2">
              <div className="flex justify-between border-b border-zinc-200 pb-2">
                <span className="text-zinc-500">Current Balance:</span>
                <span className="font-bold font-mono">{data?.rewardPoints?.points_balance || 0} pts</span>
              </div>
              <div className="flex justify-between border-b border-zinc-200 pb-2">
                <span className="text-zinc-500">Lifetime Points Earned:</span>
                <span className="font-bold font-mono">{data?.rewardPoints?.lifetime_earned || 0} pts</span>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="transactions">
          <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
            <CardContent className="p-4 space-y-3">
              {data?.transactions && data.transactions.length > 0 ? (
                data.transactions.map((tx: any) => (
                  <div key={tx.id} className="flex justify-between items-center border-b border-zinc-100 dark:border-zinc-900 pb-2 text-xs">
                    <div>
                      <span className="font-semibold text-zinc-900 dark:text-zinc-100">{tx.type.toUpperCase()}</span>
                      <p className="text-zinc-500">{tx.description}</p>
                    </div>
                    <span className="font-bold font-mono text-zinc-900 dark:text-zinc-100">{formatCurrency(tx.amount)}</span>
                  </div>
                ))
              ) : (
                <div className="py-8 text-center text-xs text-zinc-500">No financial transactions logged.</div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="complaints">
          <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
            <CardContent className="p-4 space-y-3">
              {data?.complaints && data.complaints.length > 0 ? (
                data.complaints.map((c: any) => (
                  <div key={c.id} className="border-b border-zinc-100 dark:border-zinc-900 pb-2 text-xs space-y-1">
                    <div className="flex justify-between">
                      <span className="font-semibold text-zinc-900 dark:text-zinc-100">{c.subject}</span>
                      <Badge variant="outline" className="capitalize text-[10px]">{c.status}</Badge>
                    </div>
                    <p className="text-zinc-500">{c.description}</p>
                  </div>
                ))
              ) : (
                <div className="py-8 text-center text-xs text-zinc-500">No complaints filed by this user.</div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
