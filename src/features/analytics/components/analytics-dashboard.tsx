"use client";

import { useQuery } from "@tanstack/react-query";
import { BarChart3, TrendingUp, Recycle, Users, Building2, MapPin, Gift, CreditCard } from "lucide-react";
import {
  AreaChart,
  Area,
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

const MONOCHROME_COLORS = ["#fafafa", "#d4d4d8", "#a1a1aa", "#71717a", "#52525b", "#3f3f46"];

export function AnalyticsDashboard() {
  const { data, isLoading } = useQuery({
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

      (wasteUploads || []).forEach((w: any) => {
        const catName = w.category?.name;
        if (catName && categoryTotals[catName] !== undefined) {
          categoryTotals[catName] += Number(w.weight_kg) || 0;
        }
      });

      const pieData = Object.entries(categoryTotals).map(([name, value]) => ({ name, value }));

      return {
        pieData,
        cities: cities || [],
        topBusinesses: topBusinesses || [],
        topUsers: topUsers || [],
      };
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Waste & Platform Analytics Suite
        </h1>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Deep-dive environmental impact charts, tonnage distributions, top performing business partners, and top recyclers.
        </p>
      </div>

      {/* Pie & Bar Chart Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Waste Category Share (kg)</CardTitle>
            <CardDescription className="text-xs">Relative tonnage across recycling categories</CardDescription>
          </CardHeader>
          <CardContent className="h-72 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data?.pieData || []}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {(data?.pieData || []).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={MONOCHROME_COLORS[index % MONOCHROME_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: "#09090b", borderColor: "#27272a", borderRadius: "6px", color: "#fff", fontSize: "12px" }} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Top Businesses */}
        <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Top Performing Recycling Partners</CardTitle>
            <CardDescription className="text-xs">Businesses with highest collection volume</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {data?.topBusinesses && data.topBusinesses.length > 0 ? (
              <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {data.topBusinesses.map((b: any, index: number) => (
                  <div key={b.id} className="flex items-center justify-between p-4 text-xs">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs font-bold text-zinc-400">#{index + 1}</span>
                      <div>
                        <p className="font-semibold text-zinc-900 dark:text-zinc-100">{b.company_name}</p>
                        <p className="text-zinc-500 font-mono text-[11px]">Payouts: {formatCurrency(b.total_payouts || 0)}</p>
                      </div>
                    </div>
                    <span className="font-bold font-mono text-zinc-900 dark:text-zinc-100">
                      {formatNumber(b.total_waste_collected_kg || 0)} kg
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-xs text-zinc-500">No partner business performance data yet.</div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Top Users Card */}
      <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <CardHeader>
          <CardTitle className="text-sm font-semibold">Top Individual Recyclers</CardTitle>
          <CardDescription className="text-xs">Users with maximum logged recycling contributions</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {data?.topUsers && data.topUsers.length > 0 ? (
            <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {data.topUsers.map((u: any, idx: number) => (
                <div key={u.id} className="flex items-center justify-between p-4 text-xs">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-bold text-zinc-400">#{idx + 1}</span>
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100">{u.profile?.full_name || "User"}</span>
                  </div>
                  <div className="text-right">
                    <span className="font-bold font-mono text-zinc-900 dark:text-zinc-100 block">
                      {formatNumber(u.total_waste_kg || 0)} kg
                    </span>
                    <span className="text-[11px] text-zinc-400 font-mono">
                      {formatNumber(u.reward_points_balance || 0)} pts balance
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center text-xs text-zinc-500">No user recycling data recorded.</div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
