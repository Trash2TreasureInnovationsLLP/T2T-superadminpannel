"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Gift, Ticket, Plus, Trash2, Edit, CheckCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { logAudit } from "@/lib/audit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";

export function RewardsManagement() {
  const [createCouponOpen, setCreateCouponOpen] = useState(false);
  const [formData, setFormData] = useState({
    code: "",
    title: "",
    points_required: 100,
    discount_amount: 10,
    max_uses: 100,
  });

  const queryClient = useQueryClient();

  const { data: coupons, isLoading } = useQuery({
    queryKey: ["coupons-list"],
    queryFn: async () => {
      const supabase = createClient();
      const { data, error } = await supabase.from("coupons").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
  });

  const createCouponMutation = useMutation({
    mutationFn: async () => {
      const supabase = createClient();
      const { error } = await supabase.from("coupons").insert({
        code: formData.code.toUpperCase(),
        title: formData.title,
        points_required: Number(formData.points_required),
        discount_amount: Number(formData.discount_amount),
        max_uses: Number(formData.max_uses),
        status: "active",
      });
      if (error) throw error;

      await logAudit({
        action: "CREATE_COUPON",
        target_entity: "coupons",
        payload: formData,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["coupons-list"] });
      setCreateCouponOpen(false);
      setFormData({ code: "", title: "", points_required: 100, discount_amount: 10, max_uses: 100 });
    },
  });

  const deleteCouponMutation = useMutation({
    mutationFn: async (id: string) => {
      const supabase = createClient();
      await supabase.from("coupons").delete().eq("id", id);
      await logAudit({ action: "DELETE_COUPON", target_entity: "coupons", target_id: id });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["coupons-list"] });
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Rewards & Coupon System Configuration
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Configure recycling point rules, issue promo discount coupons, and track redeemed reward vouchers.
          </p>
        </div>
        <Button size="sm" onClick={() => setCreateCouponOpen(true)} className="text-xs gap-1.5 bg-white text-zinc-950 hover:bg-zinc-200">
          <Plus className="h-3.5 w-3.5" />
          Create Discount Coupon
        </Button>
      </div>

      <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <CardHeader>
          <CardTitle className="text-sm font-semibold">Active Platform Coupons & Vouchers</CardTitle>
          <CardDescription className="text-xs">Active reward vouchers redeemable by users</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Coupon Code</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Points Required</TableHead>
                <TableHead>Discount Value</TableHead>
                <TableHead>Redeemed / Max</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><div className="h-4 w-20 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-32 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-16 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-16 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-16 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-8 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse ml-auto" /></TableCell>
                  </TableRow>
                ))
              ) : coupons && coupons.length > 0 ? (
                coupons.map((c: any) => (
                  <TableRow key={c.id}>
                    <TableCell className="font-mono font-bold text-xs text-zinc-900 dark:text-zinc-100">
                      {c.code}
                    </TableCell>
                    <TableCell className="text-xs">{c.title}</TableCell>
                    <TableCell className="font-mono text-xs font-semibold">{c.points_required} pts</TableCell>
                    <TableCell className="font-mono text-xs text-emerald-600 dark:text-emerald-400 font-bold">
                      ${c.discount_amount} OFF
                    </TableCell>
                    <TableCell className="font-mono text-xs text-zinc-500">
                      {c.used_count || 0} / {c.max_uses}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" onClick={() => deleteCouponMutation.mutate(c.id)} className="h-7 w-7 text-red-500">
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="h-32 text-center text-xs text-zinc-500">
                    No active discount coupons configured.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Create Coupon Dialog */}
      <Dialog open={createCouponOpen} onOpenChange={setCreateCouponOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Create Reward Coupon</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2 text-xs">
            <div className="space-y-1">
              <label className="font-medium text-zinc-700 dark:text-zinc-300">Coupon Code</label>
              <Input
                placeholder="RECYCLE50"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <label className="font-medium text-zinc-700 dark:text-zinc-300">Coupon Title</label>
              <Input
                placeholder="50% Off Partner Eco-Store Voucher"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="font-medium text-zinc-700 dark:text-zinc-300">Points Required</label>
                <Input
                  type="number"
                  value={formData.points_required}
                  onChange={(e) => setFormData({ ...formData, points_required: Number(e.target.value) })}
                />
              </div>
              <div className="space-y-1">
                <label className="font-medium text-zinc-700 dark:text-zinc-300">Discount Amount ($)</label>
                <Input
                  type="number"
                  value={formData.discount_amount}
                  onChange={(e) => setFormData({ ...formData, discount_amount: Number(e.target.value) })}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setCreateCouponOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={() => createCouponMutation.mutate()} disabled={createCouponMutation.isPending}>
              {createCouponMutation.isPending ? "Creating..." : "Save Coupon"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
