ALTER TABLE activities
    ADD COLUMN status VARCHAR(20) NOT NULL DEFAULT 'OPEN',
    ADD CONSTRAINT chk_activities_status CHECK (status IN ('OPEN', 'BLOCKED'));
