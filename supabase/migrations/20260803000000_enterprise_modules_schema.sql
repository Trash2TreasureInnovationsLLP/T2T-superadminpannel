-- ============================================================================
-- TRASH2TREASURE (T2T) SUPER ADMIN - ENTERPRISE MODULES EXTENSION SCHEMA
-- ============================================================================

-- 1. SaaS Plans Table
CREATE TABLE IF NOT EXISTS public.plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE,
    code VARCHAR(50) NOT NULL UNIQUE,
    price NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    billing_interval VARCHAR(20) NOT NULL DEFAULT 'monthly', -- monthly, yearly
    max_users INTEGER NOT NULL DEFAULT 10,
    max_businesses INTEGER NOT NULL DEFAULT 5,
    max_storage_gb INTEGER NOT NULL DEFAULT 10,
    features JSONB DEFAULT '[]'::jsonb,
    status account_status_enum NOT NULL DEFAULT 'active',
    created_by UUID,
    updated_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Organization / Business Subscriptions Table
CREATE TABLE IF NOT EXISTS public.subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
    business_id UUID REFERENCES public.businesses(id) ON DELETE CASCADE,
    plan_id UUID NOT NULL REFERENCES public.plans(id) ON DELETE RESTRICT,
    status account_status_enum NOT NULL DEFAULT 'active',
    amount NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    current_period_start TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    current_period_end TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '30 days'),
    cancel_at_period_end BOOLEAN NOT NULL DEFAULT FALSE,
    created_by UUID,
    updated_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Waste Collectors Management Table
CREATE TABLE IF NOT EXISTS public.collectors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    phone VARCHAR(50),
    vehicle_type VARCHAR(50) NOT NULL DEFAULT 'Truck',
    vehicle_number VARCHAR(50),
    assigned_state_id UUID REFERENCES public.states(id) ON DELETE SET NULL,
    assigned_city_id UUID REFERENCES public.cities(id) ON DELETE SET NULL,
    total_pickups INTEGER NOT NULL DEFAULT 0,
    total_waste_collected_kg NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    rating NUMERIC(3, 2) NOT NULL DEFAULT 5.00,
    status account_status_enum NOT NULL DEFAULT 'active',
    created_by UUID,
    updated_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Email Queue System Table
CREATE TABLE IF NOT EXISTS public.email_queue (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recipient VARCHAR(255) NOT NULL,
    subject VARCHAR(255) NOT NULL,
    body TEXT NOT NULL,
    template_name VARCHAR(100),
    status VARCHAR(50) NOT NULL DEFAULT 'pending', -- pending, processing, sent, failed
    attempt_count INTEGER NOT NULL DEFAULT 0,
    max_attempts INTEGER NOT NULL DEFAULT 3,
    last_error TEXT,
    scheduled_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    sent_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. API Keys Table
CREATE TABLE IF NOT EXISTS public.api_keys (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    key_prefix VARCHAR(20) NOT NULL,
    secret_hash TEXT NOT NULL,
    permissions JSONB DEFAULT '["*"]'::jsonb,
    status account_status_enum NOT NULL DEFAULT 'active',
    last_used_at TIMESTAMPTZ,
    expires_at TIMESTAMPTZ,
    created_by UUID,
    updated_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Integrations Table
CREATE TABLE IF NOT EXISTS public.integrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    provider VARCHAR(100) NOT NULL,
    category VARCHAR(50) NOT NULL DEFAULT 'Payment', -- Payment, Auth, Communication, AI, Storage
    status account_status_enum NOT NULL DEFAULT 'active',
    config JSONB DEFAULT '{}'::jsonb,
    last_synced_at TIMESTAMPTZ,
    created_by UUID,
    updated_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. System Health Status Table
CREATE TABLE IF NOT EXISTS public.system_health (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    component VARCHAR(100) NOT NULL UNIQUE,
    status VARCHAR(50) NOT NULL DEFAULT 'operational', -- operational, degraded, outage
    latency_ms INTEGER DEFAULT 0,
    uptime_percentage NUMERIC(5, 2) DEFAULT 99.99,
    metrics JSONB DEFAULT '{}'::jsonb,
    last_checked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Storage Metrics Table
CREATE TABLE IF NOT EXISTS public.storage_metrics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    bucket_name VARCHAR(100) NOT NULL UNIQUE,
    total_files INTEGER NOT NULL DEFAULT 0,
    total_size_bytes BIGINT NOT NULL DEFAULT 0,
    quota_size_bytes BIGINT NOT NULL DEFAULT 107374182400, -- 100 GB default
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed initial system health components
INSERT INTO public.system_health (component, status, latency_ms, uptime_percentage)
VALUES 
    ('Database Engine', 'operational', 12, 99.99),
    ('Auth Service', 'operational', 18, 99.98),
    ('Storage Cluster', 'operational', 25, 99.95),
    ('Email Gateway', 'operational', 45, 99.90),
    ('Background Worker', 'operational', 8, 100.00),
    ('API Gateway', 'operational', 15, 99.99)
ON CONFLICT (component) DO NOTHING;

-- Seed initial storage metric buckets
INSERT INTO public.storage_metrics (bucket_name, total_files, total_size_bytes)
VALUES 
    ('avatars', 0, 0),
    ('waste-proofs', 0, 0),
    ('business-documents', 0, 0),
    ('announcements', 0, 0)
ON CONFLICT (bucket_name) DO NOTHING;

-- Seed default plans
INSERT INTO public.plans (name, code, price, billing_interval, max_users, max_businesses, max_storage_gb, features)
VALUES
    ('Starter Enterprise', 'starter', 49.00, 'monthly', 25, 5, 50, '["Core Dashboard", "Standard Analytics", "Up to 5 Businesses"]'::jsonb),
    ('Professional Platform', 'pro', 199.00, 'monthly', 100, 25, 200, '["Full Analytics", "Priority Support", "Automated Email Queue", "API Access"]'::jsonb),
    ('Global Enterprise', 'enterprise', 499.00, 'monthly', 1000, 200, 1000, '["Unlimited Access", "Dedicated Security Center", "Custom Roles", "Full Integrations"]'::jsonb)
ON CONFLICT (name) DO NOTHING;
