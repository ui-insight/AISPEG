-- Migration 036: register the Classroom Utilization Explorer request in the
-- Unified Technology Request registry (ADR 0005) and link it to its
-- portfolio entry.
--
-- Origin: an intake meeting on 2026-11-30 between Amy Thompson (Space
-- Planner, Facilities Services) and Barrie Robison, Luke Sheneman, and
-- Colin Addington. received_at is the meeting date; its time of day is a
-- placeholder.
--
-- Same shape as 032: the request records the demand, the portfolio entry
-- `classroom-utilization-explorer` records the work, and a 'converted-to'
-- link joins them. Disposition stays 'open' and track/stage/target stay
-- NULL, because the go decision is recorded on the portfolio entry and
-- prioritization is triage's call.
--
-- No roi_claims row: the expected return (time saved on the yearly
-- reconciliation, better-informed classroom decisions) has no measure yet.

DO $mig$
DECLARE
  req_title CONSTANT TEXT := 'Classroom Utilization Explorer: classroom use by building, room, and year';
  rid UUID;
BEGIN

IF NOT EXISTS (SELECT 1 FROM tech_requests WHERE origin = 'direct' AND title = req_title) THEN
  INSERT INTO tech_requests (origin, requestor_name, requestor_email, requestor_unit, title, need_statement, disposition, received_at)
  VALUES ('direct', 'Amy Thompson', 'amyjo@uidaho.edu', 'Space Planner, Facilities Services',
    req_title,
    $t$Amy Thompson, the university's Space Planner, asked for an interactive dashboard of classroom use. University leadership has asked for a closer look at how classrooms are used, starting with classrooms because their schedules are already recorded.

Today the data sits in two systems that are not integrated. FAMIS holds the space inventory, coded to the national Postsecondary Education Facilities Inventory and Classification Manual (FICM). 25Live holds the class schedule the Registrar's office maintains. Each year Thompson exports both and reconciles them in spreadsheets, including combining lecture and lab sections that 25Live lists separately. From that she computes, per room and space-use code, weekly room hours, weekly student contact hours, and seat fill, continuing the measures from the university's 2023 space utilization study.

Wanted: an interactive version of those reports with trends over time by building, room, and use code, and eventually a campus map. Expected value: less staff time on the yearly reconciliation, and evidence for decisions about classroom allocation, repurposing rooms for other uses such as student study space, and where classroom technology upgrades are worth funding. No measure is defined yet.

Starting point: the Classroom Utilization Explorer demo in the U of I × MindRouter App Gallery (https://ai.uidaho.edu/docs/gallery/apps/room-utilization/), which runs on a synthetic sample term.

Plan agreed at intake: Luke Sheneman leads the build with Thompson, who wants to learn the AI-assisted build process. Version 1 reads the yearly exports. Direct FAMIS and 25Live API access is a later step that needs arrangements with the system owners. The first planned audience is a leadership meeting in January 2027.$t$,
    'open', '2026-11-30T19:00:00Z')
  RETURNING id INTO rid;

  INSERT INTO tech_request_events (request_id, at, actor, event_type, note)
  VALUES (rid, '2026-11-30T19:00:00Z', 'migration-036', 'received',
    'Intake meeting with Thompson, Robison, Sheneman, and Addington.');

  INSERT INTO tech_request_events (request_id, at, actor, event_type, to_value, note)
  VALUES (rid, '2026-11-30T19:00:00Z', 'migration-036', 'converted', 'classroom-utilization-explorer',
    'Approved at intake with Sheneman as IIDS lead. It enters the portfolio as `classroom-utilization-explorer` (approved).');

  INSERT INTO tech_request_project_links (request_id, application_slug, link_type, created_by, note)
  VALUES (rid, 'classroom-utilization-explorer', 'converted-to', 'migration-036',
    'The Classroom Utilization Explorer is the tool this request asked for.')
  ON CONFLICT (request_id, application_slug, link_type) DO NOTHING;
END IF;

END
$mig$;
