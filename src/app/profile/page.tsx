import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function ProfilePage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Super Admin Profile
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Account credentials and administrative identity details.
          </p>
        </div>

        <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Account Identity</CardTitle>
            <CardDescription className="text-xs">Primary administrator credentials</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="flex justify-between border-b border-zinc-100 dark:border-zinc-900 pb-2">
              <span className="text-zinc-500">Full Name:</span>
              <span className="font-semibold text-zinc-900 dark:text-zinc-100">Super Administrator</span>
            </div>
            <div className="flex justify-between border-b border-zinc-100 dark:border-zinc-900 pb-2">
              <span className="text-zinc-500">Email Address:</span>
              <span className="font-mono text-zinc-900 dark:text-zinc-100">admin@trash2treasure.org</span>
            </div>
            <div className="flex justify-between border-b border-zinc-100 dark:border-zinc-900 pb-2">
              <span className="text-zinc-500">Role Privilege:</span>
              <Badge variant="outline" className="font-mono text-[10px]">super_admin</Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
