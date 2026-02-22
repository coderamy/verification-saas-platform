-- Initialize verification database
-- Create extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create verification_requests table
CREATE TABLE IF NOT EXISTS verification_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) NOT NULL,
    company_id UUID,
    status VARCHAR(50) DEFAULT 'pending',
    verification_type VARCHAR(50) DEFAULT 'email',
    risk_score FLOAT,
    details JSONB,
    file_path VARCHAR(512),
    result JSONB,
    error_message TEXT,
    processed_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_verification_email ON verification_requests(email);
CREATE INDEX IF NOT EXISTS idx_verification_company_id ON verification_requests(company_id);
CREATE INDEX IF NOT EXISTS idx_verification_status ON verification_requests(status);
CREATE INDEX IF NOT EXISTS idx_verification_created_at ON verification_requests(created_at);

-- Grant permissions
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO postgres;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO postgres;
