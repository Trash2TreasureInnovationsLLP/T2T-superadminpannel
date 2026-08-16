"use client";

import { useState } from "react";
import Link from "next/link";
import { Recycle, ArrowLeft, Mail, AlertCircle, CheckCircle, KeyRound, ShieldAlert } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleResetRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const supabase = createClient();
      
      // Explicitly direct recovery link to Super Admin portal domain
      const redirectUrl = typeof window !== "undefined" && window.location.origin && !window.location.origin.includes("localhost")
        ? `${window.location.origin}/reset-password`
        : "https://t2tsuperadmin.trash2treasure.co.in/reset-password";

      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: redirectUrl,
      });

      if (resetError) {
        setError(resetError.message);
        setLoading(false);
        return;
      }

      setSuccess(true);
      setLoading(false);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred while requesting password reset.");
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-950 px-4 py-12 text-zinc-50">
      <div className="w-full max-w-sm space-y-6">
        {/* Brand Header */}
        <div className="flex flex-col items-center space-y-2 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-zinc-950 font-bold shadow-lg">
            <Recycle className="h-7 w-7" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">Trash2Treasure</h1>
          <p className="text-xs text-zinc-400">Super Admin Password Recovery</p>
        </div>

        {/* Forgot Password Form Card */}
        <Card className="border-zinc-800 bg-zinc-900/90 shadow-2xl text-zinc-50">
          <CardHeader className="space-y-1">
            <CardTitle className="text-base text-white flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-emerald-400" />
              Forgot Password?
            </CardTitle>
            <CardDescription className="text-xs text-zinc-400">
              Enter your registered administrator email address to receive a password reset link.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {success ? (
              <div className="space-y-4">
                <div className="flex items-start gap-3 rounded-lg bg-emerald-950/50 border border-emerald-800 p-3.5 text-xs text-emerald-300">
                  <CheckCircle className="h-5 w-5 shrink-0 text-emerald-400 mt-0.5" />
                  <div className="space-y-1">
                    <p className="font-semibold text-emerald-200">Password Reset Link Sent!</p>
                    <p className="text-[11px] text-emerald-400/90 leading-relaxed">
                      We sent a secure password reset link to <span className="font-mono font-bold text-white">{email}</span>. Please check your email inbox to update your password.
                    </p>
                  </div>
                </div>

                <div className="pt-2">
                  <Link href="/login" className="w-full block">
                    <Button variant="outline" size="sm" className="w-full border-zinc-800 text-zinc-300 hover:text-white hover:bg-zinc-800 text-xs">
                      <ArrowLeft className="mr-2 h-3.5 w-3.5" />
                      Back to Sign In
                    </Button>
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleResetRequest} className="space-y-4">
                {error && (
                  <div className="flex items-center gap-2 rounded-md bg-red-950/50 border border-red-800 p-3 text-xs text-red-300">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="space-y-2">
                  <label className="text-xs font-medium text-zinc-300">Super Admin Email</label>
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

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-white text-zinc-950 hover:bg-zinc-200 font-semibold text-xs h-9"
                >
                  {loading ? "Sending Reset Link..." : "Send Reset Email"}
                </Button>

                <div className="pt-2 text-center">
                  <Link
                    href="/login"
                    className="inline-flex items-center text-xs text-zinc-400 hover:text-white transition-colors"
                  >
                    <ArrowLeft className="mr-1.5 h-3.5 w-3.5" />
                    Back to Sign In
                  </Link>
                </div>
              </form>
            )}
          </CardContent>
        </Card>

        {/* Footer */}
        <p className="text-center text-[11px] text-zinc-500 font-mono">
          Identity Verification System • Supabase Authentication
        </p>
      </div>
    </div>
  );
}
