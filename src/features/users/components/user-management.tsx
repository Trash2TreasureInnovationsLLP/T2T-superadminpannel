"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Users,
  Search,
  Plus,
  Download,
  Upload,
  Filter,
  MoreVertical,
  Shield,
  Ban,
  CheckCircle,
  Key,
  Trash2,
  Eye,
  UserCheck,
  Building,
  RefreshCw,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { logAudit } from "@/lib/audit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { exportToCSV, formatDate, formatNumber } from "@/lib/utils";

export function UserManagement() {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editRoleModalOpen, setEditRoleModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [selectedRole, setSelectedRole] = useState("user");

  // Form State
  const [formData, setFormData] = useState({
    email: "",
    full_name: "",
    phone: "",
    role: "user",
    status: "active",
  });

  const queryClient = useQueryClient();
  const router = useRouter();

  // Fetch Users from Supabase
  const { data: usersData, isLoading, refetch } = useQuery({
    queryKey: ["users-list", search, roleFilter, statusFilter, page],
    queryFn: async () => {
      const supabase = createClient();
      let query = supabase
        .from("profiles")
        .select("*, city:cities(name), state:states(name)", { count: "exact" });

      if (search) {
        query = query.or(`full_name.ilike.%${search}%,email.ilike.%${search}%`);
      }
      if (roleFilter !== "all") {
        query = query.eq("role", roleFilter);
      }
      if (statusFilter !== "all") {
        query = query.eq("status", statusFilter);
      }

      const pageSize = 10;
      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;

      const { data, count, error } = await query
        .order("created_at", { ascending: false })
        .range(from, to);

      if (error) throw error;

      return { users: data || [], total: count || 0, pageSize };
    },
  });

  // Create User Action
  const createMutation = useMutation({
    mutationFn: async () => {
      const supabase = createClient();
      // Generate synthetic ID for profile in database
      const newId = crypto.randomUUID();
      const { data, error } = await supabase.from("profiles").insert({
        id: newId,
        email: formData.email,
        full_name: formData.full_name,
        phone: formData.phone,
        role: formData.role as any,
        status: formData.status as any,
      }).select().single();

      if (error) throw error;

      await logAudit({
        action: "CREATE_USER",
        target_entity: "profiles",
        target_id: newId,
        payload: formData,
      });

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users-list"] });
      setCreateModalOpen(false);
      setFormData({ email: "", full_name: "", phone: "", role: "user", status: "active" });
    },
  });

  // Update User Status Mutation
  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const supabase = createClient();
      const { error } = await supabase
        .from("profiles")
        .update({ status: status as any, updated_at: new Date().toISOString() })
        .eq("id", id);

      if (error) throw error;

      await logAudit({
        action: `USER_STATUS_CHANGE_${status.toUpperCase()}`,
        target_entity: "profiles",
        target_id: id,
        payload: { status },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users-list"] });
    },
  });

  // Update User Role Mutation
  const updateRoleMutation = useMutation({
    mutationFn: async ({ id, role }: { id: string; role: string }) => {
      const supabase = createClient();
      const { error } = await supabase
        .from("profiles")
        .update({ role: role as any, updated_at: new Date().toISOString() })
        .eq("id", id);

      if (error) throw error;

      await logAudit({
        action: "UPDATE_USER_ROLE",
        target_entity: "profiles",
        target_id: id,
        payload: { role },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users-list"] });
      setEditRoleModalOpen(false);
    },
  });

  // Delete User Mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const supabase = createClient();
      const { error } = await supabase.from("profiles").delete().eq("id", id);
      if (error) throw error;

      await logAudit({
        action: "DELETE_USER",
        target_entity: "profiles",
        target_id: id,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users-list"] });
    },
  });

  // Login As Impersonation Mutation
  const handleImpersonate = async (user: any) => {
    await logAudit({
      action: "LOGIN_AS_IMPERSONATE",
      target_entity: "profiles",
      target_id: user.id,
      payload: { target_email: user.email, target_role: user.role },
    });
    alert(`Impersonation session logged for ${user.email}. Switched target context.`);
  };

  const handleExportCSV = () => {
    if (!usersData?.users.length) return;
    const exportRows = usersData.users.map((u) => ({
      ID: u.id,
      Name: u.full_name,
      Email: u.email,
      Phone: u.phone,
      Role: u.role,
      Status: u.status,
      City: u.city?.name || "N/A",
      State: u.state?.name || "N/A",
      Created_At: u.created_at,
    }));
    exportToCSV("t2t_users_export.csv", exportRows);
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            User Management
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Manage system profiles, assign roles, grant permissions, suspend accounts, and view user metrics.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleExportCSV} className="text-xs gap-1.5">
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </Button>
          <Button size="sm" onClick={() => setCreateModalOpen(true)} className="text-xs gap-1.5 bg-white text-zinc-950 hover:bg-zinc-200">
            <Plus className="h-3.5 w-3.5" />
            Create User
          </Button>
        </div>
      </div>

      {/* Filter and Search Card */}
      <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <CardContent className="p-4 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
            <Input
              placeholder="Search by full name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-9 text-xs"
            />
          </div>

          <Select value={roleFilter} onValueChange={setRoleFilter}>
            <SelectTrigger className="w-[140px] h-9 text-xs">
              <SelectValue placeholder="Role" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Roles</SelectItem>
              <SelectItem value="super_admin">Super Admin</SelectItem>
              <SelectItem value="regional_admin">Regional Admin</SelectItem>
              <SelectItem value="business_admin">Business Admin</SelectItem>
              <SelectItem value="user">User</SelectItem>
            </SelectContent>
          </Select>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[140px] h-9 text-xs">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="suspended">Suspended</SelectItem>
              <SelectItem value="banned">Banned</SelectItem>
            </SelectContent>
          </Select>

          <Button variant="ghost" size="sm" onClick={() => refetch()} className="h-9 px-3 text-xs">
            <RefreshCw className="h-3.5 w-3.5" />
          </Button>
        </CardContent>
      </Card>

      {/* Users Table Card */}
      <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User / Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Registered</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-4 w-36" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-8 ml-auto" /></TableCell>
                  </TableRow>
                ))
              ) : usersData?.users && usersData.users.length > 0 ? (
                usersData.users.map((u: any) => (
                  <TableRow key={u.id}>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-semibold text-zinc-900 dark:text-zinc-100">{u.full_name || "N/A"}</span>
                        <span className="text-zinc-500 font-mono text-[11px]">{u.email}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="capitalize text-[10px] font-mono">
                        {u.role}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          u.status === "active"
                            ? "active"
                            : u.status === "pending"
                            ? "pending"
                            : "suspended"
                        }
                        className="capitalize text-[10px]"
                      >
                        {u.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-zinc-600 dark:text-zinc-400">
                      {u.city?.name ? `${u.city.name}, ${u.state?.name || ""}` : "Not Set"}
                    </TableCell>
                    <TableCell className="text-xs text-zinc-500">
                      {formatDate(u.created_at)}
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-7 w-7">
                            <MoreVertical className="h-4 w-4 text-zinc-500" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-44">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuItem onClick={() => router.push(`/users/${u.id}`)}>
                            <Eye className="mr-2 h-3.5 w-3.5 text-zinc-500" />
                            View Profile
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleImpersonate(u)}>
                            <UserCheck className="mr-2 h-3.5 w-3.5 text-amber-500" />
                            Login As User
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => {
                            setSelectedUser(u);
                            setSelectedRole(u.role);
                            setEditRoleModalOpen(true);
                          }}>
                            <Shield className="mr-2 h-3.5 w-3.5 text-blue-500" />
                            Edit Role
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          {u.status === "active" ? (
                            <DropdownMenuItem onClick={() => updateStatusMutation.mutate({ id: u.id, status: "suspended" })}>
                              <Ban className="mr-2 h-3.5 w-3.5 text-rose-500" />
                              Suspend
                            </DropdownMenuItem>
                          ) : (
                            <DropdownMenuItem onClick={() => updateStatusMutation.mutate({ id: u.id, status: "active" })}>
                              <CheckCircle className="mr-2 h-3.5 w-3.5 text-emerald-500" />
                              Activate
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem onClick={() => deleteMutation.mutate(u.id)} className="text-red-600">
                            <Trash2 className="mr-2 h-3.5 w-3.5" />
                            Delete Account
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="h-32 text-center text-xs text-zinc-500">
                    No users matching criteria found in database.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>

          {/* Pagination Controls */}
          {usersData && usersData.total > 0 && (
            <div className="flex items-center justify-between border-t border-zinc-200 px-4 py-3 dark:border-zinc-800">
              <span className="text-xs text-zinc-500">
                Showing {((page - 1) * 10) + 1} to {Math.min(page * 10, usersData.total)} of {usersData.total} entries
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page === 1}
                  onClick={() => setPage(page - 1)}
                  className="h-8 text-xs"
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page * 10 >= usersData.total}
                  onClick={() => setPage(page + 1)}
                  className="h-8 text-xs"
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create User Dialog Modal */}
      <Dialog open={createModalOpen} onOpenChange={setCreateModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Create New Platform Profile</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2 text-xs">
            <div className="space-y-1">
              <label className="font-medium text-zinc-700 dark:text-zinc-300">Full Name</label>
              <Input
                placeholder="John Doe"
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <label className="font-medium text-zinc-700 dark:text-zinc-300">Email Address</label>
              <Input
                type="email"
                placeholder="john@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <label className="font-medium text-zinc-700 dark:text-zinc-300">Phone Number</label>
              <Input
                placeholder="+1 (555) 000-0000"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <label className="font-medium text-zinc-700 dark:text-zinc-300">System Role</label>
              <Select value={formData.role} onValueChange={(val) => setFormData({ ...formData, role: val })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="user">User (Recycler)</SelectItem>
                  <SelectItem value="business_admin">Business Admin</SelectItem>
                  <SelectItem value="regional_admin">Regional Admin</SelectItem>
                  <SelectItem value="super_admin">Super Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={() => createMutation.mutate()} disabled={createMutation.isPending}>
              {createMutation.isPending ? "Creating..." : "Save Profile"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Role Dialog Modal */}
      <Dialog open={editRoleModalOpen} onOpenChange={setEditRoleModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit User Role</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2 text-xs">
            {selectedUser && (
              <div className="mb-4">
                <p className="font-semibold text-zinc-900 dark:text-zinc-50">{selectedUser.full_name}</p>
                <p className="text-zinc-500">{selectedUser.email}</p>
              </div>
            )}
            <div className="space-y-1">
              <label className="font-medium text-zinc-700 dark:text-zinc-300">System Role</label>
              <Select value={selectedRole} onValueChange={setSelectedRole}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="user">User (Recycler)</SelectItem>
                  <SelectItem value="business_admin">Business Admin</SelectItem>
                  <SelectItem value="regional_admin">Regional Admin</SelectItem>
                  <SelectItem value="super_admin">Super Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setEditRoleModalOpen(false)}>
              Cancel
            </Button>
            <Button 
              size="sm" 
              onClick={() => {
                if (selectedUser) {
                  updateRoleMutation.mutate({ id: selectedUser.id, role: selectedRole });
                }
              }} 
              disabled={updateRoleMutation.isPending}
            >
              {updateRoleMutation.isPending ? "Saving..." : "Save Role"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
