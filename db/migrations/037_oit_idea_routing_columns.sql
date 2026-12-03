-- Migration 037: OIT IDEA export — routing columns (ADR 0005)
--
-- The 2026-11-16 IDEA export ("ITG - IDEA Requests - 1 year view All
-- IT Governance") adds three columns the 2026-08-02 cut lacked:
--
--   Due            — OIT's due date for the request (date only).
--   Resp Group     — the OIT team or governance body the request is
--                    assigned to: OIT-ProductTeam, OIT-PMO, the IT
--                    Steering Committee, or one of the three technology
--                    advisory boards.
--   Responsibility — the person OIT assigned, or "Unassigned".
--
-- Same projection posture as Migration 023: raw export values,
-- verbatim, nullable because older cuts don't carry them. A re-import
-- of an older cut leaves them untouched (the importer only overwrites
-- them when the cut supplies the column).

BEGIN;

ALTER TABLE oit_idea_requests
  ADD COLUMN IF NOT EXISTS due_date        DATE,
  ADD COLUMN IF NOT EXISTS resp_group      TEXT,
  ADD COLUMN IF NOT EXISTS responsibility  TEXT;

COMMIT;
