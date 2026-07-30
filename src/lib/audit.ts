import { createClient } from "@/lib/supabase/client";

export interface LogAuditParams {
  actor_id?: string;
  action: string;
  target_entity: string;
  target_id?: string;
  ip_address?: string;
  user_agent?: string;
  payload?: Record<string, any>;
}

export async function logAudit(params: LogAuditParams) {
  try {
    const supabase = createClient();
    await supabase.from("audit_logs").insert({
      actor_id: params.actor_id || null,
      action: params.action,
      target_entity: params.target_entity,
      target_id: params.target_id || null,
      ip_address: params.ip_address || "127.0.0.1",
      user_agent: params.user_agent || (typeof window !== "undefined" ? navigator.userAgent : "Server"),
      payload: params.payload || {},
    });
  } catch (error) {
    console.error("Failed to log audit event:", error);
  }
}

export async function logActivity(profile_id: string | undefined, activity_type: string, description: string, metadata?: Record<string, any>) {
  try {
    const supabase = createClient();
    await supabase.from("activity_logs").insert({
      profile_id: profile_id || null,
      activity_type,
      description,
      metadata: metadata || {},
    });
  } catch (error) {
    console.error("Failed to log activity:", error);
  }
}
