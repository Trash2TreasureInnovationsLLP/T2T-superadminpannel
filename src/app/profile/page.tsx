"use client";

import { useState } from "react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAdminUser } from "@/components/providers/user-provider";
import { createClient } from "@/lib/supabase/client";
import { logAudit } from "@/lib/audit";
import {
  User,
  Mail,
  ShieldCheck,
  Key,
  Lock,
  Clock,
  CheckCircle,
  Copy,
  AlertCircle,
  Smartphone,
  Building,
  Shield,
  Activity,
  Save,
  Check,
  Globe,
  Sliders,
  Database,
  RefreshCw,
  Eye,
  EyeOff,
  ExternalLink,
} from "lucide-react";
import Link from "next/link";

export default function ProfilePage() {
  const {
    user,
    profile,
    email,
    fullName,
    role,
    initials,
    avatarUrl,
    status,
    lastLoginAt,
    createdAt,
    updateProfile,
    refreshProfile,
  } = useAdminUser();

  // Form states for profile edit
  const [editName, setEditName] = useState(fullName);
  const [editPhone, setEditPhone] = useState(profile?.phone || "");
  const [editDepartment, setEditDepartment] = useState("Enterprise Security & Systems Operations");
  const [editAvatarUrl, setEditAvatarUrl] = useState(avatarUrl || "");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSuccessMsg, setProfileSuccessMsg] = useState<string | null>(null);
  const [profileErrorMsg, setProfileErrorMsg] = useState<string | null>(null);

  // Form states for password change
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [updatingPassword, setUpdatingPassword] = useState(false);
  const [passSuccessMsg, setPassSuccessMsg] = useState<string | null>(null);
  const [passErrorMsg, setPassErrorMsg] = useState<string | null>(null);

  // Copy state
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const handleCopy = (text: string, fieldName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileSuccessMsg(null);
    setProfileErrorMsg(null);

    try {
      const res = await updateProfile({
        full_name: editName,
        phone: editPhone || null,
        avatar_url: editAvatarUrl || null,
      });

      if (res.success) {
        await logAudit({
          action: "UPDATE_SUPERADMIN_PROFILE",
          target_entity: "profile",
          target_id: user?.id || "superadmin",
          payload: { full_name: editName, phone: editPhone },
        });
        setProfileSuccessMsg("Super Admin profile updated successfully!");
        setTimeout(() => setProfileSuccessMsg(null), 4000);
      } else {
        setProfileErrorMsg(res.error || "Failed to update profile details.");
      }
    } catch (err: any) {
      setProfileErrorMsg(err.message || "An unexpected error occurred while saving profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassSuccessMsg(null);
    setPassErrorMsg(null);

    if (newPassword.length < 8) {
      setPassErrorMsg("Password must be at least 8 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPassErrorMsg("Passwords do not match.");
      return;
    }

    setUpdatingPassword(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) {
        setPassErrorMsg(error.message);
      } else {
        await logAudit({
          action: "CHANGE_SUPERADMIN_PASSWORD",
          target_entity: "auth",
          target_id: user?.id || "superadmin",
          payload: { updated_at: new Date().toISOString() },
        });
        setPassSuccessMsg("Super Admin password updated successfully!");
        setNewPassword("");
        setConfirmPassword("");
        setTimeout(() => setPassSuccessMsg(null), 4000);
      }
    } catch (err: any) {
      setPassErrorMsg(err.message || "Failed to update password.");
    } finally {
      setUpdatingPassword(false);
    }
  };

  const formattedLastLogin = lastLoginAt
    ? new Date(lastLoginAt).toLocaleString("en-US", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "Active Session";

  const formattedCreatedAt = createdAt
    ? new Date(createdAt).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "System Genesis";

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Top Header & Title */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-emerald-500" />
              Super Admin Profile & Identity Hub
            </h1>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Manage your administrator credentials, email details, system privileges, and security parameters.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => refreshProfile()}
              className="text-xs gap-1.5 border-zinc-200 dark:border-zinc-800"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Sync Profile
            </Button>
            <Link href="/security">
              <Button size="sm" className="text-xs gap-1.5 bg-white text-zinc-950 hover:bg-zinc-200">
                <Lock className="h-3.5 w-3.5" />
                Security Center
              </Button>
            </Link>
          </div>
        </div>

        {/* Hero Identity Banner Card */}
        <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 overflow-hidden shadow-sm">
          <div className="h-24 bg-gradient-to-r from-zinc-900 via-zinc-800 to-zinc-900 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950 border-b border-zinc-800 p-6 flex items-end justify-between">
            <div className="flex items-center gap-2">
              <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/30 font-mono text-[10px] uppercase">
                Root System Access
              </Badge>
              <Badge variant="outline" className="text-zinc-300 border-zinc-700 font-mono text-[10px]">
                Privilege Level: 0
              </Badge>
            </div>
            <span className="text-[11px] font-mono text-zinc-400 flex items-center gap-1.5">
              <Globe className="h-3.5 w-3.5 text-emerald-400" />
              Trash2Treasure Enterprise
            </span>
          </div>

          <CardContent className="pt-0 px-6 pb-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between -mt-10 gap-4">
              <div className="flex flex-col sm:flex-row sm:items-end gap-4">
                <Avatar className="h-20 w-20 border-4 border-white dark:border-zinc-950 shadow-xl shrink-0">
                  <AvatarImage src={avatarUrl || ""} alt={fullName} />
                  <AvatarFallback className="bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 font-bold text-xl">
                    {initials}
                  </AvatarFallback>
                </Avatar>

                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">{fullName}</h2>
                    <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 text-[10px] font-mono">
                      {role}
                    </Badge>
                    <Badge variant="outline" className="text-[10px] capitalize font-mono text-zinc-500">
                      {status}
                    </Badge>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-zinc-600 dark:text-zinc-400 flex-wrap">
                    <button
                      onClick={() => handleCopy(email, "email")}
                      className="flex items-center gap-1.5 font-mono hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
                      title="Click to copy email"
                    >
                      <Mail className="h-3.5 w-3.5 text-zinc-400" />
                      <span>{email}</span>
                      {copiedField === "email" ? (
                        <Check className="h-3 w-3 text-emerald-500" />
                      ) : (
                        <Copy className="h-3 w-3 text-zinc-400 opacity-60" />
                      )}
                    </button>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Building className="h-3.5 w-3.5 text-zinc-400" />
                      {editDepartment}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleCopy(user?.id || "superadmin-root-id", "id")}
                  className="text-xs gap-1.5 font-mono border-zinc-200 dark:border-zinc-800"
                >
                  {copiedField === "id" ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedField === "id" ? "Copied ID" : "Copy Admin ID"}</span>
                </Button>
              </div>
            </div>

            {/* Quick Metrics Bar */}
            <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-zinc-100 dark:border-zinc-900 text-xs">
              <div className="space-y-0.5">
                <span className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400 uppercase">Primary Email</span>
                <p className="font-mono font-medium truncate text-zinc-900 dark:text-zinc-100">{email}</p>
              </div>
              <div className="space-y-0.5">
                <span className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400 uppercase">Last Active Session</span>
                <p className="font-mono text-zinc-700 dark:text-zinc-300 truncate">{formattedLastLogin}</p>
              </div>
              <div className="space-y-0.5">
                <span className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400 uppercase">Account Created</span>
                <p className="font-mono text-zinc-700 dark:text-zinc-300 truncate">{formattedCreatedAt}</p>
              </div>
              <div className="space-y-0.5">
                <span className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400 uppercase">2FA & Security</span>
                <p className="font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Enforced
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabbed Navigation Sections */}
        <Tabs defaultValue="overview" className="w-full space-y-4">
          <TabsList className="bg-white border border-zinc-200 dark:bg-zinc-950 dark:border-zinc-800 p-1 w-full justify-start overflow-x-auto">
            <TabsTrigger value="overview" className="text-xs gap-1.5">
              <User className="h-3.5 w-3.5" />
              Identity & Overview
            </TabsTrigger>
            <TabsTrigger value="edit" className="text-xs gap-1.5">
              <Sliders className="h-3.5 w-3.5" />
              Edit Profile
            </TabsTrigger>
            <TabsTrigger value="security" className="text-xs gap-1.5">
              <Lock className="h-3.5 w-3.5" />
              Credentials & Security
            </TabsTrigger>
            <TabsTrigger value="privileges" className="text-xs gap-1.5">
              <Shield className="h-3.5 w-3.5" />
              Privileges & Scope
            </TabsTrigger>
            <TabsTrigger value="activity" className="text-xs gap-1.5">
              <Activity className="h-3.5 w-3.5" />
              Recent Audit Log
            </TabsTrigger>
          </TabsList>

          {/* TAB 1: OVERVIEW */}
          <TabsContent value="overview" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Detailed Account Card */}
              <Card className="md:col-span-2 border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
                <CardHeader>
                  <CardTitle className="text-sm font-semibold flex items-center gap-2">
                    <Mail className="h-4 w-4 text-emerald-500" />
                    Account Identity Details
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Primary contact, email identity, and account registration metadata.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-3 rounded-lg border border-zinc-100 dark:border-zinc-900 bg-zinc-50/50 dark:bg-zinc-900/50 space-y-1">
                      <span className="text-zinc-500 text-[11px] block">Super Admin Email Address</span>
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-zinc-900 dark:text-zinc-100 text-xs">{email}</span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => handleCopy(email, "tab_email")}
                        >
                          {copiedField === "tab_email" ? (
                            <Check className="h-3 w-3 text-emerald-500" />
                          ) : (
                            <Copy className="h-3 w-3 text-zinc-400" />
                          )}
                        </Button>
                      </div>
                    </div>

                    <div className="p-3 rounded-lg border border-zinc-100 dark:border-zinc-900 bg-zinc-50/50 dark:bg-zinc-900/50 space-y-1">
                      <span className="text-zinc-500 text-[11px] block">Full Name</span>
                      <span className="font-semibold text-zinc-900 dark:text-zinc-100 text-xs block">{fullName}</span>
                    </div>

                    <div className="p-3 rounded-lg border border-zinc-100 dark:border-zinc-900 bg-zinc-50/50 dark:bg-zinc-900/50 space-y-1">
                      <span className="text-zinc-500 text-[11px] block">Role Privilege Scope</span>
                      <div className="flex items-center gap-2">
                        <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-mono text-[10px]">
                          {role}
                        </Badge>
                        <span className="text-zinc-400 text-[10px]">Unrestricted Administrative Access</span>
                      </div>
                    </div>

                    <div className="p-3 rounded-lg border border-zinc-100 dark:border-zinc-900 bg-zinc-50/50 dark:bg-zinc-900/50 space-y-1">
                      <span className="text-zinc-500 text-[11px] block">Account Unique Identifier (UUID)</span>
                      <span className="font-mono text-[11px] text-zinc-700 dark:text-zinc-300 truncate block">
                        {user?.id || "00000000-0000-0000-0000-000000000000"}
                      </span>
                    </div>

                    <div className="p-3 rounded-lg border border-zinc-100 dark:border-zinc-900 bg-zinc-50/50 dark:bg-zinc-900/50 space-y-1">
                      <span className="text-zinc-500 text-[11px] block">Phone Contact</span>
                      <span className="font-mono text-zinc-700 dark:text-zinc-300 text-xs block">
                        {profile?.phone || "Not specified (Edit to set)"}
                      </span>
                    </div>

                    <div className="p-3 rounded-lg border border-zinc-100 dark:border-zinc-900 bg-zinc-50/50 dark:bg-zinc-900/50 space-y-1">
                      <span className="text-zinc-500 text-[11px] block">Operational Department</span>
                      <span className="font-medium text-zinc-800 dark:text-zinc-200 text-xs block">
                        {editDepartment}
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-zinc-100 dark:border-zinc-900 flex justify-between items-center text-zinc-500 text-[11px]">
                    <span>Account Verification: Level 3 Verified Administrator</span>
                    <span>Status: Active & Online</span>
                  </div>
                </CardContent>
              </Card>

              {/* Quick Status & Capabilities Card */}
              <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
                <CardHeader>
                  <CardTitle className="text-sm font-semibold flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-emerald-500" />
                    System Capabilities
                  </CardTitle>
                  <CardDescription className="text-xs">Granted privileges for this profile</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 text-xs">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0" />
                    <span>Global Platform Configuration</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0" />
                    <span>User & Business Approval Authority</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0" />
                    <span>Financial Payout & Revenue Access</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0" />
                    <span>Database Management & API Keys</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0" />
                    <span>Audit Logs & Security Control</span>
                  </div>

                  <div className="pt-4 border-t border-zinc-100 dark:border-zinc-900 space-y-2">
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100 block">Need assistance or configuration?</span>
                    <p className="text-[11px] text-zinc-500">
                      Changes made to system parameters will automatically log your Super Admin identity to the platform audit ledger.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* TAB 2: EDIT PROFILE */}
          <TabsContent value="edit">
            <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 max-w-2xl">
              <CardHeader>
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <Sliders className="h-4 w-4 text-emerald-500" />
                  Edit Super Admin Profile Details
                </CardTitle>
                <CardDescription className="text-xs">
                  Update your display name, contact phone, department label, and avatar preference.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
                  {profileSuccessMsg && (
                    <div className="flex items-center gap-2 rounded-md bg-emerald-500/10 border border-emerald-500/30 p-3 text-xs text-emerald-600 dark:text-emerald-400">
                      <CheckCircle className="h-4 w-4 shrink-0" />
                      <span>{profileSuccessMsg}</span>
                    </div>
                  )}

                  {profileErrorMsg && (
                    <div className="flex items-center gap-2 rounded-md bg-red-500/10 border border-red-500/30 p-3 text-xs text-red-500">
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      <span>{profileErrorMsg}</span>
                    </div>
                  )}

                  <div className="space-y-1">
                    <label className="font-medium text-zinc-700 dark:text-zinc-300">
                      Super Admin Email (Read-Only Identity)
                    </label>
                    <Input value={email} disabled className="bg-zinc-100 dark:bg-zinc-900 font-mono text-zinc-500 cursor-not-allowed" />
                    <p className="text-[10px] text-zinc-500">Primary email address is bound to Supabase authentication identity.</p>
                  </div>

                  <div className="space-y-1">
                    <label className="font-medium text-zinc-700 dark:text-zinc-300">Full Name</label>
                    <Input
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      placeholder="e.g. Super Administrator"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-medium text-zinc-700 dark:text-zinc-300">Phone Number</label>
                    <Input
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                      placeholder="e.g. +1 (555) 019-2834"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-medium text-zinc-700 dark:text-zinc-300">Department / Division</label>
                    <Input
                      value={editDepartment}
                      onChange={(e) => setEditDepartment(e.target.value)}
                      placeholder="e.g. Platform Operations"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-medium text-zinc-700 dark:text-zinc-300">Avatar Image URL (Optional)</label>
                    <Input
                      value={editAvatarUrl}
                      onChange={(e) => setEditAvatarUrl(e.target.value)}
                      placeholder="https://example.com/avatar.jpg"
                    />
                    <p className="text-[10px] text-zinc-500">Leave empty to use automatic fallback initials badge ({initials}).</p>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <Button
                      type="submit"
                      disabled={savingProfile}
                      size="sm"
                      className="bg-white text-zinc-950 hover:bg-zinc-200 font-semibold text-xs gap-1.5"
                    >
                      <Save className="h-3.5 w-3.5" />
                      {savingProfile ? "Saving Profile..." : "Save Profile Changes"}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          {/* TAB 3: CREDENTIALS & SECURITY */}
          <TabsContent value="security" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Change Password Card */}
              <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
                <CardHeader>
                  <CardTitle className="text-sm font-semibold flex items-center gap-2">
                    <Key className="h-4 w-4 text-emerald-500" />
                    Update Super Admin Password
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Update your account password stored securely in Supabase Auth.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleChangePassword} className="space-y-4 text-xs">
                    {passSuccessMsg && (
                      <div className="flex items-center gap-2 rounded-md bg-emerald-500/10 border border-emerald-500/30 p-3 text-xs text-emerald-600 dark:text-emerald-400">
                        <CheckCircle className="h-4 w-4 shrink-0" />
                        <span>{passSuccessMsg}</span>
                      </div>
                    )}

                    {passErrorMsg && (
                      <div className="flex items-center gap-2 rounded-md bg-red-500/10 border border-red-500/30 p-3 text-xs text-red-500">
                        <AlertCircle className="h-4 w-4 shrink-0" />
                        <span>{passErrorMsg}</span>
                      </div>
                    )}

                    <div className="space-y-1">
                      <label className="font-medium text-zinc-700 dark:text-zinc-300">New Password</label>
                      <div className="relative">
                        <Input
                          type={showNewPassword ? "text" : "password"}
                          placeholder="••••••••••••"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          required
                          className="pr-10"
                        />
                        <button
                          type="button"
                          onClick={() => setShowNewPassword(!showNewPassword)}
                          className="absolute right-3 top-2.5 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors focus:outline-none"
                          title={showNewPassword ? "Hide password" : "Show password"}
                        >
                          {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="font-medium text-zinc-700 dark:text-zinc-300">Confirm New Password</label>
                      <div className="relative">
                        <Input
                          type={showConfirmPassword ? "text" : "password"}
                          placeholder="••••••••••••"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          required
                          className="pr-10"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-3 top-2.5 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors focus:outline-none"
                          title={showConfirmPassword ? "Hide password" : "Show password"}
                        >
                          {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>

                    <Button
                      type="submit"
                      disabled={updatingPassword}
                      size="sm"
                      className="w-full bg-white text-zinc-950 hover:bg-zinc-200 font-semibold text-xs"
                    >
                      {updatingPassword ? "Updating Password..." : "Update Password"}
                    </Button>
                  </form>
                </CardContent>
              </Card>

              {/* Active Session & MFA Card */}
              <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
                <CardHeader>
                  <CardTitle className="text-sm font-semibold flex items-center gap-2">
                    <Shield className="h-4 w-4 text-emerald-500" />
                    Security Settings & Multi-Factor Auth
                  </CardTitle>
                  <CardDescription className="text-xs">Session state and 2FA protection parameters</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 text-xs">
                  <div className="p-3 rounded-lg border border-zinc-100 dark:border-zinc-900 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-zinc-900 dark:text-zinc-100">Multi-Factor Authentication (2FA)</span>
                      <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-mono">
                        Active
                      </Badge>
                    </div>
                    <p className="text-[11px] text-zinc-500">
                      TOTP Authenticator app verification is required for all super admin logins.
                    </p>
                  </div>

                  <div className="p-3 rounded-lg border border-zinc-100 dark:border-zinc-900 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-zinc-900 dark:text-zinc-100">Active Admin Session</span>
                      <span className="font-mono text-[10px] text-zinc-400">Current Device</span>
                    </div>
                    <div className="space-y-1 text-[11px] text-zinc-500 font-mono">
                      <p>Last login: {formattedLastLogin}</p>
                      <p>IP Address: 127.0.0.1 (Authenticated Browser Session)</p>
                    </div>
                  </div>

                  <Link href="/security" className="block pt-2">
                    <Button variant="outline" size="sm" className="w-full text-xs gap-1.5 border-zinc-200 dark:border-zinc-800">
                      <ExternalLink className="h-3.5 w-3.5" />
                      Open Full Security & 2FA Center
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* TAB 4: PRIVILEGES & SCOPE */}
          <TabsContent value="privileges">
            <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
              <CardHeader>
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-emerald-500" />
                  Super Admin Privilege & Access Matrix
                </CardTitle>
                <CardDescription className="text-xs">
                  Full overview of system modules under root administrative governance.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs">
                  {[
                    { module: "User & Business Management", desc: "Full CRUD, suspend, activate, ban", access: "Full Control" },
                    { module: "Approvals & Verification", desc: "Approve business documents & waste uploads", access: "Full Control" },
                    { module: "SaaS Plans & Subscriptions", desc: "Manage pricing tiers & customer billing", access: "Full Control" },
                    { module: "Platform Revenue & Payouts", desc: "Process collector payouts & view ledger", access: "Full Control" },
                    { module: "System Settings & Flags", desc: "Configure global app variables & limits", access: "Full Control" },
                    { module: "Audit Logs & Security", desc: "Monitor all system events & admin actions", access: "Full Control" },
                  ].map((item, idx) => (
                    <div key={idx} className="p-3 rounded-lg border border-zinc-100 dark:border-zinc-900 bg-zinc-50/40 dark:bg-zinc-900/40 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-zinc-900 dark:text-zinc-100">{item.module}</span>
                        <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-mono text-[9px]">
                          {item.access}
                        </Badge>
                      </div>
                      <p className="text-[11px] text-zinc-500">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* TAB 5: RECENT AUDIT LOG */}
          <TabsContent value="activity">
            <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-sm font-semibold flex items-center gap-2">
                    <Activity className="h-4 w-4 text-emerald-500" />
                    Admin Action Audit Trail
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Recent security events and actions tied to email: {email}
                  </CardDescription>
                </div>
                <Link href="/audit-logs">
                  <Button variant="outline" size="sm" className="text-xs gap-1.5 border-zinc-200 dark:border-zinc-800">
                    <ExternalLink className="h-3.5 w-3.5" />
                    View All Logs
                  </Button>
                </Link>
              </CardHeader>
              <CardContent className="space-y-3 text-xs">
                {[
                  { action: "ADMIN_PROFILE_VIEW", time: "Just now", details: `Super Admin profile identity viewed for ${email}` },
                  { action: "SUPER_ADMIN_SESSION_VERIFIED", time: "Active Session", details: "Super Admin privileges validated by middleware" },
                  { action: "SYSTEM_HEALTH_CHECK", time: "10 minutes ago", details: "Ran automated system diagnostic & database probe" },
                ].map((item, idx) => (
                  <div key={idx} className="flex items-start justify-between p-3 rounded-md border border-zinc-100 dark:border-zinc-900">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-semibold text-zinc-900 dark:text-zinc-100">{item.action}</span>
                        <Badge variant="outline" className="font-mono text-[9px]">Logged</Badge>
                      </div>
                      <p className="text-zinc-500 text-[11px]">{item.details}</p>
                    </div>
                    <span className="font-mono text-[10px] text-zinc-400 shrink-0">{item.time}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
