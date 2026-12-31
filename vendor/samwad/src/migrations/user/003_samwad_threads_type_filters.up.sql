ALTER TABLE samwad_threads ADD COLUMN thread_type TEXT;
ALTER TABLE samwad_threads ADD COLUMN entity_id TEXT;
ALTER TABLE samwad_threads ADD COLUMN ticket_number TEXT;
ALTER TABLE samwad_threads ADD COLUMN status TEXT;
ALTER TABLE samwad_threads ADD COLUMN priority TEXT;
ALTER TABLE samwad_threads ADD COLUMN assigned_staff_id TEXT;
ALTER TABLE samwad_threads ADD COLUMN visit_required INTEGER DEFAULT 0;
ALTER TABLE samwad_threads ADD COLUMN business_code TEXT;

UPDATE samwad_threads
SET
  thread_type = COALESCE(
    NULLIF(thread_type, ''),
    NULLIF(json_extract(payload_json, '$.thread_type'), ''),
    NULLIF(json_extract(payload_json, '$.type'), ''),
    NULLIF(json_extract(payload_json, '$.ticket_type'), ''),
    'direct'
  ),
  entity_id = COALESCE(NULLIF(entity_id, ''), json_extract(payload_json, '$.entity_id'), ''),
  ticket_number = COALESCE(NULLIF(ticket_number, ''), json_extract(payload_json, '$.ticket_number'), ''),
  status = COALESCE(NULLIF(status, ''), LOWER(COALESCE(json_extract(payload_json, '$.status'), 'open'))),
  priority = COALESCE(NULLIF(priority, ''), LOWER(COALESCE(json_extract(payload_json, '$.priority'), 'normal'))),
  assigned_staff_id = COALESCE(
    NULLIF(assigned_staff_id, ''),
    NULLIF(json_extract(payload_json, '$.assigned_staff_id'), ''),
    NULLIF(json_extract(payload_json, '$.assignee_id'), ''),
    ''
  ),
  visit_required = COALESCE(
    visit_required,
    CASE WHEN json_extract(payload_json, '$.visit_required') = 1 THEN 1 ELSE 0 END
  ),
  business_code = COALESCE(NULLIF(business_code, ''), json_extract(payload_json, '$.business_code'), '');

CREATE INDEX IF NOT EXISTS idx_samwad_threads_type_activity
  ON samwad_threads(thread_type, last_activity_time DESC);
CREATE INDEX IF NOT EXISTS idx_samwad_threads_type_status_activity
  ON samwad_threads(thread_type, status, last_activity_time DESC);
CREATE INDEX IF NOT EXISTS idx_samwad_threads_type_staff_status
  ON samwad_threads(thread_type, assigned_staff_id, status);
CREATE INDEX IF NOT EXISTS idx_samwad_threads_type_priority
  ON samwad_threads(thread_type, priority);
CREATE INDEX IF NOT EXISTS idx_samwad_threads_type_visit
  ON samwad_threads(thread_type, visit_required);
CREATE INDEX IF NOT EXISTS idx_samwad_threads_type_business
  ON samwad_threads(thread_type, business_code);
