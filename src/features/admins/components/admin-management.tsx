"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ShieldCheck,
  Search,
  Plus,
  MapPin,
  Key,
  Ban,
  Trash2,
  MoreVertical,
  RefreshCw,
  UserCheck,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { logAudit } from "@/lib/audit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { formatDate } from "@/lib/utils";

export function AdminManagement() {
  const [search, setSearch] = useState("");
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editAdminModalOpen, setEditAdminModalOpen] = useState(false);
  const [selectedAdmin, setSelectedAdmin] = useState<any>(null);
  const [formData, setFormData] = useState({
    email: "",
    full_name: "",
    admin_type: "regional_admin",
    state_id: "",
    city_id: "",
  });
  const [editFormData, setEditFormData] = useState({
    id: "",
    profile_id: "",
    full_name: "",
    email: "",
    admin_type: "regional_admin",
    state_id: "",
    city_id: "",
    status: "active",
  });

  const queryClient = useQueryClient();

  // Fetch States & Cities for assignment
  const { data: locations } = useQuery({
    queryKey: ["locations-list"],
    queryFn: async () => {
      const supabase = createClient();
      const [{ data: states }, { data: cities }] = await Promise.all([
        supabase.from("states").select("*"),
        supabase.from("cities").select("*"),
      ]);
      return { states: states || [], cities: cities || [] };
    },
  });

  // Fetch Admins
  const { data: adminsData, isLoading, refetch } = useQuery({
    queryKey: ["admins-list", search],
    queryFn: async () => {
      const supabase = createClient();
      let query = supabase
        .from("admins")
        .select("*, profile:profiles(*), assigned_city:cities(name), assigned_state:states(name)");

      const { data, error } = await query.order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
  });

  // Create Admin Mutation
  const createAdminMutation = useMutation({
    mutationFn: async () => {
      const supabase = createClient();
      const newProfileId = crypto.randomUUID();

      // 1. Create Profile
      const { error: pErr } = await supabase.from("profiles").insert({
        id: newProfileId,
        email: formData.email,
        full_name: formData.full_name,
        role: formData.admin_type as any,
        status: "active",
      });

      if (pErr) throw pErr;

      // 2. Create Admin Assignment
      const { error: aErr } = await supabase.from("admins").insert({
        profile_id: newProfileId,
        admin_type: formData.admin_type as any,
        assigned_state_id: formData.state_id || null,
        assigned_city_id: formData.city_id || null,
        status: "active",
      });

      if (aErr) throw aErr;

      await logAudit({
        action: "CREATE_ADMINISTRATOR",
        target_entity: "admins",
        target_id: newProfileId,
        payload: formData,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admins-list"] });
      setCreateModalOpen(false);
      setFormData({ email: "", full_name: "", admin_type: "regional_admin", state_id: "", city_id: "" });
    },
  });

  // Update Admin Mutation
  const updateAdminMutation = useMutation({
    mutationFn: async () => {
      if (!selectedAdmin) return;
      const supabase = createClient();

      if (editFormData.profile_id) {
        const { error: pErr } = await supabase
          .from("profiles")
          .update({
            full_name: editFormData.full_name,
            email: editFormData.email,
            role: editFormData.admin_type as any,
            status: editFormData.status as any,
            updated_at: new Date().toISOString(),
          })
          .eq("id", editFormData.profile_id);
        if (pErr) throw pErr;
      }

      const { error: aErr } = await supabase
        .from("admins")
        .update({
          admin_type: editFormData.admin_type as any,
          assigned_state_id: editFormData.state_id || null,
          assigned_city_id: editFormData.city_id || null,
          status: editFormData.status as any,
          updated_at: new Date().toISOString(),
        })
        .eq("id", editFormData.id);

      if (aErr) throw aErr;

      await logAudit({
        action: "UPDATE_ADMINISTRATOR",
        target_entity: "admins",
        target_id: editFormData.id,
        payload: editFormData,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admins-list"] });
      setEditAdminModalOpen(false);
      setSelectedAdmin(null);
    },
  });

  // Delete Admin Mutation
  const deleteAdminMutation = useMutation({
    mutationFn: async (id: string) => {
      const supabase = createClient();
      const { error } = await supabase.from("admins").delete().eq("id", id);
      if (error) throw error;
      await logAudit({
        action: "DELETE_ADMINISTRATOR",
        target_entity: "admins",
        target_id: id,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admins-list"] });
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Administrator Management
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Provision regional admins, assign city/state boundaries, and manage privilege delegation.
          </p>
        </div>
        <Button size="sm" onClick={() => setCreateModalOpen(true)} className="text-xs gap-1.5 bg-white text-zinc-950 hover:bg-zinc-200">
          <Plus className="h-3.5 w-3.5" />
          Create Admin
        </Button>
      </div>

      <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Admin Profile</TableHead>
                <TableHead>Admin Type</TableHead>
                <TableHead>Assigned Region</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Assigned Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><div className="h-4 w-32 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-20 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-24 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-16 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-24 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-8 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse ml-auto" /></TableCell>
                  </TableRow>
                ))
              ) : adminsData && adminsData.length > 0 ? (
                adminsData.map((adm: any) => (
                  <TableRow key={adm.id}>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-semibold text-zinc-900 dark:text-zinc-100">{adm.profile?.full_name || "Admin"}</span>
                        <span className="text-zinc-500 font-mono text-[11px]">{adm.profile?.email}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="capitalize text-[10px]">
                        {adm.admin_type.replace(/_/g, " ")}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-zinc-600 dark:text-zinc-400">
                      {adm.assigned_city?.name ? `${adm.assigned_city.name}, ${adm.assigned_state?.name || ""}` : adm.assigned_state?.name || "Global Scope"}
                    </TableCell>
                    <TableCell>
                      <Badge variant={adm.status === "active" ? "active" : "suspended"} className="capitalize text-[10px]">
                        {adm.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-zinc-500">
                      {formatDate(adm.created_at)}
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-7 w-7">
                            <MoreVertical className="h-4 w-4 text-zinc-500" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48">
                          <DropdownMenuLabel>Admin Actions</DropdownMenuLabel>
                          <DropdownMenuItem onClick={() => {
                            setSelectedAdmin(adm);
                            setEditFormData({
                              id: adm.id,
                              profile_id: adm.profile_id || adm.profile?.id || "",
                              full_name: adm.profile?.full_name || "",
                              email: adm.profile?.email || "",
                              admin_type: adm.admin_type || "regional_admin",
                              state_id: adm.assigned_state_id || "",
                              city_id: adm.assigned_city_id || "",
                              status: adm.status || "active",
                            });
                            setEditAdminModalOpen(true);
                          }}>
                            <UserCheck className="mr-2 h-3.5 w-3.5 text-blue-500" />
                            Edit Details & Role
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => deleteAdminMutation.mutate(adm.id)} className="text-red-600">
                            <Trash2 className="mr-2 h-3.5 w-3.5" />
                            Remove Admin
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="h-32 text-center text-xs text-zinc-500">
                    No administrators provisioned in database.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Create Admin Dialog */}
      <Dialog open={createModalOpen} onOpenChange={setCreateModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Provision Administrator</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2 text-xs">
            <div className="space-y-1">
              <label className="font-medium text-zinc-700 dark:text-zinc-300">Full Name</label>
              <Input
                placeholder="Sarah Admin"
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <label className="font-medium text-zinc-700 dark:text-zinc-300">Email Address</label>
              <Input
                type="email"
                placeholder="sarah@trash2treasure.org"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <label className="font-medium text-zinc-700 dark:text-zinc-300">Admin Role Type</label>
              <Select value={formData.admin_type} onValueChange={(val) => setFormData({ ...formData, admin_type: val })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="regional_admin">Regional Admin</SelectItem>
                  <SelectItem value="super_admin">Super Admin</SelectItem>
                  <SelectItem value="moderator">Moderator</SelectItem>
                  <SelectItem value="support">Support Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <label className="font-medium text-zinc-700 dark:text-zinc-300">Assigned State</label>
              <Select value={formData.state_id} onValueChange={(val) => setFormData({ ...formData, state_id: val })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select State (Optional)" />
                </SelectTrigger>
                <SelectContent>
                  {locations?.states.map((st: any) => (
                    <SelectItem key={st.id} value={st.id}>{st.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={() => createAdminMutation.mutate()} disabled={createAdminMutation.isPending}>
              {createAdminMutation.isPending ? "Provisioning..." : "Provision Admin"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Admin Dialog */}
      <Dialog open={editAdminModalOpen} onOpenChange={setEditAdminModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Administrator Details & Role</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2 text-xs">
            <div className="space-y-1">
              <label className="font-medium text-zinc-700 dark:text-zinc-300">Full Name</label>
              <Input
                placeholder="Full Name"
                value={editFormData.full_name}
                onChange={(e) => setEditFormData({ ...editFormData, full_name: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <label className="font-medium text-zinc-700 dark:text-zinc-300">Email Address</label>
              <Input
                type="email"
                placeholder="Email Address"
                value={editFormData.email}
                onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <label className="font-medium text-zinc-700 dark:text-zinc-300">Admin Role / Type</label>
              <Select value={editFormData.admin_type} onValueChange={(val) => setEditFormData({ ...editFormData, admin_type: val })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="regional_admin">Regional Admin</SelectItem>
                  <SelectItem value="super_admin">Super Admin</SelectItem>
                  <SelectItem value="moderator">Moderator</SelectItem>
                  <SelectItem value="support">Support Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <label className="font-medium text-zinc-700 dark:text-zinc-300">Account Status</label>
              <Select value={editFormData.status} onValueChange={(val) => setEditFormData({ ...editFormData, status: val })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="suspended">Suspended</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <label className="font-medium text-zinc-700 dark:text-zinc-300">Assigned State</label>
              <Select value={editFormData.state_id} onValueChange={(val) => setEditFormData({ ...editFormData, state_id: val })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select State (Optional)" />
                </SelectTrigger>
                <SelectContent>
                  {locations?.states.map((st: any) => (
                    <SelectItem key={st.id} value={st.id}>{st.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setEditAdminModalOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={() => updateAdminMutation.mutate()} disabled={updateAdminMutation.isPending}>
              {updateAdminMutation.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
