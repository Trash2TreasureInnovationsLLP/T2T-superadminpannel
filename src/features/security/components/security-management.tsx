"use client";

import { Lock, Shield, Laptop, AlertCircle, CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function SecurityManagement() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Security & Access Policy Center
        </h1>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Monitor active admin sessions, multi-factor authentication enrollment, login attempt security, and IP whitelisting.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Active Super Admin Session</CardTitle>
            <CardDescription className="text-xs">Current browser & device authorization</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-900 pb-2">
              <div className="flex items-center gap-2">
                <Laptop className="h-4 w-4 text-zinc-400" />
                <span className="font-semibold text-zinc-900 dark:text-zinc-100">Current Web Session</span>
              </div>
              <Badge variant="active" className="text-[10px]">Active Now</Badge>
            </div>
            <div className="font-mono text-[11px] text-zinc-500 space-y-1">
              <p>IP Address: 127.0.0.1 (Localhost)</p>
              <p>User Agent: Next.js 15 App Router Environment</p>
              <p>Auth Policy: Enterprise JWT & Role-Based Access Control</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Multi-Factor Authentication (TOTP 2FA)</CardTitle>
            <CardDescription className="text-xs">Secondary authenticator layer</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-zinc-600 dark:text-zinc-400">Status:</span>
              <Badge variant="outline" className="text-[10px]">TOTP Supported</Badge>
            </div>
            <p className="text-zinc-500">
              Authenticator app TOTP MFA can be configured in system security settings for high-security actions.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
