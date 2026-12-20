-- ==========================================================
-- Flyway Migration V6: Room Hierarchy & Non-Overlapping Bed Assignments
-- 1. Adds ROOM entity between WARD and BED (WARD -> ROOM -> BED)
-- 2. Adds BED_ASSIGNMENT occupancy/transfer history with half-open intervals
--    [start_time, end_time) and PostgreSQL EXCLUDE USING gist constraints:
--      - One unique room/bed per admission at any instant
--      - One unique admission per bed at any instant (no double-booking)
-- 3. Backward-compatible: preserves admission.ward_id & admission.bed_id
--    and backfills default rooms + active/historical bed_assignment rows.
-- ==========================================================

CREATE EXTENSION IF NOT EXISTS btree_gist;

-- 1. Room Table (Weak Entity of Ward: identified by ward_id + room_number)
CREATE TABLE IF NOT EXISTS room (
    id BIGSERIAL PRIMARY KEY,
    ward_id BIGINT NOT NULL REFERENCES ward(id) ON DELETE RESTRICT,
    room_number VARCHAR(50) NOT NULL,
    room_type VARCHAR(30) NOT NULL DEFAULT 'GENERAL'
        CHECK (room_type IN ('ICU', 'GENERAL', 'PRIVATE', 'SEMI_PRIVATE', 'ISOLATION', 'EMERGENCY')),
    capacity INTEGER NOT NULL DEFAULT 1 CHECK (capacity > 0),
    CONSTRAINT uq_ward_room UNIQUE (ward_id, room_number)
);

CREATE INDEX IF NOT EXISTS idx_room_ward_id ON room(ward_id);

-- 2. Add nullable room_id on bed for backward compatibility
ALTER TABLE bed
    ADD COLUMN IF NOT EXISTS room_id BIGINT REFERENCES room(id) ON DELETE RESTRICT;

CREATE INDEX IF NOT EXISTS idx_bed_room_id ON bed(room_id);

-- Backfill one default room per ward (inferred room_type from ward name)
INSERT INTO room (ward_id, room_number, room_type, capacity)
SELECT
    w.id,
    'R-101',
    CASE
        WHEN UPPER(w.name) LIKE '%ICU%' OR UPPER(w.name) LIKE '%INTENSIVE%' THEN 'ICU'
        WHEN UPPER(w.name) LIKE '%ISOLAT%' THEN 'ISOLATION'
        WHEN UPPER(w.name) LIKE '%EMERG%' OR UPPER(w.name) LIKE '%ER%' THEN 'EMERGENCY'
        WHEN UPPER(w.name) LIKE '%PRIVATE%' THEN 'PRIVATE'
        ELSE 'GENERAL'
    END,
    GREATEST(COALESCE((SELECT COUNT(*) FROM bed b WHERE b.ward_id = w.id), 1), 1)
FROM ward w
ON CONFLICT (ward_id, room_number) DO NOTHING;

-- Attach existing beds to their ward's default room
UPDATE bed b
SET room_id = r.id
FROM room r
WHERE r.ward_id = b.ward_id
  AND r.room_number = 'R-101'
  AND b.room_id IS NULL;

-- 3. Bed Assignment History Table (supports multi-room transfers per admission)
CREATE TABLE IF NOT EXISTS bed_assignment (
    id BIGSERIAL PRIMARY KEY,
    admission_id BIGINT NOT NULL REFERENCES admission(id) ON DELETE RESTRICT,
    bed_id BIGINT NOT NULL REFERENCES bed(id) ON DELETE RESTRICT,
    start_time TIMESTAMPTZ NOT NULL,
    end_time TIMESTAMPTZ,
    transfer_reason VARCHAR(50) NOT NULL DEFAULT 'ADMISSION'
        CHECK (transfer_reason IN ('ADMISSION', 'STEP_DOWN', 'ESCALATION', 'TRANSFER', 'DISCHARGE', 'OTHER')),
    assigned_by BIGINT REFERENCES doctor(id) ON DELETE SET NULL,
    notes VARCHAR(500),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_bed_assignment_window CHECK (end_time IS NULL OR end_time > start_time),

    -- Guarantee 1: At any instant T, an admission is assigned to at most ONE unique bed/room
    CONSTRAINT excl_admission_single_bed
        EXCLUDE USING gist (
            admission_id WITH =,
            tstzrange(start_time, COALESCE(end_time, 'infinity'::timestamptz), '[)') WITH &&
        ),

    -- Guarantee 2: At any instant T, a bed hosts at most ONE unique admission (no double-booking)
    CONSTRAINT excl_bed_single_admission
        EXCLUDE USING gist (
            bed_id WITH =,
            tstzrange(start_time, COALESCE(end_time, 'infinity'::timestamptz), '[)') WITH &&
        )
);

CREATE INDEX IF NOT EXISTS idx_bed_assignment_admission_time
    ON bed_assignment(admission_id, start_time, end_time);
CREATE INDEX IF NOT EXISTS idx_bed_assignment_bed_time
    ON bed_assignment(bed_id, start_time, end_time);

-- Backfill existing admissions into bed_assignment
INSERT INTO bed_assignment (
    admission_id,
    bed_id,
    start_time,
    end_time,
    transfer_reason,
    assigned_by,
    notes
)
SELECT
    a.id,
    a.bed_id,
    a.admitted_at AT TIME ZONE 'UTC',
    CASE
        WHEN a.discharged_at IS NOT NULL THEN a.discharged_at AT TIME ZONE 'UTC'
        WHEN a.status <> 'ADMITTED' THEN (a.admitted_at + INTERVAL '1 minute') AT TIME ZONE 'UTC'
        ELSE NULL
    END,
    'ADMISSION',
    a.admitting_doctor_id,
    'Backfilled from admission table by V6 migration'
FROM admission a
WHERE NOT EXISTS (
    SELECT 1 FROM bed_assignment ba WHERE ba.admission_id = a.id
)
ON CONFLICT DO NOTHING;
