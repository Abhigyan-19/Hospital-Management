-- ==========================================================
-- Flyway Migration V4: Inpatient Care Module
-- ==========================================================

-- 1. Admission
CREATE TABLE IF NOT EXISTS admission (
    id BIGSERIAL PRIMARY KEY,
    patient_id BIGINT NOT NULL REFERENCES patient(id) ON DELETE CASCADE,
    admitting_doctor_id BIGINT NOT NULL REFERENCES doctor(id) ON DELETE RESTRICT,
    ward_id BIGINT NOT NULL REFERENCES ward(id) ON DELETE RESTRICT,
    bed_id BIGINT NOT NULL REFERENCES bed(id) ON DELETE RESTRICT,
    admitted_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    discharged_at TIMESTAMP WITHOUT TIME ZONE,
    status VARCHAR(30) NOT NULL DEFAULT 'ADMITTED'
        CHECK (status IN ('ADMITTED', 'DISCHARGED', 'TRANSFERRED', 'DECEASED'))
);

-- 2. Diagnosis
CREATE TABLE IF NOT EXISTS diagnosis (
    id BIGSERIAL PRIMARY KEY,
    admission_id BIGINT NOT NULL REFERENCES admission(id) ON DELETE CASCADE,
    doctor_id BIGINT NOT NULL REFERENCES doctor(id) ON DELETE RESTRICT,
    description TEXT NOT NULL,
    severity VARCHAR(20) NOT NULL
        CHECK (severity IN ('MILD', 'MODERATE', 'SEVERE', 'CRITICAL')),
    icd_code VARCHAR(30),
    diagnosed_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3. Nurse
CREATE TABLE IF NOT EXISTS nurse (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(50) NOT NULL,
    ward_id BIGINT REFERENCES ward(id) ON DELETE SET NULL,
    employee_code VARCHAR(50) NOT NULL UNIQUE
);

-- 4. Nurse Assignment (one attending nurse per admission per date and shift)
CREATE TABLE IF NOT EXISTS nurse_assignment (
    id BIGSERIAL PRIMARY KEY,
    admission_id BIGINT NOT NULL REFERENCES admission(id) ON DELETE CASCADE,
    nurse_id BIGINT NOT NULL REFERENCES nurse(id) ON DELETE CASCADE,
    shift_date DATE NOT NULL,
    shift VARCHAR(20) NOT NULL
        CHECK (shift IN ('MORNING', 'EVENING', 'NIGHT')),
    CONSTRAINT uq_nurse_assignment_admission_date_shift UNIQUE (admission_id, shift_date, shift)
);

-- 5. Emergency Contact
CREATE TABLE IF NOT EXISTS emergency_contact (
    id BIGSERIAL PRIMARY KEY,
    patient_id BIGINT NOT NULL REFERENCES patient(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    relationship VARCHAR(100) NOT NULL,
    phone VARCHAR(50) NOT NULL,
    alt_phone VARCHAR(50),
    is_primary BOOLEAN NOT NULL DEFAULT FALSE
);

-- 6. Patient Request
CREATE TABLE IF NOT EXISTS patient_request (
    id BIGSERIAL PRIMARY KEY,
    admission_id BIGINT NOT NULL REFERENCES admission(id) ON DELETE CASCADE,
    nurse_id BIGINT REFERENCES nurse(id) ON DELETE SET NULL,
    type VARCHAR(30) NOT NULL
        CHECK (type IN ('FALL', 'PAIN', 'FOOD_NOT_DELIVERED', 'OTHER')),
    description TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'OPEN'
        CHECK (status IN ('OPEN', 'RESOLVED')),
    raised_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP WITHOUT TIME ZONE
);

-- 7. Nursing Record
CREATE TABLE IF NOT EXISTS nursing_record (
    id BIGSERIAL PRIMARY KEY,
    admission_id BIGINT NOT NULL REFERENCES admission(id) ON DELETE CASCADE,
    nurse_id BIGINT NOT NULL REFERENCES nurse(id) ON DELETE RESTRICT,
    bp VARCHAR(30),
    temperature NUMERIC(5, 2),
    pulse INTEGER,
    spo2 INTEGER,
    notes TEXT,
    recorded_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 8. Discharge / Transfer
CREATE TABLE IF NOT EXISTS discharge_transfer (
    id BIGSERIAL PRIMARY KEY,
    admission_id BIGINT NOT NULL UNIQUE REFERENCES admission(id) ON DELETE CASCADE,
    doctor_id BIGINT NOT NULL REFERENCES doctor(id) ON DELETE RESTRICT,
    outcome VARCHAR(20) NOT NULL
        CHECK (outcome IN ('DISCHARGE', 'TRANSFER', 'DEATH')),
    destination_hospital VARCHAR(255),
    reason TEXT NOT NULL,
    decided_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    family_contact_id BIGINT REFERENCES emergency_contact(id) ON DELETE SET NULL,
    family_notified_at TIMESTAMP WITHOUT TIME ZONE
);

-- Optional user/role mapping for NURSE and optional admission link on prescriptions
ALTER TABLE app_users
    ADD COLUMN IF NOT EXISTS nurse_id BIGINT REFERENCES nurse(id) ON DELETE SET NULL;

ALTER TABLE prescriptions
    ADD COLUMN IF NOT EXISTS admission_id BIGINT REFERENCES admission(id) ON DELETE SET NULL;

-- Indexes on admission_id, patient_id, and common lookup columns
CREATE INDEX IF NOT EXISTS idx_admission_patient_id ON admission(patient_id);
CREATE INDEX IF NOT EXISTS idx_admission_status ON admission(status);
CREATE INDEX IF NOT EXISTS idx_diagnosis_admission_id ON diagnosis(admission_id);
CREATE INDEX IF NOT EXISTS idx_nurse_assignment_admission_id ON nurse_assignment(admission_id);
CREATE INDEX IF NOT EXISTS idx_nurse_assignment_nurse_date_shift ON nurse_assignment(nurse_id, shift_date, shift);
CREATE INDEX IF NOT EXISTS idx_emergency_contact_patient_id ON emergency_contact(patient_id);
CREATE INDEX IF NOT EXISTS idx_patient_request_admission_id ON patient_request(admission_id);
CREATE INDEX IF NOT EXISTS idx_patient_request_nurse_status ON patient_request(nurse_id, status);
CREATE INDEX IF NOT EXISTS idx_nursing_record_admission_id ON nursing_record(admission_id);
CREATE INDEX IF NOT EXISTS idx_discharge_transfer_admission_id ON discharge_transfer(admission_id);
CREATE INDEX IF NOT EXISTS idx_prescriptions_admission_id ON prescriptions(admission_id);
CREATE INDEX IF NOT EXISTS idx_app_users_nurse_id ON app_users(nurse_id);
