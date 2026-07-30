export type UserRole = 
  | 'super_admin' 
  | 'regional_admin' 
  | 'business_admin' 
  | 'moderator' 
  | 'support' 
  | 'viewer' 
  | 'user' 
  | 'business';

export type AccountStatus = 'active' | 'pending' | 'suspended' | 'banned' | 'rejected';
export type VerificationStatus = 'pending' | 'approved' | 'rejected' | 'action_required';
export type WasteCategoryType = 'Plastic' | 'Paper' | 'Metal' | 'Glass' | 'E-Waste' | 'Organic';
export type TransactionType = 'credit' | 'debit' | 'reward' | 'payout';

export interface State {
  id: string;
  name: string;
  code: string;
  status: AccountStatus;
  created_by?: string;
  updated_by?: string;
  created_at: string;
  updated_at: string;
}

export interface City {
  id: string;
  state_id: string;
  name: string;
  state_code?: string;
  status: AccountStatus;
  created_by?: string;
  updated_by?: string;
  created_at: string;
  updated_at: string;
  state?: State;
}

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  phone: string | null;
  role: UserRole;
  status: AccountStatus;
  state_id: string | null;
  city_id: string | null;
  is_mfa_enabled: boolean;
  last_login_at: string | null;
  last_login_ip: string | null;
  created_by: string | null;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
  city?: City;
  state?: State;
}

export interface UserRecord {
  id: string;
  profile_id: string;
  total_waste_kg: number;
  total_rewards_earned: number;
  reward_points_balance: number;
  status: AccountStatus;
  created_by: string | null;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
  profile?: Profile;
}

export interface BusinessRecord {
  id: string;
  profile_id: string | null;
  company_name: string;
  registration_number: string | null;
  tax_id: string | null;
  license_url: string | null;
  address: string | null;
  city_id: string | null;
  state_id: string | null;
  verification_status: VerificationStatus;
  status: AccountStatus;
  total_waste_collected_kg: number;
  total_payouts: number;
  rejection_reason: string | null;
  created_by: string | null;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
  profile?: Profile;
  city?: City;
  state?: State;
}

export interface AdminRecord {
  id: string;
  profile_id: string;
  admin_type: UserRole;
  assigned_state_id: string | null;
  assigned_city_id: string | null;
  status: AccountStatus;
  created_by: string | null;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
  profile?: Profile;
  assigned_city?: City;
  assigned_state?: State;
}

export interface RoleRecord {
  id: string;
  name: string;
  description: string | null;
  is_system: boolean;
  status: AccountStatus;
  created_by: string | null;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface PermissionRecord {
  id: string;
  feature: string;
  action: string;
  description: string | null;
  status: AccountStatus;
  created_by: string | null;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface RolePermissionRecord {
  id: string;
  role_id: string;
  permission_id: string;
  created_at: string;
  permission?: PermissionRecord;
}

export interface BusinessDocument {
  id: string;
  business_id: string;
  document_type: string;
  document_name: string;
  file_url: string;
  verification_status: VerificationStatus;
  rejection_reason: string | null;
  status: AccountStatus;
  created_at: string;
  updated_at: string;
}

export interface WasteCategory {
  id: string;
  name: WasteCategoryType;
  points_per_kg: number;
  price_per_kg: number;
  icon_name: string;
  description: string | null;
  status: AccountStatus;
  created_at: string;
  updated_at: string;
}

export interface WasteUpload {
  id: string;
  user_id: string;
  business_id: string | null;
  category_id: string;
  weight_kg: number;
  points_earned: number;
  payout_amount: number;
  image_url: string | null;
  status: VerificationStatus;
  verified_by: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  category?: WasteCategory;
  user?: UserRecord;
  business?: BusinessRecord;
}

export interface Transaction {
  id: string;
  profile_id: string;
  business_id: string | null;
  type: TransactionType;
  amount: number;
  points: number;
  description: string | null;
  reference_id: string | null;
  status: AccountStatus;
  created_at: string;
  updated_at: string;
  profile?: Profile;
}

export interface Coupon {
  id: string;
  code: string;
  title: string;
  description: string | null;
  points_required: number;
  discount_amount: number;
  max_uses: number;
  used_count: number;
  expires_at: string | null;
  status: AccountStatus;
  created_at: string;
  updated_at: string;
}

export interface NotificationRecord {
  id: string;
  target_role: UserRole | null;
  target_profile_id: string | null;
  title: string;
  message: string;
  channel: string;
  is_read: boolean;
  status: AccountStatus;
  created_at: string;
  updated_at: string;
}

export interface ActivityLog {
  id: string;
  profile_id: string | null;
  activity_type: string;
  description: string;
  metadata: Record<string, any> | null;
  created_at: string;
  profile?: Profile;
}

export interface AuditLog {
  id: string;
  actor_id: string | null;
  action: string;
  target_entity: string;
  target_id: string | null;
  ip_address: string | null;
  user_agent: string | null;
  payload: Record<string, any> | null;
  created_at: string;
  actor?: Profile;
}

export interface PlatformReport {
  id: string;
  reporter_id: string;
  reported_entity_type: string;
  reported_entity_id: string;
  subject: string;
  description: string;
  resolution_notes: string | null;
  resolved_by: string | null;
  status: VerificationStatus;
  created_at: string;
  updated_at: string;
  reporter?: Profile;
}

export interface SystemSetting {
  id: string;
  key: string;
  value: any;
  description: string | null;
  updated_at: string;
}
