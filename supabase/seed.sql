-- Seed System Roles
INSERT INTO public.roles (id, name, description, is_system) VALUES
('00000000-0000-0000-0000-000000000001', 'Super Admin', 'Full system access across all modules, organizations and settings.', true),
('00000000-0000-0000-0000-000000000002', 'Regional Admin', 'Manages users, businesses and approvals within assigned city/state.', true),
('00000000-0000-0000-0000-000000000003', 'Business Admin', 'Manages registered waste business entity, collections and payouts.', true),
('00000000-0000-0000-0000-000000000004', 'Moderator', 'Reviews complaints, reports and waste upload verifications.', true),
('00000000-0000-0000-0000-000000000005', 'Support', 'Handles user tickets, basic query views and notifications.', true),
('00000000-0000-0000-0000-000000000006', 'Viewer', 'Read-only access to platform metrics and reports.', true)
ON CONFLICT (name) DO NOTHING;

-- Seed Waste Categories
INSERT INTO public.waste_categories (id, name, points_per_kg, price_per_kg, icon_name, description) VALUES
('10000000-0000-0000-0000-000000000001', 'Plastic', 15, 12.50, 'Package', 'PET bottles, HDPE containers, polythene and rigid plastic packaging'),
('10000000-0000-0000-0000-000000000002', 'Paper', 10, 8.00, 'FileText', 'Corrugated cardboard, newspapers, magazines, office paper'),
('10000000-0000-0000-0000-000000000003', 'Metal', 25, 45.00, 'Shield', 'Aluminum cans, copper scrap, steel cans, brass items'),
('10000000-0000-0000-0000-000000000004', 'Glass', 12, 6.00, 'Wine', 'Glass bottles, jars, glass containers'),
('10000000-0000-0000-0000-000000000005', 'E-Waste', 50, 85.00, 'Cpu', 'Computers, cell phones, circuit boards, batteries, appliances'),
('10000000-0000-0000-0000-000000000006', 'Organic', 8, 4.00, 'Leaf', 'Compostable food waste, yard trimmings, organic matter')
ON CONFLICT (name) DO NOTHING;

-- Seed States
INSERT INTO public.states (id, name, code) VALUES
('20000000-0000-0000-0000-000000000001', 'California', 'CA'),
('20000000-0000-0000-0000-000000000002', 'New York', 'NY'),
('20000000-0000-0000-0000-000000000003', 'Texas', 'TX')
ON CONFLICT (name) DO NOTHING;

-- Seed Cities
INSERT INTO public.cities (id, state_id, name, state_code) VALUES
('30000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', 'San Francisco', 'CA'),
('30000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', 'Los Angeles', 'CA'),
('30000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-000000000002', 'New York City', 'NY'),
('30000000-0000-0000-0000-000000000004', '20000000-0000-0000-0000-000000000003', 'Austin', 'TX')
ON CONFLICT (state_id, name) DO NOTHING;

-- Seed Default System Settings (public.settings & public.system_settings)
INSERT INTO public.settings (key, value, description) VALUES
('app_info', '{"name": "Trash2Treasure Ecosystem", "logo": "/logo.svg", "maintenance_mode": false}'::jsonb, 'General application information and flags'),
('reward_config', '{"base_points_multiplier": 1.0, "referral_points": 100, "min_redeem_points": 500}'::jsonb, 'Platform reward calculations and thresholds'),
('waste_limits', '{"max_upload_kg_per_day": 500, "auto_verify_under_kg": 5}'::jsonb, 'Waste collection verification limits'),
('security_policy', '{"enable_2fa_enforcement": false, "session_timeout_minutes": 120, "max_failed_logins": 5}'::jsonb, 'Platform security and authentication policy')
ON CONFLICT (key) DO NOTHING;

INSERT INTO public.system_settings (key, value, description) VALUES
('app_info', '{"name": "Trash2Treasure Ecosystem", "logo": "/logo.svg", "maintenance_mode": false}'::jsonb, 'General application information and flags'),
('reward_config', '{"base_points_multiplier": 1.0, "referral_points": 100, "min_redeem_points": 500}'::jsonb, 'Platform reward calculations and thresholds'),
('waste_limits', '{"max_upload_kg_per_day": 500, "auto_verify_under_kg": 5}'::jsonb, 'Waste collection verification limits'),
('security_policy', '{"enable_2fa_enforcement": false, "session_timeout_minutes": 120, "max_failed_logins": 5}'::jsonb, 'Platform security and authentication policy')
ON CONFLICT (key) DO NOTHING;

-- Seed Default Feature Flags
INSERT INTO public.feature_flags (flag_key, name, description, is_enabled) VALUES
('ai_waste_verification', 'AI Waste Verification', 'Automatically process and verify waste images using vision models', true),
('instant_payouts', 'Instant Business Payouts', 'Enable immediate electronic wallet transfers on verification', true),
('mfa_enforcement', 'Enforce Admin MFA', 'Require two-factor authentication for admin and super admin logins', false)
ON CONFLICT (flag_key) DO NOTHING;

-- Seed Permissions Matrix Items
INSERT INTO public.permissions (feature, action, description) VALUES
('Dashboard', 'Read', 'View dashboard statistics and analytics overview'),
('Users', 'Create', 'Create user accounts'),
('Users', 'Read', 'View user list and profile details'),
('Users', 'Edit', 'Update user information and status'),
('Users', 'Delete', 'Delete or anonymize user accounts'),
('Users', 'Export', 'Export user data to CSV'),
('Businesses', 'Create', 'Register new waste collection business'),
('Businesses', 'Read', 'View business list and compliance verification'),
('Businesses', 'Edit', 'Update business profiles and local admin assignment'),
('Businesses', 'Delete', 'Delete business profiles'),
('Businesses', 'Export', 'Export business records'),
('Analytics', 'Read', 'Access live waste analytics and growth charts'),
('Analytics', 'Export', 'Export analytics reports'),
('Coupons', 'Create', 'Create reward discount coupons'),
('Coupons', 'Read', 'View active and redeemed coupons'),
('Coupons', 'Edit', 'Update coupon values and expiry'),
('Coupons', 'Delete', 'Delete coupons'),
('Reports', 'Read', 'View user complaints and platform issue reports'),
('Reports', 'Edit', 'Resolve complaints and issue actions'),
('Settings', 'Read', 'View platform system configuration'),
('Settings', 'Edit', 'Update system settings, categories and API keys')
ON CONFLICT (feature, action) DO NOTHING;
