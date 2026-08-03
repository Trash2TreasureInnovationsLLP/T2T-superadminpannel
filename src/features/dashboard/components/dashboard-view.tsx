"use client";

import { useQuery } from "@tanstack/react-query";
import {
  Users,
  Building2,
  ShieldCheck,
  Clock,
  CheckCircle2,
  Recycle,
  Gift,
  CreditCard,
  TrendingUp,
  Activity,
  ArrowUpRight,
  Package,
} from "lucide-react";
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
} from "recharts";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency, formatNumber, formatDate } from "@/lib/utils";

// Category color configurations
const CATEGORY_STYLE_MAP: Record<string, { main: string; borderTop: string; dotBg: string }> = {
  Plastic: { main: "#06b6d4", borderTop: "border-t-cyan-500", dotBg: "bg-cyan-500" },
  Paper: { main: "#f59e0b", borderTop: "border-t-amber-500", dotBg: "bg-amber-500" },
  Metal: { main: "#8b5cf6", borderTop: "border-t-purple-500", dotBg: "bg-purple-500" },
  Glass: { main: "#10b981", borderTop: "border-t-emerald-500", dotBg: "bg-emerald-500" },
  "E-Waste": { main: "#ec4899", borderTop: "border-t-pink-500", dotBg: "bg-pink-500" },
  Organic: { main: "#84cc16", borderTop: "border-t-lime-500", dotBg: "bg-lime-500" },
};

const ENTITY_COLOR_MAP: Record<string, string> = {
  Users: "#6366f1",
  Businesses: "#10b981",
  Admins: "#f59e0b",
  Pending: "#f43f5e",
  Verified: "#14b8a6",
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const item = payload[0];
    const categoryName = item.payload?.name || item.payload?.category || label;
    const color =
      CATEGORY_STYLE_MAP[categoryName]?.main ||
      ENTITY_COLOR_MAP[categoryName] ||
      item.color ||
      item.fill ||
      "#06b6d4";
    const value = item.value;
    const isKg = item.payload?.kg !== undefined;

    return (
      <div className="rounded-lg border border-zinc-200 bg-white/95 text-zinc-900 shadow-xl backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/95 dark:text-zinc-50 p-3 space-y-1 min-w-[140px]">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: color }} />
          <span className="font-semibold text-zinc-800 dark:text-zinc-200">{categoryName}</span>
        </div>
        <div className="flex items-baseline justify-between gap-3 pt-1 border-t border-zinc-100 dark:border-zinc-800/80">
          <span className="text-[11px] text-zinc-500 dark:text-zinc-400">{isKg ? "Weight" : "Total Count"}</span>
          <span className="font-mono text-sm font-bold text-zinc-900 dark:text-zinc-50">
            {formatNumber(value)} {isKg ? "kg" : ""}
          </span>
        </div>
      </div>
    );
  }
  return null;
};

export function DashboardView() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: async () => {
      const supabase = createClient();

      const [
        { count: totalUsers },
        { count: totalBusinesses },
        { count: totalAdmins },
        { count: pendingBusinesses },
        { count: verifiedBusinesses },
        { data: wasteData },
        { data: transactionsData },
        { data: rewardsData },
        { data: recentProfiles },
        { data: recentActivities },
      ] = await Promise.all([
        supabase.from("users").select("*", { count: "exact", head: true }),
        supabase.from("businesses").select("*", { count: "exact", head: true }),
        supabase.from("admins").select("*", { count: "exact", head: true }),
        supabase
          .from("businesses")
          .select("*", { count: "exact", head: true })
          .eq("verification_status", "pending"),
        supabase
          .from("businesses")
          .select("*", { count: "exact", head: true })
          .eq("verification_status", "approved"),
        supabase.from("waste_uploads").select("weight_kg, category_id, created_at, category:waste_categories(name)"),
        supabase.from("transactions").select("amount, created_at"),
        supabase.from("reward_points").select("lifetime_earned"),
        supabase.from("profiles").select("id, full_name, email, role, created_at").order("created_at", { ascending: false }).limit(5),
        supabase.from("activity_logs").select("id, activity_type, description, created_at").order("created_at", { ascending: false }).limit(5),
      ]);

      // Waste categorization
      const categoryTotals: Record<string, number> = {
        Plastic: 0,
        Paper: 0,
        Metal: 0,
        Glass: 0,
        "E-Waste": 0,
        Organic: 0,
      };

      let totalWasteKg = 0;
      (wasteData || []).forEach((item: any) => {
        const weight = Number(item.weight_kg) || 0;
        totalWasteKg += weight;
        const catName = item.category?.name;
        if (catName && categoryTotals[catName] !== undefined) {
          categoryTotals[catName] += weight;
        }
      });

      // Financials
      let totalRevenue = 0;
      let txsTodayCount = 0;
      const todayStr = new Date().toISOString().split("T")[0];

      (transactionsData || []).forEach((tx) => {
        totalRevenue += Number(tx.amount) || 0;
        if (tx.created_at?.startsWith(todayStr)) {
          txsTodayCount += 1;
        }
      });

      // Total points
      let totalPointsIssued = 0;
      (rewardsData || []).forEach((rw) => {
        totalPointsIssued += rw.lifetime_earned || 0;
      });

      return {
        totalUsers: totalUsers || 0,
        totalBusinesses: totalBusinesses || 0,
        totalAdmins: totalAdmins || 0,
        pendingBusinesses: pendingBusinesses || 0,
        verifiedBusinesses: verifiedBusinesses || 0,
        totalWasteKg,
        categoryTotals,
        totalPointsIssued,
        txsTodayCount,
        totalRevenue,
        recentProfiles: recentProfiles || [],
        recentActivities: recentActivities || [],
      };
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-5">
          {Array.from({ length: 10 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Skeleton className="h-80 w-full" />
          <Skeleton className="h-80 w-full" />
        </div>
      </div>
    );
  }

  const statCards = [
    { title: "Total Users", value: formatNumber(stats?.totalUsers || 0), icon: Users, desc: "Registered recyclers" },
    { title: "Total Businesses", value: formatNumber(stats?.totalBusinesses || 0), icon: Building2, desc: "Recycling partners" },
    { title: "Total Admins", value: formatNumber(stats?.totalAdmins || 0), icon: ShieldCheck, desc: "Regional administrators" },
    { title: "Pending Approvals", value: formatNumber(stats?.pendingBusinesses || 0), icon: Clock, desc: "Requires business verification" },
    { title: "Verified Businesses", value: formatNumber(stats?.verifiedBusinesses || 0), icon: CheckCircle2, desc: "Active verified entities" },
    { title: "Total Waste Collected", value: `${formatNumber(stats?.totalWasteKg || 0)} kg`, icon: Recycle, desc: "Aggregate collected tonnage" },
    { title: "Reward Points Issued", value: formatNumber(stats?.totalPointsIssued || 0), icon: Gift, desc: "Lifetime points distributed" },
    { title: "Transactions Today", value: formatNumber(stats?.txsTodayCount || 0), icon: CreditCard, desc: "Processed today" },
    { title: "Platform Revenue", value: formatCurrency(stats?.totalRevenue || 0), icon: TrendingUp, desc: "Cumulative transaction value" },
    { title: "System Status", value: "Active", icon: Activity, desc: "All services operational" },
  ];

  const wasteCategoryChartData = [
    { name: "Plastic", kg: stats?.categoryTotals?.Plastic || 0 },
    { name: "Paper", kg: stats?.categoryTotals?.Paper || 0 },
    { name: "Metal", kg: stats?.categoryTotals?.Metal || 0 },
    { name: "Glass", kg: stats?.categoryTotals?.Glass || 0 },
    { name: "E-Waste", kg: stats?.categoryTotals?.["E-Waste"] || 0 },
    { name: "Organic", kg: stats?.categoryTotals?.Organic || 0 },
  ];

  const entityOverviewData = [
    { category: "Users", count: stats?.totalUsers || 0 },
    { category: "Businesses", count: stats?.totalBusinesses || 0 },
    { category: "Admins", count: stats?.totalAdmins || 0 },
    { category: "Pending", count: stats?.pendingBusinesses || 0 },
    { category: "Verified", count: stats?.verifiedBusinesses || 0 },
  ];

  return (
    <div className="space-y-6">
      {/* Header Title */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Platform Executive Dashboard
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Real-time analytics, user metrics, waste collections and business verification queue.
          </p>
        </div>
      </div>

      {/* 10 Stat Cards Grid */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {statCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <Card key={i} className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 shadow-sm dark:shadow-none">
              <CardContent className="p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                    {card.title}
                  </span>
                  <Icon className="h-4 w-4 text-zinc-400" />
                </div>
                <div className="text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-50 font-mono">
                  {card.value}
                </div>
                <p className="text-[10px] text-zinc-400 dark:text-zinc-500 truncate">
                  {card.desc}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Waste Category Breakdown Sub-Card */}
      <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 shadow-sm dark:shadow-none">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold flex items-center justify-between text-zinc-900 dark:text-zinc-50">
            <span className="flex items-center gap-2">
              <Recycle className="h-4 w-4 text-emerald-500" />
              Waste Collected by Category
            </span>
            <Badge variant="outline" className="font-mono text-[10px]">
              6 Primary Categories
            </Badge>
          </CardTitle>
          <CardDescription className="text-xs">
            Distribution of collected recyclables across plastic, paper, metal, glass, e-waste, and organic materials.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
          {Object.entries(stats?.categoryTotals || {}).map(([cat, kg]) => {
            const style = CATEGORY_STYLE_MAP[cat] || { borderTop: "border-t-emerald-500", dotBg: "bg-emerald-500" };
            return (
              <div
                key={cat}
                className={`rounded-lg border border-zinc-100 dark:border-zinc-800/80 bg-zinc-50/50 dark:bg-zinc-900/50 p-3 text-center space-y-1 border-t-2 ${style.borderTop}`}
              >
                <div className="flex items-center justify-center gap-1.5">
                  <span className={`h-2 w-2 rounded-full ${style.dotBg}`} />
                  <span className="text-[11px] font-medium text-zinc-700 dark:text-zinc-300 block">{cat}</span>
                </div>
                <span className="text-sm font-bold font-mono text-zinc-900 dark:text-zinc-100 block">{formatNumber(kg)} kg</span>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Analytics Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Waste Category Bar Chart */}
        <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 shadow-sm dark:shadow-none">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">Waste Category Breakdown (kg)</CardTitle>
            <CardDescription className="text-xs">Live waste tonnage distribution chart with color-coded streams</CardDescription>
          </CardHeader>
          <CardContent className="h-64 pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={wasteCategoryChartData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#71717a" opacity={0.2} vertical={false} />
                <XAxis dataKey="name" stroke="#71717a" fontSize={11} tickLine={false} />
                <YAxis stroke="#71717a" fontSize={11} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="kg" radius={[6, 6, 0, 0]}>
                  {wasteCategoryChartData.map((entry, index) => {
                    const color = CATEGORY_STYLE_MAP[entry.name]?.main || "#06b6d4";
                    return <Cell key={`waste-bar-${index}`} fill={color} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* User & Business Registration Bar Chart */}
        <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 shadow-sm dark:shadow-none">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">User & Business Registration Overview</CardTitle>
            <CardDescription className="text-xs">Active entities in platform database by category</CardDescription>
          </CardHeader>
          <CardContent className="h-64 pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={entityOverviewData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#71717a" opacity={0.2} vertical={false} />
                <XAxis dataKey="category" stroke="#71717a" fontSize={11} tickLine={false} />
                <YAxis stroke="#71717a" fontSize={11} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {entityOverviewData.map((entry, index) => {
                    const color = ENTITY_COLOR_MAP[entry.category] || "#6366f1";
                    return <Cell key={`entity-bar-${index}`} fill={color} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Tables: Recent Registrations & System Activities */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 shadow-sm dark:shadow-none">
          <CardHeader>
            <CardTitle className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">Recent User Registrations</CardTitle>
            <CardDescription className="text-xs">Latest user profiles created on platform</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {stats?.recentProfiles && stats.recentProfiles.length > 0 ? (
              <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {stats.recentProfiles.map((p: any) => (
                  <div key={p.id} className="flex items-center justify-between p-4 text-xs hover:bg-zinc-50/80 dark:hover:bg-zinc-900/50 transition-colors">
                    <div>
                      <p className="font-semibold text-zinc-900 dark:text-zinc-100">{p.full_name || "Anonymous User"}</p>
                      <p className="text-zinc-500 font-mono text-[11px]">{p.email}</p>
                    </div>
                    <div className="text-right space-y-1">
                      <Badge variant="outline" className="capitalize text-[10px]">
                        {p.role}
                      </Badge>
                      <p className="text-[10px] text-zinc-400">{formatDate(p.created_at)}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-xs text-zinc-500">
                No user registrations recorded yet.
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 shadow-sm dark:shadow-none">
          <CardHeader>
            <CardTitle className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">Latest System Activities</CardTitle>
            <CardDescription className="text-xs">Recent events logged across platform modules</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {stats?.recentActivities && stats.recentActivities.length > 0 ? (
              <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {stats.recentActivities.map((act: any) => (
                  <div key={act.id} className="flex items-start justify-between p-4 text-xs hover:bg-zinc-50/80 dark:hover:bg-zinc-900/50 transition-colors">
                    <div className="space-y-1">
                      <span className="font-mono text-[10px] uppercase font-bold text-zinc-500 dark:text-zinc-400 block">
                        {act.activity_type}
                      </span>
                      <p className="text-zinc-800 dark:text-zinc-200">{act.description}</p>
                    </div>
                    <span className="text-[10px] text-zinc-400 whitespace-nowrap ml-4">
                      {formatDate(act.created_at)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-xs text-zinc-500">
                No system activities logged yet.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
