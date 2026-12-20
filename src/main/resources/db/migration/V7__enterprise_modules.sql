-- =====================================================================
-- Flyway Migration V7: Enterprise Hospital Modules (Neon / PostgreSQL)
-- Safe & idempotent: uses CREATE TABLE IF NOT EXISTS / CREATE INDEX IF NOT EXISTS.
-- Compatible with Neon PostgreSQL SQL Editor (copy-paste ready).
-- =====================================================================

CREATE EXTENSION IF NOT EXISTS btree_gist;

-- 1. Emergency Triage Queue (ESI Levels 1-5)
CREATE TABLE IF NOT EXISTS emergency_triage_case (
    id              BIGSERIAL PRIMARY KEY,
    case_code       VARCHAR(30) NOT NULL UNIQUE,
    patient_id      BIGINT REFERENCES patient(id) ON DELETE SET NULL,
    patient_name    VARCHAR(150) NOT NULL,
    age_years       INTEGER CHECK (age_years IS NULL OR age_years BETWEEN 0 AND 130),
    chief_complaint TEXT NOT NULL,
    esi_level       INTEGER NOT NULL CHECK (esi_level BETWEEN 1 AND 5),
    assigned_bay    VARCHAR(60),
    assigned_doctor_id BIGINT REFERENCES doctor(id) ON DELETE SET NULL,
    status          VARCHAR(30) NOT NULL DEFAULT 'WAITING'
        CHECK (status IN ('WAITING', 'TRIAGED', 'IN_BAY', 'ADMITTED', 'DISCHARGED')),
    arrived_at      TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_er_triage_esi_status ON emergency_triage_case(esi_level, status, arrived_at);

-- 2. Pharmacy Inventory & Dispense Audit
CREATE TABLE IF NOT EXISTS pharmacy_inventory_item (
    id              BIGSERIAL PRIMARY KEY,
    medication_name VARCHAR(150) NOT NULL,
    category        VARCHAR(80) NOT NULL DEFAULT 'General',
    batch_number    VARCHAR(60) NOT NULL,
    stock_qty       INTEGER NOT NULL DEFAULT 0 CHECK (stock_qty >= 0),
    reorder_level   INTEGER NOT NULL DEFAULT 50 CHECK (reorder_level >= 0),
    unit_price      NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (unit_price >= 0),
    expiry_date     DATE NOT NULL,
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_pharmacy_med_batch UNIQUE (medication_name, batch_number)
);
CREATE INDEX IF NOT EXISTS idx_pharmacy_low_stock ON pharmacy_inventory_item(stock_qty, reorder_level);
CREATE INDEX IF NOT EXISTS idx_pharmacy_expiry ON pharmacy_inventory_item(expiry_date);

CREATE TABLE IF NOT EXISTS pharmacy_dispense_log (
    id              BIGSERIAL PRIMARY KEY,
    inventory_id    BIGINT NOT NULL REFERENCES pharmacy_inventory_item(id) ON DELETE RESTRICT,
    prescription_id BIGINT REFERENCES prescriptions(id) ON DELETE SET NULL,
    patient_id      BIGINT REFERENCES patient(id) ON DELETE SET NULL,
    quantity        INTEGER NOT NULL CHECK (quantity > 0),
    dispensed_by    BIGINT REFERENCES app_users(id) ON DELETE SET NULL,
    dispensed_at    TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3. Diagnostic Laboratory & Radiology Orders
CREATE TABLE IF NOT EXISTS lab_order (
    id              BIGSERIAL PRIMARY KEY,
    order_code      VARCHAR(30) NOT NULL UNIQUE,
    patient_id      BIGINT REFERENCES patient(id) ON DELETE RESTRICT,
    doctor_id       BIGINT REFERENCES doctor(id) ON DELETE SET NULL,
    admission_id    BIGINT REFERENCES admission(id) ON DELETE SET NULL,
    test_name       VARCHAR(160) NOT NULL,
    category        VARCHAR(40) NOT NULL
        CHECK (category IN ('PATHOLOGY', 'BIOCHEMISTRY', 'RADIOLOGY', 'MICROBIOLOGY')),
    priority        VARCHAR(20) NOT NULL DEFAULT 'ROUTINE'
        CHECK (priority IN ('STAT', 'URGENT', 'ROUTINE')),
    status          VARCHAR(20) NOT NULL DEFAULT 'ORDERED'
        CHECK (status IN ('ORDERED', 'COLLECTED', 'PROCESSING', 'VERIFIED', 'CANCELLED')),
    result_summary  TEXT,
    reference_range VARCHAR(120),
    ordered_at      TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    verified_at     TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_lab_order_status_priority ON lab_order(status, priority, ordered_at);

-- 4. Blood Bank & Donor Registry
CREATE TABLE IF NOT EXISTS blood_donor (
    id              BIGSERIAL PRIMARY KEY,
    donor_code      VARCHAR(30) NOT NULL UNIQUE,
    full_name       VARCHAR(150) NOT NULL,
    blood_group     VARCHAR(5) NOT NULL
        CHECK (blood_group IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')),
    phone           VARCHAR(30) NOT NULL,
    last_donated_at DATE,
    eligibility     VARCHAR(30) NOT NULL DEFAULT 'CLEARED'
        CHECK (eligibility IN ('CLEARED', 'DEFERRED', 'PENDING_SCREEN')),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS blood_bank_unit (
    id              BIGSERIAL PRIMARY KEY,
    unit_code       VARCHAR(40) NOT NULL UNIQUE,
    donor_id        BIGINT REFERENCES blood_donor(id) ON DELETE SET NULL,
    blood_group     VARCHAR(5) NOT NULL
        CHECK (blood_group IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')),
    component       VARCHAR(40) NOT NULL DEFAULT 'WHOLE_BLOOD'
        CHECK (component IN ('WHOLE_BLOOD', 'PRBC', 'PLATELETS', 'PLASMA', 'CRYOPRECIPITATE')),
    status          VARCHAR(25) NOT NULL DEFAULT 'AVAILABLE'
        CHECK (status IN ('AVAILABLE', 'RESERVED', 'ISSUED', 'EXPIRED', 'DISCARDED')),
    collected_at    DATE NOT NULL,
    expires_at      DATE NOT NULL,
    issued_to_patient_id BIGINT REFERENCES patient(id) ON DELETE SET NULL,
    CONSTRAINT chk_blood_unit_dates CHECK (expires_at > collected_at)
);
CREATE INDEX IF NOT EXISTS idx_blood_unit_group_status ON blood_bank_unit(blood_group, status, expires_at);

-- 5. Operation Theatre (OT) & Surgery Scheduling (no double-booked theatre!)
CREATE TABLE IF NOT EXISTS ot_theatre (
    id              BIGSERIAL PRIMARY KEY,
    code            VARCHAR(30) NOT NULL UNIQUE,
    name            VARCHAR(100) NOT NULL,
    specialty       VARCHAR(80) NOT NULL,
    active          BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS ot_surgery_schedule (
    id              BIGSERIAL PRIMARY KEY,
    case_code       VARCHAR(30) NOT NULL UNIQUE,
    theatre_id      BIGINT NOT NULL REFERENCES ot_theatre(id) ON DELETE RESTRICT,
    patient_id      BIGINT REFERENCES patient(id) ON DELETE RESTRICT,
    lead_surgeon_id BIGINT REFERENCES doctor(id) ON DELETE SET NULL,
    procedure_name  VARCHAR(200) NOT NULL,
    start_time      TIMESTAMPTZ NOT NULL,
    end_time        TIMESTAMPTZ NOT NULL,
    status          VARCHAR(25) NOT NULL DEFAULT 'SCHEDULED'
        CHECK (status IN ('SCHEDULED', 'PRE_OP', 'IN_SURGERY', 'RECOVERY', 'COMPLETED', 'CANCELLED')),
    pre_op_notes    TEXT,
    CONSTRAINT chk_ot_time_window CHECK (end_time > start_time),
    CONSTRAINT excl_ot_no_overlap
        EXCLUDE USING gist (
            theatre_id WITH =,
            tstzrange(start_time, end_time, '[)') WITH &&
        ) WHERE (status <> 'CANCELLED')
);
CREATE INDEX IF NOT EXISTS idx_ot_schedule_start ON ot_surgery_schedule(start_time, status);

-- 6. Insurance, TPA & Revenue Cycle Claims
CREATE TABLE IF NOT EXISTS insurance_claim (
    id              BIGSERIAL PRIMARY KEY,
    claim_code      VARCHAR(30) NOT NULL UNIQUE,
    patient_id      BIGINT REFERENCES patient(id) ON DELETE RESTRICT,
    bill_id         BIGINT REFERENCES bills(id) ON DELETE SET NULL,
    payer_name      VARCHAR(150) NOT NULL,
    policy_number   VARCHAR(80) NOT NULL,
    icd10_code      VARCHAR(20),
    billed_amount   NUMERIC(12, 2) NOT NULL CHECK (billed_amount >= 0),
    approved_amount NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (approved_amount >= 0 AND approved_amount <= billed_amount),
    status          VARCHAR(25) NOT NULL DEFAULT 'PRE_AUTH'
        CHECK (status IN ('PRE_AUTH', 'SUBMITTED', 'APPROVED', 'PARTIAL', 'DENIED', 'SETTLED')),
    submitted_at    TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_insurance_claim_status ON insurance_claim(status, submitted_at);

-- 7. Ambulance Fleet & Dispatch
CREATE TABLE IF NOT EXISTS ambulance_unit (
    id              BIGSERIAL PRIMARY KEY,
    unit_code       VARCHAR(30) NOT NULL UNIQUE,
    vehicle_type    VARCHAR(60) NOT NULL,
    crew_summary    VARCHAR(200),
    current_location VARCHAR(200),
    status          VARCHAR(25) NOT NULL DEFAULT 'AVAILABLE'
        CHECK (status IN ('AVAILABLE', 'EN_ROUTE', 'ON_SCENE', 'MAINTENANCE'))
);

CREATE TABLE IF NOT EXISTS ambulance_dispatch (
    id              BIGSERIAL PRIMARY KEY,
    ambulance_id    BIGINT NOT NULL REFERENCES ambulance_unit(id) ON DELETE RESTRICT,
    triage_case_id  BIGINT REFERENCES emergency_triage_case(id) ON DELETE SET NULL,
    pickup_address  TEXT NOT NULL,
    eta_minutes     INTEGER CHECK (eta_minutes IS NULL OR eta_minutes >= 0),
    dispatched_at   TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    completed_at    TIMESTAMPTZ
);

-- 8. Biomedical Equipment & IoMT Asset Registry
CREATE TABLE IF NOT EXISTS medical_equipment (
    id              BIGSERIAL PRIMARY KEY,
    asset_code      VARCHAR(30) NOT NULL UNIQUE,
    serial_number   VARCHAR(80) UNIQUE,
    equipment_name  VARCHAR(150) NOT NULL,
    department_id   BIGINT REFERENCES department(id) ON DELETE SET NULL,
    status          VARCHAR(25) NOT NULL DEFAULT 'OPERATIONAL'
        CHECK (status IN ('OPERATIONAL', 'IN_USE', 'MAINTENANCE', 'CALIBRATION', 'RETIRED')),
    utilization_pct INTEGER NOT NULL DEFAULT 0 CHECK (utilization_pct BETWEEN 0 AND 100),
    next_service_on DATE,
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 9. Telemedicine Video Sessions
CREATE TABLE IF NOT EXISTS telemedicine_session (
    id              BIGSERIAL PRIMARY KEY,
    session_code    VARCHAR(30) NOT NULL UNIQUE,
    patient_id      BIGINT REFERENCES patient(id) ON DELETE RESTRICT,
    doctor_id       BIGINT REFERENCES doctor(id) ON DELETE RESTRICT,
    scheduled_at    TIMESTAMPTZ NOT NULL,
    room_url        TEXT,
    status          VARCHAR(25) NOT NULL DEFAULT 'SCHEDULED'
        CHECK (status IN ('SCHEDULED', 'READY', 'LIVE', 'COMPLETED', 'CANCELLED')),
    clinical_summary TEXT
);

-- 10. AI Clinical Decision Support (CDS) Immutable Audit Log
CREATE TABLE IF NOT EXISTS ai_cds_audit_log (
    id              BIGSERIAL PRIMARY KEY,
    patient_id      BIGINT REFERENCES patient(id) ON DELETE SET NULL,
    clinician_id    BIGINT REFERENCES app_users(id) ON DELETE SET NULL,
    news2_score     INTEGER CHECK (news2_score IS NULL OR news2_score BETWEEN 0 AND 20),
    risk_tier       VARCHAR(20) CHECK (risk_tier IN ('LOW', 'MEDIUM', 'HIGH')),
    interaction_flag VARCHAR(200),
    soap_draft      TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 11. HL7 FHIR R4 Interoperability Exchange Log
CREATE TABLE IF NOT EXISTS fhir_exchange_log (
    id              BIGSERIAL PRIMARY KEY,
    direction       VARCHAR(10) NOT NULL CHECK (direction IN ('INBOUND', 'OUTBOUND')),
    resource_type   VARCHAR(40) NOT NULL,
    resource_id     VARCHAR(80),
    payload         JSONB NOT NULL,
    status          VARCHAR(20) NOT NULL DEFAULT 'SUCCESS'
        CHECK (status IN ('SUCCESS', 'FAILED', 'PENDING')),
    exchanged_at    TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_fhir_exchange_type_time ON fhir_exchange_log(resource_type, exchanged_at);
