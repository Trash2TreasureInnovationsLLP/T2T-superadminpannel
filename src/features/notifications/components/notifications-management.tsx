"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Bell, Send, CheckCircle, Smartphone, Mail, MessageSquare } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { logAudit } from "@/lib/audit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatDate } from "@/lib/utils";

export function NotificationsManagement() {
  const [formData, setFormData] = useState({
    title: "",
    message: "",
    target_role: "user",
    channel: "in_app",
  });

  const queryClient = useQueryClient();

  const { data: notifications, isLoading } = useQuery({
    queryKey: ["notifications-broadcast-list"],
    queryFn: async () => {
      const supabase = createClient();
      const { data, error } = await supabase.from("notifications").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
  });

  const sendNotificationMutation = useMutation({
    mutationFn: async () => {
      const supabase = createClient();
      const { error } = await supabase.from("notifications").insert({
        title: formData.title,
        message: formData.message,
        target_role: formData.target_role as any,
        channel: formData.channel,
      });

      if (error) throw error;

      await logAudit({
        action: "BROADCAST_NOTIFICATION",
        target_entity: "notifications",
        payload: formData,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications-broadcast-list"] });
      setFormData({ title: "", message: "", target_role: "user", channel: "in_app" });
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Platform Notification & Broadcast Center
        </h1>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Dispatch in-app notifications, email updates, push alerts, and SMS broadcasts to users, businesses, or administrators.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Broadcast Form */}
        <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Send Broadcast</CardTitle>
            <CardDescription className="text-xs">Dispatch announcement to platform segment</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="space-y-1">
              <label className="font-medium text-zinc-700 dark:text-zinc-300">Notification Title</label>
              <Input
                placeholder="e.g. Scheduled Maintenance Notice"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <label className="font-medium text-zinc-700 dark:text-zinc-300">Message Payload</label>
              <textarea
                className="w-full rounded-md border border-zinc-200 bg-transparent p-2 text-xs text-zinc-900 placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-950 dark:border-zinc-800 dark:text-zinc-100 dark:focus:ring-zinc-300"
                rows={4}
                placeholder="Enter alert content..."
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <label className="font-medium text-zinc-700 dark:text-zinc-300">Target Audience</label>
              <Select value={formData.target_role} onValueChange={(val) => setFormData({ ...formData, target_role: val })}>
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="user">All Recycler Users</SelectItem>
                  <SelectItem value="business_admin">All Business Partners</SelectItem>
                  <SelectItem value="regional_admin">All Administrators</SelectItem>
                  <SelectItem value="super_admin">Super Admin Team</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <label className="font-medium text-zinc-700 dark:text-zinc-300">Delivery Channel</label>
              <Select value={formData.channel} onValueChange={(val) => setFormData({ ...formData, channel: val })}>
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="in_app">In-App Notification</SelectItem>
                  <SelectItem value="email">Email Alert (Resend)</SelectItem>
                  <SelectItem value="push">Mobile Push Notification</SelectItem>
                  <SelectItem value="sms">SMS Text Message</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button
              className="w-full bg-white text-zinc-950 hover:bg-zinc-200 font-semibold text-xs h-9"
              onClick={() => sendNotificationMutation.mutate()}
              disabled={sendNotificationMutation.isPending || !formData.title || !formData.message}
            >
              <Send className="mr-2 h-3.5 w-3.5" />
              {sendNotificationMutation.isPending ? "Dispatching..." : "Dispatch Broadcast"}
            </Button>
          </CardContent>
        </Card>

        {/* History Table */}
        <Card className="lg:col-span-2 border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Broadcast History</CardTitle>
            <CardDescription className="text-xs">Log of sent notifications and channel delivery status</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Audience</TableHead>
                  <TableHead>Channel</TableHead>
                  <TableHead>Sent At</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell><div className="h-4 w-32 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" /></TableCell>
                      <TableCell><div className="h-4 w-16 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" /></TableCell>
                      <TableCell><div className="h-4 w-16 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" /></TableCell>
                      <TableCell><div className="h-4 w-24 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" /></TableCell>
                    </TableRow>
                  ))
                ) : notifications && notifications.length > 0 ? (
                  notifications.map((n: any) => (
                    <TableRow key={n.id}>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-semibold text-xs text-zinc-900 dark:text-zinc-100">{n.title}</span>
                          <span className="text-zinc-500 text-[11px] truncate max-w-xs">{n.message}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="capitalize text-[10px] font-mono">
                          {n.target_role || "Global"}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-mono text-xs uppercase text-zinc-600 dark:text-zinc-400 font-semibold">
                        {n.channel}
                      </TableCell>
                      <TableCell className="text-xs text-zinc-500">{formatDate(n.created_at)}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} className="h-32 text-center text-xs text-zinc-500">
                      No broadcast notifications sent yet.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
