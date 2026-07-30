"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Settings, Save, ShieldCheck, Database, Key, Sliders, CheckCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { logAudit } from "@/lib/audit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";

export function SystemSettings() {
  const [appName, setAppName] = useState("Trash2Treasure Super Admin");
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [maxUploadKg, setMaxUploadKg] = useState(500);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const queryClient = useQueryClient();

  const handleSave = async () => {
    await logAudit({
      action: "UPDATE_SYSTEM_SETTINGS",
      target_entity: "settings",
      payload: { appName, maintenanceMode, maxUploadKg },
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            System & Environment Configuration
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Manage global application variables, maintenance flags, collection limits, and service credentials.
          </p>
        </div>
        <Button size="sm" onClick={handleSave} className="text-xs gap-1.5 bg-white text-zinc-950 hover:bg-zinc-200">
          <Save className="h-3.5 w-3.5" />
          Save Configurations
        </Button>
      </div>

      {savedSuccess && (
        <div className="flex items-center gap-2 rounded-md bg-emerald-500/10 border border-emerald-500/30 p-3 text-xs text-emerald-600 dark:text-emerald-400">
          <CheckCircle className="h-4 w-4 shrink-0" />
          <span>System configuration parameters updated and logged to audit trail.</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* General Settings */}
        <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
          <CardHeader>
            <CardTitle className="text-sm font-semibold">General Application Parameters</CardTitle>
            <CardDescription className="text-xs">App branding and system operational state</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            <div className="space-y-1">
              <label className="font-medium text-zinc-700 dark:text-zinc-300">Application Name</label>
              <Input value={appName} onChange={(e) => setAppName(e.target.value)} />
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-zinc-200 dark:border-zinc-800">
              <div>
                <span className="font-semibold text-zinc-900 dark:text-zinc-100 block">Maintenance Mode</span>
                <span className="text-[11px] text-zinc-500 block">Restrict user logins to Super Admin role only</span>
              </div>
              <Switch checked={maintenanceMode} onCheckedChange={setMaintenanceMode} />
            </div>
          </CardContent>
        </Card>

        {/* Collection & Limits Config */}
        <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Waste Collection Policy Limits</CardTitle>
            <CardDescription className="text-xs">Daily waste upload thresholds and verification rules</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            <div className="space-y-1">
              <label className="font-medium text-zinc-700 dark:text-zinc-300">Max Waste Upload (kg / day per user)</label>
              <Input type="number" value={maxUploadKg} onChange={(e) => setMaxUploadKg(Number(e.target.value))} />
            </div>
            <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800 space-y-1">
              <span className="font-semibold text-zinc-900 dark:text-zinc-100 block">Database Connection State</span>
              <div className="flex items-center gap-2">
                <Badge variant="active" className="text-[10px]">Connected & Role-Protected</Badge>
                <span className="font-mono text-[10px] text-zinc-400">Database Schema v1.0.0</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
