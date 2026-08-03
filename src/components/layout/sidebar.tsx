"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Building2,
  ShieldCheck,
  CheckSquare,
  Gift,
  Receipt,
  BarChart3,
  MapPin,
  FolderTree,
  Ticket,
  Bell,
  Activity,
  ShieldAlert,
  Settings,
  Lock,
  User,
  LogOut,
  Recycle,
  ChevronLeft,
  ChevronRight,
  Globe,
  Truck,
  DollarSign,
  CreditCard,
  HelpCircle,
  Megaphone,
  Mail,
  Sliders,
  HardDrive,
  Key,
  Layers,
  HeartPulse,
  Award,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";

export interface NavGroup {
  groupName: string;
  items: {
    title: string;
    href: string;
    icon: any;
  }[];
}

export const navGroups: NavGroup[] = [
  {
    groupName: "Overview",
    items: [
      { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { title: "Analytics", href: "/waste-analytics", icon: BarChart3 },
      { title: "System Health", href: "/system-health", icon: HeartPulse },
    ],
  },
  {
    groupName: "Entities",
    items: [
      { title: "Organizations", href: "/organizations", icon: Globe },
      { title: "Businesses", href: "/businesses", icon: Building2 },
      { title: "Administrators", href: "/admins", icon: ShieldCheck },
      { title: "Users", href: "/users", icon: Users },
      { title: "Collectors", href: "/collectors", icon: Truck },
    ],
  },
  {
    groupName: "Coverage & Approvals",
    items: [
      { title: "Approvals", href: "/approvals", icon: CheckSquare },
      { title: "States & Cities", href: "/states", icon: MapPin },
      { title: "Categories", href: "/categories", icon: FolderTree },
    ],
  },
  {
    groupName: "Billing & Revenue",
    items: [
      { title: "SaaS Plans", href: "/plans", icon: Layers },
      { title: "Subscriptions", href: "/subscriptions", icon: CreditCard },
      { title: "Platform Revenue", href: "/revenue", icon: DollarSign },
      { title: "Transactions", href: "/transactions", icon: Receipt },
    ],
  },
  {
    groupName: "Engagement & Support",
    items: [
      { title: "Support Tickets", href: "/tickets", icon: HelpCircle },
      { title: "Announcements", href: "/announcements", icon: Megaphone },
      { title: "Coupons", href: "/coupons", icon: Ticket },
      { title: "Rewards", href: "/rewards", icon: Gift },
      { title: "Notifications", href: "/notifications", icon: Bell },
      { title: "Email Queue", href: "/email-queue", icon: Mail },
    ],
  },
  {
    groupName: "Security & RBAC",
    items: [
      { title: "Security Center", href: "/security", icon: Lock },
      { title: "Roles & Permissions", href: "/roles", icon: ShieldCheck },
      { title: "Audit Logs", href: "/audit-logs", icon: ShieldAlert },
      { title: "Activity Logs", href: "/activity-logs", icon: Activity },
    ],
  },
  {
    groupName: "Developer & Config",
    items: [
      { title: "Feature Flags", href: "/feature-flags", icon: Sliders },
      { title: "Storage", href: "/storage", icon: HardDrive },
      { title: "API Keys", href: "/api-keys", icon: Key },
      { title: "Integrations", href: "/integrations", icon: Layers },
      { title: "Global Settings", href: "/settings", icon: Settings },
    ],
  },
];

export function Sidebar({ className }: { className?: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
  };

  return (
    <aside
      className={cn(
        "relative flex flex-col border-r border-zinc-200 bg-white transition-all duration-300 dark:border-zinc-800 dark:bg-zinc-950",
        collapsed ? "w-16" : "w-64",
        className
      )}
    >
      {/* Brand Header */}
      <div className="flex h-14 items-center justify-between border-b border-zinc-200 px-4 dark:border-zinc-800 shrink-0">
        <Link href="/dashboard" className="flex items-center gap-2.5 overflow-hidden">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-zinc-900 text-zinc-50 dark:bg-zinc-50 dark:text-zinc-950 font-bold text-sm">
            <Recycle className="h-5 w-5" />
          </div>
          {!collapsed && (
            <div className="flex flex-col">
              <span className="font-semibold text-sm tracking-tight text-zinc-900 dark:text-zinc-50 truncate">
                T2T Enterprise
              </span>
              <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
                Super Admin
              </span>
            </div>
          )}
        </Link>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="hidden md:flex h-6 w-6 items-center justify-center rounded-md border border-zinc-200 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:border-zinc-800 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          aria-label="Toggle sidebar"
        >
          {collapsed ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronLeft className="h-3.5 w-3.5" />}
        </button>
      </div>

      {/* Nav Menu */}
      <div className="flex-1 overflow-y-auto px-2 py-3 space-y-4">
        {navGroups.map((group, idx) => (
          <div key={idx} className="space-y-1">
            {!collapsed && (
              <h3 className="px-3 text-[10px] font-mono font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                {group.groupName}
              </h3>
            )}
            <nav className="space-y-0.5">
              {group.items.map((item) => {
                const isActive =
                  pathname === item.href ||
                  (item.href !== "/dashboard" && pathname.startsWith(item.href));
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    title={collapsed ? item.title : undefined}
                    className={cn(
                      "flex items-center gap-3 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                      isActive
                        ? "bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900"
                        : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100",
                      collapsed && "justify-center px-2"
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {!collapsed && <span className="truncate">{item.title}</span>}
                  </Link>
                );
              })}
            </nav>
          </div>
        ))}
      </div>

      {/* Footer / Logout */}
      <div className="border-t border-zinc-200 p-2 dark:border-zinc-800 shrink-0">
        <button
          onClick={handleLogout}
          title={collapsed ? "Logout" : undefined}
          className={cn(
            "flex w-full items-center gap-3 rounded-md px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30 transition-colors",
            collapsed && "justify-center px-2"
          )}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
}
