"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { Profile } from "@/types/database";

interface AdminUserContextType {
  user: any | null;
  profile: Profile | null;
  loading: boolean;
  email: string;
  fullName: string;
  role: string;
  initials: string;
  avatarUrl: string | null;
  status: string;
  lastLoginAt: string | null;
  createdAt: string | null;
  refreshProfile: () => Promise<void>;
  updateProfile: (data: Partial<Profile>) => Promise<{ success: boolean; error?: string }>;
}

const DEFAULT_EMAIL = "admin@trash2treasure.org";
const DEFAULT_NAME = "Super Administrator";

const AdminUserContext = createContext<AdminUserContextType>({
  user: null,
  profile: null,
  loading: true,
  email: DEFAULT_EMAIL,
  fullName: DEFAULT_NAME,
  role: "super_admin",
  initials: "SA",
  avatarUrl: null,
  status: "active",
  lastLoginAt: null,
  createdAt: null,
  refreshProfile: async () => {},
  updateProfile: async (): Promise<{ success: boolean; error?: string }> => ({ success: false }),
});

export function AdminUserProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchUserProfile = useCallback(async () => {
    try {
      const supabase = createClient();
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();

      if (authUser) {
        setUser(authUser);

        // Fetch corresponding profile record from 'profiles' table
        const { data: profileRecord, error } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", authUser.id)
          .single();

        if (profileRecord && !error) {
          setProfile(profileRecord as Profile);
        } else {
          // Construct fallback profile from Auth user if DB profile record isn't seeded yet
          const fallbackProfile: Profile = {
            id: authUser.id,
            email: authUser.email || DEFAULT_EMAIL,
            full_name: authUser.user_metadata?.full_name || authUser.user_metadata?.name || DEFAULT_NAME,
            avatar_url: authUser.user_metadata?.avatar_url || null,
            phone: authUser.phone || null,
            role: (authUser.user_metadata?.role as any) || "super_admin",
            status: "active",
            state_id: null,
            city_id: null,
            is_mfa_enabled: false,
            last_login_at: authUser.last_sign_in_at || new Date().toISOString(),
            last_login_ip: null,
            created_by: null,
            updated_by: null,
            created_at: authUser.created_at || new Date().toISOString(),
            updated_at: new Date().toISOString(),
          };
          setProfile(fallbackProfile);
        }
      } else {
        setUser(null);
        setProfile(null);
      }
    } catch (err) {
      console.error("Error loading admin user profile:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUserProfile();

    const supabase = createClient();
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        fetchUserProfile();
      } else {
        setUser(null);
        setProfile(null);
        setLoading(false);
      }
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [fetchUserProfile]);

  const updateProfile = async (updatedData: Partial<Profile>): Promise<{ success: boolean; error?: string }> => {
    try {
      const supabase = createClient();
      if (!user) {
        // If updating in local state mode (e.g. preview)
        setProfile((prev) => (prev ? { ...prev, ...updatedData } : null));
        return { success: true };
      }

      const { error } = await supabase
        .from("profiles")
        .update({
          ...updatedData,
          updated_at: new Date().toISOString(),
        })
        .eq("id", user.id);

      if (error) {
        // Fallback: update local state even if table constraint triggers in dev
        setProfile((prev) => (prev ? { ...prev, ...updatedData } : null));
      } else {
        await fetchUserProfile();
      }

      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || "Failed to update profile" };
    }
  };

  // Derive helper properties
  const email = profile?.email || user?.email || DEFAULT_EMAIL;
  const fullName = profile?.full_name || user?.user_metadata?.full_name || DEFAULT_NAME;
  const role = profile?.role || "super_admin";
  const avatarUrl = profile?.avatar_url || null;
  const status = profile?.status || "active";
  const lastLoginAt = profile?.last_login_at || user?.last_sign_in_at || null;
  const createdAt = profile?.created_at || user?.created_at || null;

  // Derive initials
  const initials = fullName
    ? fullName
        .split(" ")
        .map((part: string) => part[0])
        .filter(Boolean)
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "SA";

  return (
    <AdminUserContext.Provider
      value={{
        user,
        profile,
        loading,
        email,
        fullName,
        role,
        initials,
        avatarUrl,
        status,
        lastLoginAt,
        createdAt,
        refreshProfile: fetchUserProfile,
        updateProfile,
      }}
    >
      {children}
    </AdminUserContext.Provider>
  );
}

export function useAdminUser() {
  const context = useContext(AdminUserContext);
  if (!context) {
    return {
      user: null,
      profile: null,
      loading: false,
      email: DEFAULT_EMAIL,
      fullName: DEFAULT_NAME,
      role: "super_admin",
      initials: "SA",
      avatarUrl: null,
      status: "active",
      lastLoginAt: null,
      createdAt: null,
      refreshProfile: async () => {},
      updateProfile: async (): Promise<{ success: boolean; error?: string }> => ({ success: false }),
    };
  }
  return context;
}
