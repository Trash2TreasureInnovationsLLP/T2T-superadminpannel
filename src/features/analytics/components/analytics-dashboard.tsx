"use client";

import { useQuery } from "@tanstack/react-query";
import { BarChart3, TrendingUp, Recycle, Users, Building2, MapPin, Award, Trophy, Scale, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { formatCurrency, formatNumber } from "@/lib/utils";

// Vibrant waste category color mapping
export const WASTE_CATEGORY_COLORS: Record<string, { main: string; light: string; bg: string; border: string }> = {
  Plastic: { main: "#06b6d4", light: "#38bdf8", bg: "bg-cyan-500/10", border: "border-cyan-500/30" },
  Paper: { main: "#f59e0b", light: "#fbbf24", bg: "bg-amber-500/10", border: "border-amber-500/30" },
  Metal: { main: "#8b5cf6", light: "#a78bfa", bg: "bg-purple-500/10", border: "border-purple-500/30" },
  Glass: { main: "#10b981", light: "#34d399", bg: "bg-emerald-500/10", border: "border-emerald-500/30" },
  "E-Waste": { main: "#ec4899", light: "#f472b6", bg: "bg-pink-500/10", border: "border-pink-500/30" },
  Organic: { main: "#84cc16", light: "#a3e635", bg: "bg-lime-500/10", border: "border-lime-500/30" },
};

const DEFAULT_PALETTE = ["#06b6d4", "#f59e0b", "#8b5cf6", "#10b981", "#ec4899", "#84cc16"];

// Custom Chart Tooltip adaptive for Light (White theme) & Dark mode
const CustomChartTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0];
    const categoryName = data.name || data.payload?.name || data.payload?.category;
    const color = WASTE_CATEGORY_COLORS[categoryName]?.main || data.color || data.fill || "#06b6d4";
    const value = data.value;

    return (
      <div className="rounded-lg border border-zinc-200 bg-white/95 text-zinc-900 shadow-xl backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/95 dark:text-zinc-50 p-3 space-y-1 min-w-[140px]">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: color }} />
          <span className="font-semibold text-zinc-800 dark:text-zinc-200">{categoryName}</span>
        </div>
        <div className="flex items-baseline justify-between gap-3 pt-1 border-t border-zinc-100 dark:border-zinc-800/80">
          <span className="text-[11px] text-zinc-500 dark:text-zinc-400">Volume</span>
          <span className="font-mono text-sm font-bold text-zinc-900 dark:text-zinc-50">{formatNumber(value)} kg</span>
        </div>
      </div>
    );
  }
  return null;
};

export function AnalyticsDashboard() {
  const { data, isLoading, isFetching, refetch } = useQuery({
    queryKey: ["analytics-full-data"],
    queryFn: async () => {
      const supabase = createClient();

      const [
        { data: wasteUploads },
        { data: cities },
        { data: topBusinesses },
        { data: topUsers },
      ] = await Promise.all([
        supabase.from("waste_uploads").select("*, category:waste_categories(name)"),
        supabase.from("cities").select("*, state:states(name)"),
        supabase.from("businesses").select("*").order("total_waste_collected_kg", { ascending: false }).limit(5),
        supabase.from("users").select("*, profile:profiles(full_name)").order("total_waste_kg", { ascending: false }).limit(5),
      ]);

      const categoryTotals: Record<string, number> = {
        Plastic: 0,
        Paper: 0,
        Metal: 0,
        Glass: 0,
        "E-Waste": 0,
        Organic: 0,
      };

      let totalTonnage = 0;

      (wasteUploads || []).forEach((w: any) => {
        const catName = w.category?.name;
        const weight = Number(w.weight_kg) || 0;
        totalTonnage += weight;
        if (catName && categoryTotals[catName] !== undefined) {
          categoryTotals[catName] += weight;
        }
      });

      const pieData = Object.entries(categoryTotals).map(([name, value]) => ({ name, value }));

      return {
        pieData,
        totalTonnage,
        categoryTotals,
        cities: cities || [],
        topBusinesses: topBusinesses || [],
        topUsers: topUsers || [],
      };
    },
  });

  return (
    <div className="space-y-6">
      {/* Header Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-emerald-500" />
            Waste & Platform Analytics Suite
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Deep-dive environmental impact charts, category tonnage distribution, partner benchmarks, and recycler analytics.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            onClick={async () => {
              await refetch();
            }}
            disabled={isFetching}
            size="sm"
            variant="outline"
            className="gap-1.5 text-xs border-zinc-200 dark:border-zinc-800"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`} />
            {isFetching ? "Syncing..." : "Refresh Analytics"}
          </Button>
        </div>
      </div>

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 shadow-sm dark:shadow-none">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">Total Tonnage</p>
              <p className="text-lg font-bold font-mono text-zinc-900 dark:text-zinc-50">
                {formatNumber(data?.totalTonnage || 0)} kg
              </p>
            </div>
            <div className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-500">
              <Scale className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 shadow-sm dark:shadow-none">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">Active Categories</p>
              <p className="text-lg font-bold font-mono text-zinc-900 dark:text-zinc-50">
                6 Recyclables
              </p>
            </div>
            <div className="p-2.5 rounded-lg bg-cyan-500/10 text-cyan-500">
              <Recycle className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 shadow-sm dark:shadow-none">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">Top Partner Leader</p>
              <p className="text-sm font-bold truncate text-zinc-900 dark:text-zinc-50 max-w-[120px]">
                {data?.topBusinesses[0]?.company_name || "N/A"}
              </p>
            </div>
            <div className="p-2.5 rounded-lg bg-purple-500/10 text-purple-500">
              <Building2 className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 shadow-sm dark:shadow-none">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">Top Recycler</p>
              <p className="text-sm font-bold truncate text-zinc-900 dark:text-zinc-50 max-w-[120px]">
                {data?.topUsers[0]?.profile?.full_name || "N/A"}
              </p>
            </div>
            <div className="p-2.5 rounded-lg bg-amber-500/10 text-amber-500">
              <Trophy className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Vibrant Pie / Donut & Bar Chart Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Donut Chart with Category Colors */}
        <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 shadow-sm dark:shadow-none">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center justify-between text-zinc-900 dark:text-zinc-50">
              <span>Waste Category Share</span>
              <span className="text-xs font-normal text-zinc-500 dark:text-zinc-400 font-mono">Total: {formatNumber(data?.totalTonnage || 0)} kg</span>
            </CardTitle>
            <CardDescription className="text-xs">Proportional recycling distribution by category</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="h-64 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data?.pieData || []}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={95}
                    paddingAngle={4}
                    cornerRadius={6}
                    dataKey="value"
                  >
                    {(data?.pieData || []).map((entry, index) => {
                      const color = WASTE_CATEGORY_COLORS[entry.name]?.main || DEFAULT_PALETTE[index % DEFAULT_PALETTE.length];
                      return <Cell key={`cell-${index}`} fill={color} className="stroke-white dark:stroke-zinc-950" strokeWidth={2} />;
                    })}
                  </Pie>
                  <Tooltip content={<CustomChartTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Custom Interactive Legend */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-900">
              {(data?.pieData || []).map((item, idx) => {
                const config = WASTE_CATEGORY_COLORS[item.name] || { main: DEFAULT_PALETTE[idx] };
                const pct = data?.totalTonnage ? ((item.value / data.totalTonnage) * 100).toFixed(1) : "0";
                return (
                  <div key={item.name} className="flex items-center gap-2 p-1.5 rounded-md bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-100 dark:border-zinc-800/50">
                    <span className="h-3 w-3 rounded-full shrink-0" style={{ backgroundColor: config.main }} />
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium text-zinc-800 dark:text-zinc-200 truncate">{item.name}</p>
                      <p className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400">{formatNumber(item.value)} kg ({pct}%)</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Tonnage Distribution Bar Chart */}
        <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 shadow-sm dark:shadow-none">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">Tonnage Volume by Category (kg)</CardTitle>
            <CardDescription className="text-xs">Individual waste stream weights in kilograms</CardDescription>
          </CardHeader>
          <CardContent className="h-[340px] pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.pieData || []} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#71717a" opacity={0.2} vertical={false} />
                <XAxis dataKey="name" stroke="#71717a" fontSize={11} tickLine={false} />
                <YAxis stroke="#71717a" fontSize={11} tickLine={false} />
                <Tooltip content={<CustomChartTooltip />} />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {(data?.pieData || []).map((entry, index) => {
                    const color = WASTE_CATEGORY_COLORS[entry.name]?.main || DEFAULT_PALETTE[index % DEFAULT_PALETTE.length];
                    return <Cell key={`bar-cell-${index}`} fill={color} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Leaderboards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Businesses */}
        <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 shadow-sm dark:shadow-none">
          <CardHeader>
            <CardTitle className="text-sm font-semibold flex items-center justify-between text-zinc-900 dark:text-zinc-50">
              <span className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-emerald-500" />
                Top Performing Recycling Partners
              </span>
            </CardTitle>
            <CardDescription className="text-xs">Businesses with highest waste collection volume</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {data?.topBusinesses && data.topBusinesses.length > 0 ? (
              <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {data.topBusinesses.map((b: any, index: number) => {
                  const maxKg = data.topBusinesses[0]?.total_waste_collected_kg || 1;
                  const pct = Math.round(((b.total_waste_collected_kg || 0) / maxKg) * 100);
                  return (
                    <div key={b.id} className="p-4 space-y-2 text-xs hover:bg-zinc-50/80 dark:hover:bg-zinc-900/50 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
                            #{index + 1}
                          </span>
                          <div>
                            <p className="font-semibold text-zinc-900 dark:text-zinc-100">{b.company_name}</p>
                            <p className="text-zinc-500 font-mono text-[11px]">Payouts: {formatCurrency(b.total_payouts || 0)}</p>
                          </div>
                        </div>
                        <span className="font-bold font-mono text-zinc-900 dark:text-zinc-100">
                          {formatNumber(b.total_waste_collected_kg || 0)} kg
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-8 text-center text-xs text-zinc-500">No partner business performance data yet.</div>
            )}
          </CardContent>
        </Card>

        {/* Top Users Card */}
        <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 shadow-sm dark:shadow-none">
          <CardHeader>
            <CardTitle className="text-sm font-semibold flex items-center justify-between text-zinc-900 dark:text-zinc-50">
              <span className="flex items-center gap-2">
                <Award className="h-4 w-4 text-amber-500" />
                Top Individual Recyclers
              </span>
            </CardTitle>
            <CardDescription className="text-xs">Users with maximum logged recycling contributions</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {data?.topUsers && data.topUsers.length > 0 ? (
              <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {data.topUsers.map((u: any, idx: number) => {
                  const maxKg = data.topUsers[0]?.total_waste_kg || 1;
                  const pct = Math.round(((u.total_waste_kg || 0) / maxKg) * 100);
                  return (
                    <div key={u.id} className="p-4 space-y-2 text-xs hover:bg-zinc-50/80 dark:hover:bg-zinc-900/50 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-xs font-bold text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded">
                            #{idx + 1}
                          </span>
                          <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                            {u.profile?.full_name || "User"}
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="font-bold font-mono text-zinc-900 dark:text-zinc-100 block">
                            {formatNumber(u.total_waste_kg || 0)} kg
                          </span>
                          <span className="text-[11px] text-zinc-500 dark:text-zinc-400 font-mono">
                            {formatNumber(u.reward_points_balance || 0)} pts balance
                          </span>
                        </div>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-amber-500 to-orange-400 rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-8 text-center text-xs text-zinc-500">No user recycling data recorded.</div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
