CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. USERS
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(120) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash TEXT,
    avatar_url TEXT,
    auth_provider VARCHAR(30) NOT NULL DEFAULT 'local'
        CHECK (auth_provider IN ('local', 'github', 'google')),
    role VARCHAR(30) NOT NULL DEFAULT 'user'
        CHECK (role IN ('user', 'admin')),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    email_verified_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. PROJECTS
CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. PROVIDER CONNECTIONS
CREATE TABLE provider_connections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    provider VARCHAR(30) NOT NULL
        CHECK (provider IN ('github', 'gitlab', 'bitbucket')),
    provider_user_id VARCHAR(255),
    encrypted_access_token TEXT NOT NULL,
    scopes TEXT[],
    expires_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, provider, provider_user_id)
);

-- 4. REPOSITORIES
CREATE TABLE repositories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    connection_id UUID REFERENCES provider_connections(id) ON DELETE SET NULL,
    provider_repo_id VARCHAR(255),
    name VARCHAR(255) NOT NULL,
    full_name VARCHAR(512) NOT NULL,
    clone_url TEXT,
    default_branch VARCHAR(255),
    is_private BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. REVIEWS
CREATE TABLE reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    repository_id UUID REFERENCES repositories(id) ON DELETE SET NULL,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    source_type VARCHAR(20) NOT NULL
        CHECK (source_type IN ('repository', 'upload')),
    status VARCHAR(30) NOT NULL DEFAULT 'pending'
        CHECK (status IN (
            'pending', 'queued', 'processing',
            'completed', 'failed', 'cancelled'
        )),
    branch_name VARCHAR(255),
    commit_sha VARCHAR(255),
    summary TEXT,
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. REVIEW FILES
CREATE TABLE review_files (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    review_id UUID NOT NULL REFERENCES reviews(id) ON DELETE CASCADE,
    file_name TEXT NOT NULL,
    file_path TEXT NOT NULL,
    language VARCHAR(80),
    file_hash VARCHAR(128),
    storage_key TEXT,
    file_size BIGINT NOT NULL DEFAULT 0 CHECK (file_size >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. ANALYSIS JOBS
CREATE TABLE analysis_jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    review_id UUID NOT NULL REFERENCES reviews(id) ON DELETE CASCADE,
    status VARCHAR(30) NOT NULL DEFAULT 'queued'
        CHECK (status IN (
            'queued', 'running', 'completed', 'failed', 'cancelled'
        )),
    attempts INTEGER NOT NULL DEFAULT 0 CHECK (attempts >= 0),
    error_message TEXT,
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. FINDINGS
CREATE TABLE findings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    review_id UUID NOT NULL REFERENCES reviews(id) ON DELETE CASCADE,
    review_file_id UUID REFERENCES review_files(id) ON DELETE SET NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    severity VARCHAR(20) NOT NULL
        CHECK (severity IN ('critical', 'high', 'medium', 'low', 'info')),
    category VARCHAR(100),
    rule_id VARCHAR(150),
    line_start INTEGER CHECK (line_start IS NULL OR line_start > 0),
    line_end INTEGER CHECK (line_end IS NULL OR line_end > 0),
    recommendation TEXT,
    code_snippet TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'open'
        CHECK (status IN ('open', 'resolved', 'ignored')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. AI ANALYSIS
CREATE TABLE ai_analysis (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    review_id UUID NOT NULL REFERENCES reviews(id) ON DELETE CASCADE,
    finding_id UUID REFERENCES findings(id) ON DELETE CASCADE,
    model_name VARCHAR(150),
    provider VARCHAR(50),
    prompt_version VARCHAR(50),
    result JSONB NOT NULL DEFAULT '{}'::jsonb,
    tokens_used INTEGER CHECK (tokens_used IS NULL OR tokens_used >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. REPORTS
CREATE TABLE reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    review_id UUID NOT NULL REFERENCES reviews(id) ON DELETE CASCADE,
    generated_by UUID REFERENCES users(id) ON DELETE SET NULL,
    report_type VARCHAR(30) NOT NULL DEFAULT 'summary'
        CHECK (report_type IN ('summary', 'detailed', 'security')),
    file_format VARCHAR(20) NOT NULL DEFAULT 'pdf'
        CHECK (file_format IN ('pdf', 'json', 'html')),
    storage_key TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. AUDIT LOGS
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    action VARCHAR(150) NOT NULL,
    entity_type VARCHAR(100),
    entity_id UUID,
    ip_address INET,
    user_agent TEXT,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- INDEXES

CREATE INDEX idx_projects_owner
    ON projects(owner_id);

CREATE INDEX idx_connections_user
    ON provider_connections(user_id);

CREATE INDEX idx_repositories_project
    ON repositories(project_id);

CREATE INDEX idx_reviews_project
    ON reviews(project_id);

CREATE INDEX idx_reviews_user
    ON reviews(user_id);

CREATE INDEX idx_reviews_status
    ON reviews(status);

CREATE INDEX idx_review_files_review
    ON review_files(review_id);

CREATE INDEX idx_analysis_jobs_review
    ON analysis_jobs(review_id);

CREATE INDEX idx_analysis_jobs_status
    ON analysis_jobs(status);

CREATE INDEX idx_findings_review
    ON findings(review_id);

CREATE INDEX idx_findings_severity
    ON findings(severity);

CREATE INDEX idx_ai_analysis_review
    ON ai_analysis(review_id);

CREATE INDEX idx_reports_review
    ON reports(review_id);

CREATE INDEX idx_audit_logs_user
    ON audit_logs(user_id);

CREATE INDEX idx_audit_logs_created
    ON audit_logs(created_at);