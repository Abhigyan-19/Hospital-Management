-- ==========================================================
-- Flyway Migration V5: Relational & Weak-Entity Enhancements
-- 1. patient.gender -> CHAR(1) ('M', 'F', 'O')
-- 2. bed.bed_number -> INTEGER
-- 3. bed_schedule weak entity for Bed occupancy/reservation windows
-- 4. doctor_schedule & doctor_leave weak entities for Doctor availability
-- ==========================================================

-- 1. Normalize patient.gender to CHAR(1)
UPDATE patient
SET gender = CASE
    WHEN UPPER(TRIM(gender)) IN ('M', 'MALE') THEN 'M'
    WHEN UPPER(TRIM(gender)) IN ('F', 'FEMALE') THEN 'F'
    WHEN gender IS NOT NULL AND TRIM(gender) <> '' THEN 'O'
    ELSE NULL
END;

ALTER TABLE patient
    ALTER COLUMN gender TYPE CHAR(1) USING LEFT(UPPER(TRIM(gender)), 1),
    ADD CONSTRAINT chk_patient_gender CHECK (gender IN ('M', 'F', 'O'));

-- 2. Convert bed.bed_number to INTEGER (extracting trailing digits if alphanumeric)
ALTER TABLE bed
    ALTER COLUMN bed_number TYPE INTEGER
    USING COALESCE(NULLIF(regexp_replace(bed_number, '[^0-9]', '', 'g'), '')::INTEGER, id::INTEGER),
    ADD CONSTRAINT chk_bed_number_positive CHECK (bed_number > 0);

-- 3. Bed Schedule Weak Entity
CREATE TABLE IF NOT EXISTS bed_schedule (
    id BIGSERIAL PRIMARY KEY,
    bed_id BIGINT NOT NULL REFERENCES bed(id) ON DELETE CASCADE,
    patient_id BIGINT REFERENCES patient(id) ON DELETE SET NULL,
    admission_id BIGINT REFERENCES admission(id) ON DELETE SET NULL,
    start_time TIMESTAMP WITHOUT TIME ZONE NOT NULL,
    expected_end_time TIMESTAMP WITHOUT TIME ZONE NOT NULL,
    actual_end_time TIMESTAMP WITHOUT TIME ZONE,
    status VARCHAR(30) NOT NULL DEFAULT 'RESERVED'
        CHECK (status IN ('RESERVED', 'OCCUPIED', 'RELEASED', 'CANCELLED', 'MAINTENANCE')),
    notes VARCHAR(500),
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_bed_schedule_key UNIQUE (bed_id, start_time),
    CONSTRAINT chk_bed_schedule_window CHECK (expected_end_time > start_time)
);

CREATE INDEX IF NOT EXISTS idx_bed_schedule_bed_window
    ON bed_schedule(bed_id, start_time, expected_end_time);

-- Backfill currently occupied beds into bed_schedule
INSERT INTO bed_schedule (bed_id, patient_id, start_time, expected_end_time, status, notes)
SELECT
    b.id,
    b.patient_id,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP + INTERVAL '3 days',
    'OCCUPIED',
    'Migrated active occupancy'
FROM bed b
WHERE b.status = 'OCCUPIED'
ON CONFLICT (bed_id, start_time) DO NOTHING;

-- 4. Doctor Schedule & Doctor Leave Weak Entities
CREATE TABLE IF NOT EXISTS doctor_schedule (
    id BIGSERIAL PRIMARY KEY,
    doctor_id BIGINT NOT NULL REFERENCES doctor(id) ON DELETE CASCADE,
    day_of_week VARCHAR(20) NOT NULL
        CHECK (day_of_week IN ('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday')),
    start_time VARCHAR(10) NOT NULL,
    end_time VARCHAR(10) NOT NULL,
    slot_minutes INTEGER NOT NULL DEFAULT 30 CHECK (slot_minutes > 0),
    CONSTRAINT uq_doctor_schedule_slot UNIQUE (doctor_id, day_of_week, start_time),
    CONSTRAINT chk_doctor_schedule_hours CHECK (end_time > start_time)
);

CREATE TABLE IF NOT EXISTS doctor_leave (
    id BIGSERIAL PRIMARY KEY,
    doctor_id BIGINT NOT NULL REFERENCES doctor(id) ON DELETE CASCADE,
    leave_date DATE NOT NULL,
    start_time VARCHAR(10),
    end_time VARCHAR(10),
    reason VARCHAR(255),
    CONSTRAINT uq_doctor_leave_key UNIQUE (doctor_id, leave_date, start_time)
);

-- Migrate existing 1:1 doctor_availability rows if the legacy table exists
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'doctor_availability') THEN
        INSERT INTO doctor_schedule (doctor_id, day_of_week, start_time, end_time, slot_minutes)
        SELECT
            da.doctor_id,
            TRIM(d.day_name),
            COALESCE(NULLIF(TRIM(da.start_time), ''), '09:00'),
            COALESCE(NULLIF(TRIM(da.end_time), ''), '17:00'),
            COALESCE(NULLIF(da.slot_minutes, 0), 30)
        FROM doctor_availability da
        CROSS JOIN LATERAL unnest(string_to_array(COALESCE(da.working_days, ''), ',')) AS d(day_name)
        WHERE TRIM(d.day_name) IN ('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday')
        ON CONFLICT (doctor_id, day_of_week, start_time) DO NOTHING;

        INSERT INTO doctor_leave (doctor_id, leave_date, start_time, end_time, reason)
        SELECT
            da.doctor_id,
            TRIM(l.leave_str)::DATE,
            NULL,
            NULL,
            'Migrated leave date'
        FROM doctor_availability da
        CROSS JOIN LATERAL unnest(string_to_array(COALESCE(da.leave_dates, ''), ',')) AS l(leave_str)
        WHERE TRIM(l.leave_str) ~ '^\d{4}-\d{2}-\d{2}$'
        ON CONFLICT (doctor_id, leave_date, start_time) DO NOTHING;
    END IF;
END $$;

-- 5. Archive appointments into patient_visit_history before deletion
CREATE OR REPLACE FUNCTION trg_fn_archive_deleted_appointment()
RETURNS TRIGGER AS $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM patient_visit_history WHERE appointment_id = OLD.id) THEN
        INSERT INTO patient_visit_history (
            patient_id,
            patient_name,
            patient_phone,
            doctor_id,
            doctor_name,
            doctor_specialization,
            appointment_id,
            visit_date,
            visit_time,
            diagnosis,
            treatment_notes,
            completed_at
        )
        SELECT
            p.id,
            p.name,
            p.phone,
            d.id,
            d.name,
            d.specialization,
            OLD.id,
            OLD.date,
            OLD.time,
            COALESCE(mr.diagnosis, 'Archived Appointment (' || COALESCE(OLD.status, 'UNKNOWN') || ')'),
            COALESCE(mr.notes, 'Archived upon deletion from appointments table'),
            CURRENT_TIMESTAMP
        FROM patient p
        LEFT JOIN doctor d ON d.id = OLD.doctor_id
        LEFT JOIN medical_record mr ON mr.appointment_id = OLD.id
        WHERE p.id = OLD.patient_id;
    END IF;
    RETURN OLD;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_appointment_before_delete_archive ON appointments;
CREATE TRIGGER trg_appointment_before_delete_archive
BEFORE DELETE ON appointments
FOR EACH ROW
EXECUTE FUNCTION trg_fn_archive_deleted_appointment();
