"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { KeyRound, Shield, Plus, Check, Save } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { logAudit } from "@/lib/audit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";

export function RoleManagement() {
  const [selectedRoleId, setSelectedRoleId] = useState<string>("00000000-0000-0000-0000-000000000001");
  const queryClient = useQueryClient();

  // Fetch Roles & Permissions Matrix
  const { data, isLoading } = useQuery({
    queryKey: ["roles-matrix-data"],
    queryFn: async () => {
      const supabase = createClient();
      const [{ data: roles }, { data: permissions }, { data: rolePermissions }] = await Promise.all([
        supabase.from("roles").select("*").order("name"),
        supabase.from("permissions").select("*").order("feature"),
        supabase.from("role_permissions").select("*"),
      ]);

      return {
        roles: roles || [],
        permissions: permissions || [],
        rolePermissions: rolePermissions || [],
      };
    },
  });

  const isPermissionEnabled = (roleId: string, permissionId: string) => {
    return data?.rolePermissions.some(
      (rp: any) => rp.role_id === roleId && rp.permission_id === permissionId
    );
  };

  const togglePermissionMutation = useMutation({
    mutationFn: async ({ roleId, permissionId, enabled }: { roleId: string; permissionId: string; enabled: boolean }) => {
      const supabase = createClient();
      if (enabled) {
        // Delete existing permission link
        await supabase
          .from("role_permissions")
          .delete()
          .eq("role_id", roleId)
          .eq("permission_id", permissionId);
      } else {
        // Insert permission link
        await supabase.from("role_permissions").insert({
          role_id: roleId,
          permission_id: permissionId,
        });
      }

      await logAudit({
        action: "TOGGLE_ROLE_PERMISSION",
        target_entity: "role_permissions",
        payload: { roleId, permissionId, newState: !enabled },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["roles-matrix-data"] });
    },
  });

  // Group permissions by Feature
  const featureGroups: Record<string, any[]> = {};
  (data?.permissions || []).forEach((p: any) => {
    if (!featureGroups[p.feature]) featureGroups[p.feature] = [];
    featureGroups[p.feature].push(p);
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Roles & Granular Permissions Matrix
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Configure system roles (Super Admin, Regional Admin, Business Admin, Moderator, Support, Viewer) and access rules.
          </p>
        </div>
      </div>

      {/* Role Selection Bar */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {data?.roles.map((r: any) => (
          <Button
            key={r.id}
            variant={selectedRoleId === r.id ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedRoleId(r.id)}
            className="text-xs whitespace-nowrap font-medium"
          >
            <Shield className="mr-1.5 h-3.5 w-3.5" />
            {r.name}
          </Button>
        ))}
      </div>

      {/* Permissions Matrix Grid */}
      <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <CardHeader>
          <CardTitle className="text-sm font-semibold">
            Feature Access Policy Matrix
          </CardTitle>
          <CardDescription className="text-xs">
            Toggle granular Create, Read, Edit, Delete, Export permissions for the selected role.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Feature Domain</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Description</TableHead>
                <TableHead className="text-right">Permission Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><div className="h-4 w-24 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-16 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-48 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-8 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse ml-auto" /></TableCell>
                  </TableRow>
                ))
              ) : data?.permissions && data.permissions.length > 0 ? (
                data.permissions.map((perm: any) => {
                  const enabled = Boolean(isPermissionEnabled(selectedRoleId, perm.id));
                  return (
                    <TableRow key={perm.id}>
                      <TableCell className="font-semibold text-xs text-zinc-900 dark:text-zinc-100">
                        {perm.feature}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="capitalize text-[10px] font-mono">
                          {perm.action}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-zinc-500">
                        {perm.description || `Allows ${perm.action.toLowerCase()} operations on ${perm.feature}`}
                      </TableCell>
                      <TableCell className="text-right">
                        <Switch
                          checked={enabled}
                          onCheckedChange={() =>
                            togglePermissionMutation.mutate({
                              roleId: selectedRoleId,
                              permissionId: perm.id,
                              enabled,
                            })
                          }
                        />
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="h-32 text-center text-xs text-zinc-500">
                    No system permissions defined.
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
