"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Building2,
  Search,
  Plus,
  CheckCircle,
  XCircle,
  Ban,
  Trash2,
  Eye,
  FileText,
  ShieldCheck,
  MoreVertical,
  MapPin,
  RefreshCw,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { logAudit } from "@/lib/audit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { formatDate, formatCurrency, formatNumber } from "@/lib/utils";

export function BusinessManagement() {
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [page, setPage] = useState(1);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [editBusinessModalOpen, setEditBusinessModalOpen] = useState(false);
  const [selectedBusiness, setSelectedBusiness] = useState<any>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [editBusinessData, setEditBusinessData] = useState({
    id: "",
    profile_id: "",
    company_name: "",
    registration_number: "",
    tax_id: "",
    address: "",
    verification_status: "approved",
    status: "active",
    role: "business",
  });

  const queryClient = useQueryClient();
  const router = useRouter();

  // Fetch Businesses
  const { data: businessData, isLoading, refetch } = useQuery({
    queryKey: ["businesses-list", search, activeTab, page],
    queryFn: async () => {
      const supabase = createClient();
      let query = supabase
        .from("businesses")
        .select("*, city:cities(name), state:states(name)", { count: "exact" });

      if (search) {
        query = query.ilike("company_name", `%${search}%`);
      }

      if (activeTab === "pending") {
        query = query.eq("verification_status", "pending");
      } else if (activeTab === "approved") {
        query = query.eq("verification_status", "approved");
      }

      const pageSize = 10;
      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;

      const { data, count, error } = await query
        .order("created_at", { ascending: false })
        .range(from, to);

      if (error) throw error;
      return { businesses: data || [], total: count || 0 };
    },
  });

  // Approve Mutation
  const approveMutation = useMutation({
    mutationFn: async (id: string) => {
      const supabase = createClient();
      const { error } = await supabase
        .from("businesses")
        .update({
          verification_status: "approved",
          status: "active",
          updated_at: new Date().toISOString(),
        })
        .eq("id", id);

      if (error) throw error;

      await logAudit({
        action: "APPROVE_BUSINESS",
        target_entity: "businesses",
        target_id: id,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["businesses-list"] });
    },
  });

  // Reject Mutation
  const rejectMutation = useMutation({
    mutationFn: async () => {
      if (!selectedBusiness) return;
      const supabase = createClient();
      const { error } = await supabase
        .from("businesses")
        .update({
          verification_status: "rejected",
          status: "rejected",
          rejection_reason: rejectionReason,
          updated_at: new Date().toISOString(),
        })
        .eq("id", selectedBusiness.id);

      if (error) throw error;

      await logAudit({
        action: "REJECT_BUSINESS",
        target_entity: "businesses",
        target_id: selectedBusiness.id,
        payload: { reason: rejectionReason },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["businesses-list"] });
      setRejectDialogOpen(false);
      setSelectedBusiness(null);
      setRejectionReason("");
    },
  });

  // Update Business Details Mutation
  const updateBusinessMutation = useMutation({
    mutationFn: async () => {
      if (!editBusinessData.id) return;
      const supabase = createClient();

      const { error: bErr } = await supabase
        .from("businesses")
        .update({
          company_name: editBusinessData.company_name,
          registration_number: editBusinessData.registration_number,
          tax_id: editBusinessData.tax_id,
          address: editBusinessData.address,
          verification_status: editBusinessData.verification_status as any,
          status: editBusinessData.status as any,
          updated_at: new Date().toISOString(),
        })
        .eq("id", editBusinessData.id);

      if (bErr) throw bErr;

      if (editBusinessData.profile_id) {
        const { error: pErr } = await supabase
          .from("profiles")
          .update({
            role: editBusinessData.role as any,
            status: editBusinessData.status as any,
            updated_at: new Date().toISOString(),
          })
          .eq("id", editBusinessData.profile_id);
        if (pErr) throw pErr;
      }

      await logAudit({
        action: "UPDATE_BUSINESS_DETAILS",
        target_entity: "businesses",
        target_id: editBusinessData.id,
        payload: editBusinessData,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["businesses-list"] });
      setEditBusinessModalOpen(false);
    },
  });

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Business Management & Verification
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Approve partner recyclers, inspect licenses/KYC documents, monitor collection revenue and assign local admins.
          </p>
        </div>
      </div>

      {/* Tabs & Search Header */}
      <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <CardContent className="p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full sm:w-auto">
            <TabsList className="bg-zinc-100 dark:bg-zinc-900 p-1">
              <TabsTrigger value="all" className="text-xs">All Entities</TabsTrigger>
              <TabsTrigger value="pending" className="text-xs">Pending Verification</TabsTrigger>
              <TabsTrigger value="approved" className="text-xs">Approved Partners</TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
            <Input
              placeholder="Search company name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-9 text-xs"
            />
          </div>
        </CardContent>
      </Card>

      {/* Table Card */}
      <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Company Name</TableHead>
                <TableHead>Reg Number</TableHead>
                <TableHead>Verification</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Waste Collected</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><div className="h-4 w-32 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-20 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-16 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-24 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-16 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-8 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse ml-auto" /></TableCell>
                  </TableRow>
                ))
              ) : businessData?.businesses && businessData.businesses.length > 0 ? (
                businessData.businesses.map((b: any) => (
                  <TableRow key={b.id}>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-semibold text-zinc-900 dark:text-zinc-100">{b.company_name}</span>
                        <span className="text-zinc-500 font-mono text-[11px]">Tax ID: {b.tax_id || "N/A"}</span>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-zinc-600 dark:text-zinc-400">
                      {b.registration_number || "Pending"}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          b.verification_status === "approved"
                            ? "active"
                            : b.verification_status === "pending"
                            ? "pending"
                            : "suspended"
                        }
                        className="capitalize text-[10px]"
                      >
                        {b.verification_status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-zinc-600 dark:text-zinc-400">
                      {b.city?.name ? `${b.city.name}, ${b.state?.name || ""}` : "Not Set"}
                    </TableCell>
                    <TableCell className="font-mono text-xs font-semibold">
                      {formatNumber(b.total_waste_collected_kg || 0)} kg
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-7 w-7">
                            <MoreVertical className="h-4 w-4 text-zinc-500" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48">
                          <DropdownMenuLabel>Business Actions</DropdownMenuLabel>
                          <DropdownMenuItem onClick={() => {
                            setSelectedBusiness(b);
                            setEditBusinessData({
                              id: b.id,
                              profile_id: b.profile_id || "",
                              company_name: b.company_name || "",
                              registration_number: b.registration_number || "",
                              tax_id: b.tax_id || "",
                              address: b.address || "",
                              verification_status: b.verification_status || "approved",
                              status: b.status || "active",
                              role: b.profile?.role || "business",
                            });
                            setEditBusinessModalOpen(true);
                          }}>
                            <FileText className="mr-2 h-3.5 w-3.5 text-blue-500" />
                            Edit Details & Role
                          </DropdownMenuItem>
                          {b.verification_status === "pending" && (
                            <>
                              <DropdownMenuItem onClick={() => approveMutation.mutate(b.id)}>
                                <CheckCircle className="mr-2 h-3.5 w-3.5 text-emerald-500" />
                                Approve Partner
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => { setSelectedBusiness(b); setRejectDialogOpen(true); }}>
                                <XCircle className="mr-2 h-3.5 w-3.5 text-rose-500" />
                                Reject Application
                              </DropdownMenuItem>
                            </>
                          )}
                          <DropdownMenuItem onClick={() => router.push(`/businesses/${b.id}`)}>
                            <Eye className="mr-2 h-3.5 w-3.5 text-zinc-500" />
                            View Documents & KYC
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="h-32 text-center text-xs text-zinc-500">
                    No business entities found in database.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Reject Business Dialog */}
      <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Reject Business Partner Application</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2 text-xs">
            <p className="text-zinc-500">
              Provide an official compliance reason for rejecting <strong>{selectedBusiness?.company_name}</strong>.
            </p>
            <Input
              placeholder="e.g. Invalid tax ID document / Expired license..."
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setRejectDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" size="sm" onClick={() => rejectMutation.mutate()} disabled={!rejectionReason}>
              Confirm Rejection
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Business Dialog */}
      <Dialog open={editBusinessModalOpen} onOpenChange={setEditBusinessModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Business Details & Role</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2 text-xs">
            <div className="space-y-1">
              <label className="font-medium text-zinc-700 dark:text-zinc-300">Company Name</label>
              <Input
                placeholder="Company Name"
                value={editBusinessData.company_name}
                onChange={(e) => setEditBusinessData({ ...editBusinessData, company_name: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <label className="font-medium text-zinc-700 dark:text-zinc-300">Registration Number</label>
              <Input
                placeholder="Registration Number"
                value={editBusinessData.registration_number}
                onChange={(e) => setEditBusinessData({ ...editBusinessData, registration_number: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <label className="font-medium text-zinc-700 dark:text-zinc-300">Tax ID</label>
              <Input
                placeholder="Tax ID"
                value={editBusinessData.tax_id}
                onChange={(e) => setEditBusinessData({ ...editBusinessData, tax_id: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <label className="font-medium text-zinc-700 dark:text-zinc-300">Verification Status</label>
              <Select value={editBusinessData.verification_status} onValueChange={(val) => setEditBusinessData({ ...editBusinessData, verification_status: val })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <label className="font-medium text-zinc-700 dark:text-zinc-300">Account Status</label>
              <Select value={editBusinessData.status} onValueChange={(val) => setEditBusinessData({ ...editBusinessData, status: val })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="suspended">Suspended</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setEditBusinessModalOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={() => updateBusinessMutation.mutate()} disabled={updateBusinessMutation.isPending}>
              {updateBusinessMutation.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
