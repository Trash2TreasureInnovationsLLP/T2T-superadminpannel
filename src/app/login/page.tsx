"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Recycle, ArrowRight, AlertCircle, Lock, Mail, Eye, EyeOff } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/dashboard";
  const urlError = searchParams.get("error");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const supabase = createClient();
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) {
        setError(authError.message);
        setLoading(false);
        return;
      }

      if (data.user) {
        // Verify super_admin role
        const { data: profile } = await supabase
          .from("profiles")
          .select("role, status")
          .eq("id", data.user.id)
          .single();

        if (profile && profile.role !== "super_admin") {
          await supabase.auth.signOut();
          setError("Access denied: Account does not have Super Admin privileges.");
          setLoading(false);
          return;
        }

        router.push(redirect);
      }
    } catch (err: any) {
      setError(err.message || "An unexpected authentication error occurred.");
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleLogin} className="space-y-4">
      {(error || urlError) && (
        <div className="flex items-center gap-2 rounded-md bg-red-950/50 border border-red-800 p-3 text-xs text-red-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error || "Unauthorized: Super Admin credentials required."}</span>
        </div>
      )}

      <div className="space-y-2">
        <label className="text-xs font-medium text-zinc-300">Email Address</label>
        <div className="relative">
          <Mail className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
          <Input
            type="email"
            placeholder="admin@trash2treasure.org"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="pl-9 bg-zinc-950 border-zinc-800 text-white placeholder:text-zinc-600 focus-visible:ring-zinc-400 text-xs"
          />
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-medium text-zinc-300">Password</label>
          <Link
            href="/forgot-password"
            className="text-[11px] text-zinc-400 hover:text-white transition-colors underline-offset-4 hover:underline"
          >
            Forgot password?
          </Link>
        </div>
        <div className="relative">
          <Lock className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
          <Input
            type={showPassword ? "text" : "password"}
            placeholder="••••••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="pl-9 pr-10 bg-zinc-950 border-zinc-800 text-white placeholder:text-zinc-600 focus-visible:ring-zinc-400 text-xs"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-2.5 text-zinc-400 hover:text-zinc-200 transition-colors focus:outline-none"
            title={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <Button
        type="submit"
        disabled={loading}
        className="w-full bg-white text-zinc-950 hover:bg-zinc-200 font-semibold text-xs h-9"
      >
        {loading ? "Authenticating..." : "Sign In to Dashboard"}
        {!loading && <ArrowRight className="ml-2 h-3.5 w-3.5" />}
      </Button>
    </form>
  );
}

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-950 px-4 py-12 text-zinc-50">
      <div className="w-full max-w-sm space-y-6">
        {/* Brand Header */}
        <div className="flex flex-col items-center space-y-2 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-zinc-950 font-bold shadow-lg">
            <Recycle className="h-7 w-7" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">Trash2Treasure</h1>
          <p className="text-xs text-zinc-400">Super Admin Authentication Portal</p>
        </div>

        {/* Login Form Card */}
        <Card className="border-zinc-800 bg-zinc-900/90 shadow-2xl text-zinc-50">
          <CardHeader className="space-y-1">
            <CardTitle className="text-base text-white">Sign In</CardTitle>
            <CardDescription className="text-xs text-zinc-400">
              Enter super admin credentials to access workspace
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Suspense fallback={<div className="text-xs text-zinc-500 text-center py-4">Loading login form...</div>}>
              <LoginForm />
            </Suspense>
          </CardContent>
        </Card>

        {/* Footer info */}
        <p className="text-center text-[11px] text-zinc-500 font-mono">
          Protected by Enterprise Authentication & Role-Based Access Control
        </p>
      </div>
    </div>
  );
}
