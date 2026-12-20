# SEBASETHU Hospital Management System — Production-Ready ER Diagram

> **Basis:** Unified from `database/neon_init.sql` and Flyway migrations `V1__init_schema.sql` – `V5__schema_enhancements.sql`, with relational integrity, normalization, and healthcare production hardening applied.

---

## 1. Full Production ER Diagram (Mermaid)

Paste this block into [Mermaid Live Editor](https://mermaid.live), GitHub Markdown, Notion, or VS Code Markdown Preview to export high-resolution SVG/PNG slides.

```mermaid
erDiagram
    %% =========================================================
    %% 1. ORGANIZATION & FACILITIES
    %% =========================================================
    DEPARTMENT {
        BIGINT id PK
        VARCHAR name UK "NOT NULL"
        BIGINT head_doctor_id FK "nullable -> DOCTOR"
        TEXT description "NOT NULL"
    }

    WARD {
        BIGINT id PK
        VARCHAR name UK "NOT NULL"
        BIGINT department_id FK "NOT NULL -> DEPARTMENT"
        INTEGER floor "NOT NULL"
    }

    ROOM {
        BIGINT id PK "Weak entity of WARD"
        BIGINT ward_id FK "UQ(ward_id, room_number)"
        VARCHAR room_number "NOT NULL"
        VARCHAR room_type "ICU|GENERAL|PRIVATE|ISOLATION"
        INTEGER capacity "CHECK > 0"
    }

    BED {
        BIGINT id PK "Weak entity of ROOM"
        BIGINT room_id FK "UQ(room_id, bed_number)"
        INTEGER bed_number "CHECK > 0"
        VARCHAR status "AVAILABLE|OCCUPIED|MAINTENANCE"
    }

    BED_ASSIGNMENT {
        BIGINT id PK "Occupancy & transfer history"
        BIGINT admission_id FK "NOT NULL -> ADMISSION"
        BIGINT bed_id FK "NOT NULL -> BED"
        TIMESTAMPTZ start_time "NOT NULL"
        TIMESTAMPTZ end_time "nullable (NULL = active)"
        VARCHAR transfer_reason "ADMISSION|STEP_DOWN|ESCALATION|OTHER"
        BIGINT assigned_by FK "nullable -> DOCTOR"
        VARCHAR notes
    }

    %% =========================================================
    %% 2. IDENTITY, RBAC & PEOPLE
    %% =========================================================
    APP_USERS {
        BIGINT id PK
        VARCHAR email UK "NOT NULL"
        VARCHAR password_hash "NOT NULL"
        VARCHAR full_name "NOT NULL"
        VARCHAR role "ADMIN|DOCTOR|NURSE|RECEPTIONIST|PATIENT"
        BIGINT doctor_id FK "nullable, exclusive arc"
        BIGINT patient_id FK "nullable, exclusive arc"
        BIGINT nurse_id FK "nullable, exclusive arc"
        BOOLEAN active "DEFAULT TRUE"
        VARCHAR approval_status "PENDING|APPROVED|REJECTED"
        TIMESTAMP created_at
    }

    REFRESH_TOKENS {
        BIGINT id PK
        VARCHAR token UK "NOT NULL"
        BIGINT user_id FK "NOT NULL -> APP_USERS"
        TIMESTAMPTZ expiry_date "NOT NULL"
    }

    PATIENT {
        BIGINT id PK
        VARCHAR name "NOT NULL"
        DATE date_of_birth "replaces static age"
        CHAR gender "CHECK M|F|O"
        VARCHAR phone
        VARCHAR blood_group
        VARCHAR allergies
        TIMESTAMP created_at
        TIMESTAMP deleted_at "soft delete"
    }

    EMERGENCY_CONTACT {
        BIGINT id PK
        BIGINT patient_id FK "NOT NULL"
        VARCHAR name "NOT NULL"
        VARCHAR relationship "NOT NULL"
        VARCHAR phone "NOT NULL"
        VARCHAR alt_phone
        BOOLEAN is_primary "DEFAULT FALSE"
    }

    DOCTOR {
        BIGINT id PK
        BIGINT department_id FK "NOT NULL -> DEPARTMENT"
        VARCHAR name "NOT NULL"
        VARCHAR specialization "NOT NULL"
        INTEGER experience "CHECK >= 0"
        VARCHAR phone
        BOOLEAN active "soft delete"
    }

    NURSE {
        BIGINT id PK
        BIGINT ward_id FK "nullable -> WARD"
        VARCHAR employee_code UK "NOT NULL"
        VARCHAR name "NOT NULL"
        VARCHAR phone "NOT NULL"
        BOOLEAN active "soft delete"
    }

    %% =========================================================
    %% 3. DOCTOR SCHEDULING (WEAK ENTITIES)
    %% =========================================================
    DOCTOR_SCHEDULE {
        BIGINT id PK "Weak entity of DOCTOR"
        BIGINT doctor_id FK "UQ(doctor_id, day, start)"
        VARCHAR day_of_week "Monday..Sunday"
        TIME start_time "NOT NULL"
        TIME end_time "CHECK > start_time"
        INTEGER slot_minutes "CHECK > 0"
    }

    DOCTOR_LEAVE {
        BIGINT id PK "Weak entity of DOCTOR"
        BIGINT doctor_id FK "UQ NULLS NOT DISTINCT"
        DATE leave_date "NOT NULL"
        TIME start_time "nullable (full day)"
        TIME end_time "nullable"
        VARCHAR reason
    }

    %% =========================================================
    %% 4. OUTPATIENT CLINICAL WORKFLOW
    %% =========================================================
    APPOINTMENTS {
        BIGINT id PK
        BIGINT patient_id FK "ON DELETE RESTRICT"
        BIGINT doctor_id FK "UQ(doctor, date, time)"
        DATE appointment_date "NOT NULL"
        TIME appointment_time "NOT NULL"
        VARCHAR status "SCHEDULED|CHECKED_IN|COMPLETED|CANCELLED|NO_SHOW"
        TIMESTAMP created_at
    }

    MEDICAL_RECORD {
        BIGINT id PK
        BIGINT patient_id FK "ON DELETE RESTRICT"
        BIGINT doctor_id FK "ON DELETE RESTRICT"
        BIGINT appointment_id FK "nullable"
        TEXT symptoms
        TEXT notes
        TIMESTAMP created_at
    }

    PRESCRIPTIONS {
        BIGINT id PK
        BIGINT patient_id FK "ON DELETE RESTRICT"
        BIGINT doctor_id FK "ON DELETE RESTRICT"
        BIGINT appointment_id FK "nullable"
        BIGINT admission_id FK "nullable"
        TEXT notes
        TIMESTAMP created_at
    }

    PRESCRIPTION_MEDICINES {
        BIGINT id PK
        BIGINT prescription_id FK "ON DELETE CASCADE"
        VARCHAR name "NOT NULL"
        VARCHAR dosage
        VARCHAR frequency
        VARCHAR duration
        VARCHAR patient_instructions
    }

    %% =========================================================
    %% 5. INPATIENT CARE MODULE (V4)
    %% =========================================================
    ADMISSION {
        BIGINT id PK
        BIGINT patient_id FK "ON DELETE RESTRICT"
        BIGINT admitting_doctor_id FK "ON DELETE RESTRICT"
        TIMESTAMPTZ admitted_at "NOT NULL"
        TIMESTAMPTZ discharged_at "nullable"
        VARCHAR status "ADMITTED|DISCHARGED|TRANSFERRED|DECEASED"
    }

    DIAGNOSIS {
        BIGINT id PK
        BIGINT admission_id FK "nullable"
        BIGINT medical_record_id FK "nullable"
        BIGINT doctor_id FK "ON DELETE RESTRICT"
        VARCHAR icd_code "ICD-10/11"
        TEXT description "NOT NULL"
        VARCHAR severity "MILD|MODERATE|SEVERE|CRITICAL"
        TIMESTAMP diagnosed_at "NOT NULL"
    }

    NURSE_ASSIGNMENT {
        BIGINT id PK
        BIGINT admission_id FK "UQ(admission, date, shift)"
        BIGINT nurse_id FK "ON DELETE RESTRICT"
        DATE shift_date "NOT NULL"
        VARCHAR shift "MORNING|EVENING|NIGHT"
    }

    NURSING_RECORD {
        BIGINT id PK
        BIGINT admission_id FK "ON DELETE RESTRICT"
        BIGINT nurse_id FK "ON DELETE RESTRICT"
        VARCHAR bp
        NUMERIC temperature
        INTEGER pulse
        INTEGER spo2
        TEXT notes
        TIMESTAMP recorded_at "NOT NULL"
    }

    PATIENT_REQUEST {
        BIGINT id PK
        BIGINT admission_id FK "ON DELETE RESTRICT"
        BIGINT nurse_id FK "nullable"
        VARCHAR type "FALL|PAIN|FOOD_NOT_DELIVERED|OTHER"
        TEXT description
        VARCHAR status "OPEN|RESOLVED"
        TIMESTAMP raised_at "NOT NULL"
        TIMESTAMP resolved_at "nullable"
    }

    DISCHARGE_TRANSFER {
        BIGINT id PK
        BIGINT admission_id UK "1:1 with ADMISSION"
        BIGINT doctor_id FK "ON DELETE RESTRICT"
        BIGINT family_contact_id FK "nullable -> EMERGENCY_CONTACT"
        VARCHAR outcome "DISCHARGE|TRANSFER|DEATH"
        VARCHAR destination_hospital "nullable"
        TEXT reason "NOT NULL"
        TIMESTAMP decided_at "NOT NULL"
        TIMESTAMP family_notified_at "nullable"
    }

    %% =========================================================
    %% 6. BILLING, TELEMETRY, AUDIT & ARCHIVE
    %% =========================================================
    BILLS {
        BIGINT id PK
        VARCHAR invoice_number UK "NOT NULL"
        BIGINT patient_id FK "ON DELETE RESTRICT"
        BIGINT appointment_id FK "nullable"
        BIGINT admission_id FK "nullable"
        NUMERIC subtotal "CHECK >= 0"
        NUMERIC tax_rate "DEFAULT 0.18"
        NUMERIC tax_amount "CHECK >= 0"
        NUMERIC amount "CHECK = subtotal + tax"
        TEXT description "NOT NULL"
        VARCHAR status "PENDING|PAID|PARTIAL|VOID|REFUNDED"
        VARCHAR payment_method
        TIMESTAMP paid_at "nullable"
        TIMESTAMP created_at
    }

    BILL_ITEMS {
        BIGINT id PK
        BIGINT bill_id FK "ON DELETE CASCADE"
        VARCHAR description "NOT NULL"
        INTEGER quantity "CHECK > 0"
        NUMERIC unit_price "CHECK >= 0"
        NUMERIC total_price "CHECK = qty * unit_price"
    }

    SMS_NOTIFICATION {
        BIGINT id PK
        BIGINT patient_id FK "ON DELETE SET NULL"
        VARCHAR sender_phone "NOT NULL"
        VARCHAR recipient_phone "NOT NULL"
        VARCHAR recipient_name "NOT NULL"
        VARCHAR type "NOT NULL"
        TEXT message "NOT NULL"
        VARCHAR status "QUEUED|SENT|FAILED"
        TIMESTAMP sent_at
    }

    AUDIT_LOG {
        BIGINT id PK
        BIGINT user_id FK "nullable ON DELETE SET NULL"
        VARCHAR actor_name
        VARCHAR role "NOT NULL"
        VARCHAR action "NOT NULL"
        VARCHAR entity "NOT NULL"
        VARCHAR entity_id
        TEXT summary
        VARCHAR ip_address
        TIMESTAMP timestamp
    }

    PATIENT_VISIT_HISTORY {
        BIGINT id PK "Trigger Snapshot Archive"
        BIGINT patient_id "no FK (immutable)"
        BIGINT doctor_id "no FK (immutable)"
        BIGINT appointment_id "no FK (immutable)"
        VARCHAR patient_name "snapshot"
        VARCHAR patient_phone "snapshot"
        VARCHAR doctor_name "snapshot"
        VARCHAR doctor_specialization "snapshot"
        DATE visit_date
        TIME visit_time
        TEXT diagnosis
        TEXT symptoms
        TEXT treatment_notes
        TEXT prescriptions_summary
        TEXT vitals
        TIMESTAMP completed_at
    }

    %% =========================================================
    %% RELATIONSHIPS
    %% =========================================================

    %% Organization & Facilities
    DEPARTMENT ||--o{ WARD : "contains"
    DEPARTMENT ||--o{ DOCTOR : "employs"
    DOCTOR o|--o| DEPARTMENT : "heads (head_doctor_id)"
    WARD ||--o{ ROOM : "contains (weak)"
    ROOM ||--o{ BED : "identifies (weak)"
    WARD ||--o{ NURSE : "assigns"
    BED ||--o{ BED_ASSIGNMENT : "assigned in"

    %% Identity & RBAC
    APP_USERS ||--o{ REFRESH_TOKENS : "holds"
    APP_USERS o|--o| DOCTOR : "maps to"
    APP_USERS o|--o| PATIENT : "maps to"
    APP_USERS o|--o| NURSE : "maps to"
    APP_USERS o|--o{ AUDIT_LOG : "performs"

    %% Patient & Contacts
    PATIENT ||--o{ EMERGENCY_CONTACT : "lists"
    PATIENT ||--o{ SMS_NOTIFICATION : "receives"

    %% Doctor Scheduling
    DOCTOR ||--o{ DOCTOR_SCHEDULE : "defines (weak)"
    DOCTOR ||--o{ DOCTOR_LEAVE : "takes (weak)"

    %% Outpatient Clinical
    PATIENT ||--o{ APPOINTMENTS : "books"
    DOCTOR ||--o{ APPOINTMENTS : "attends"
    PATIENT ||--o{ MEDICAL_RECORD : "has"
    DOCTOR ||--o{ MEDICAL_RECORD : "authors"
    APPOINTMENTS o|--o{ MEDICAL_RECORD : "documents"
    PATIENT ||--o{ PRESCRIPTIONS : "receives"
    DOCTOR ||--o{ PRESCRIPTIONS : "writes"
    APPOINTMENTS o|--o{ PRESCRIPTIONS : "issues"
    PRESCRIPTIONS ||--o{ PRESCRIPTION_MEDICINES : "contains"

    %% Inpatient Care
    PATIENT ||--o{ ADMISSION : "admitted as"
    DOCTOR ||--o{ ADMISSION : "admits"
    ADMISSION ||--o{ BED_ASSIGNMENT : "moves across rooms"
    DOCTOR o|--o{ BED_ASSIGNMENT : "orders transfer"
    ADMISSION o|--o{ PRESCRIPTIONS : "orders"
    ADMISSION o|--o{ DIAGNOSIS : "records"
    MEDICAL_RECORD o|--o{ DIAGNOSIS : "details"
    DOCTOR ||--o{ DIAGNOSIS : "makes"
    ADMISSION ||--o{ NURSE_ASSIGNMENT : "staffed by"
    NURSE ||--o{ NURSE_ASSIGNMENT : "works"
    ADMISSION ||--o{ NURSING_RECORD : "logs vitals"
    NURSE ||--o{ NURSING_RECORD : "records"
    ADMISSION ||--o{ PATIENT_REQUEST : "raises"
    NURSE o|--o{ PATIENT_REQUEST : "handles"
    ADMISSION ||--o| DISCHARGE_TRANSFER : "concludes with"
    DOCTOR ||--o{ DISCHARGE_TRANSFER : "authorizes"
    EMERGENCY_CONTACT o|--o{ DISCHARGE_TRANSFER : "notified"

    %% Billing
    PATIENT ||--o{ BILLS : "billed"
    APPOINTMENTS o|--o{ BILLS : "generates"
    ADMISSION o|--o{ BILLS : "generates"
    BILLS ||--o{ BILL_ITEMS : "itemizes"
```

---

## 2. Key Production Design Flaws Resolved

| # | Current Flaw (`neon_init.sql` / `V1`–`V5`) | Production Fix Applied Above |
|---|---|---|
| 1 | **Schema Drift:** `neon_init.sql` omits all 8 inpatient tables from `V4` and leaves `bed_schedule.admission_id` without a FK. | Unified all 27 entities with proper FKs (`bed_schedule.admission_id → ADMISSION`, `app_users.nurse_id → NURSE`, `prescriptions.admission_id → ADMISSION`). |
| 2 | **Unlinked String FKs:** `department.head_doctor` and `ward.department` are `VARCHAR`; `doctor` has no `department_id`. | Replaced with `department.head_doctor_id`, `ward.department_id`, and `doctor.department_id` foreign keys. |
| 3 | **Single-Bed `ADMISSION` & Transitive Dependency:** `admission` stored both `ward_id` and `bed_id`, losing room-transfer history (e.g., ICU → General) and allowing overlapping room assignments. | Removed `ward_id`/`bed_id` from `ADMISSION`; added `ROOM` (`WARD → ROOM → BED`) and `BED_ASSIGNMENT` with half-open intervals `[start_time, end_time)` and PostgreSQL `EXCLUDE USING gist` constraints to guarantee a **unique** bed/room at any point in time. |
| 4 | **Duplicate Columns:** `patient.emergency_contact` duplicates `emergency_contact` table; `patient.age` goes stale yearly; `medical_record.diagnosis` duplicates `diagnosis`. | Removed `patient.emergency_contact`; replaced `age` with `date_of_birth DATE`; unified diagnoses into `DIAGNOSIS` (linked to both `ADMISSION` and `MEDICAL_RECORD`). |
| 5 | **Weak Temporal Types & Double-Booking Risk:** `appointments.date`/`time` and `doctor_schedule`/`doctor_leave` times are `VARCHAR`; no unique slot constraint. | Converted to `DATE` and `TIME`, added `UNIQUE (doctor_id, appointment_date, appointment_time)` (partial index excluding `CANCELLED` in SQL), and `NULLS NOT DISTINCT` on `doctor_leave`. |
| 6 | **Dangerous `ON DELETE CASCADE`:** Deleting a `patient` or `doctor` wipes `bills`, `prescriptions`, `medical_record`, `appointments`, and `admission`. | Switched clinical & billing FKs to `ON DELETE RESTRICT` + soft delete (`deleted_at` / `active`). |
| 7 | **Unconstrained Financial & Role Rules:** `bills` lacks `appointment_id`/`admission_id` links and arithmetic `CHECK` constraints; `app_users` lacks exclusive-arc role constraint. | Linked `BILLS` to `APPOINTMENTS`/`ADMISSION`, added `CHECK` constraints on totals/statuses, and enforce exclusive arc on `(doctor_id, patient_id, nurse_id)`. |

---

## 3. Enforcing Room Transfers & Unique Point-in-Time Occupancy (PostgreSQL)

To guarantee that during any admission a patient can **move across rooms** (e.g., ICU → General) while occupying **exactly one unique room/bed at any point in time** (and no two admissions share a bed simultaneously), use half-open intervals `[start_time, end_time)` with `btree_gist` exclusion constraints:

```sql
CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE bed_assignment (
    id              BIGSERIAL PRIMARY KEY,
    admission_id    BIGINT NOT NULL REFERENCES admission(id) ON DELETE RESTRICT,
    bed_id          BIGINT NOT NULL REFERENCES bed(id) ON DELETE RESTRICT,
    start_time      TIMESTAMPTZ NOT NULL,
    end_time        TIMESTAMPTZ, -- NULL = currently active occupancy
    transfer_reason VARCHAR(50) NOT NULL DEFAULT 'ADMISSION',
    assigned_by     BIGINT REFERENCES doctor(id) ON DELETE SET NULL,
    notes           VARCHAR(500),
    CONSTRAINT chk_ba_window CHECK (end_time IS NULL OR end_time > start_time),

    -- 1. One unique room/bed per admission at any instant
    CONSTRAINT excl_admission_single_bed
        EXCLUDE USING gist (
            admission_id WITH =,
            tstzrange(start_time, COALESCE(end_time, 'infinity'::timestamptz), '[)') WITH &&
        ),

    -- 2. One unique admission per bed at any instant (no double-booking)
    CONSTRAINT excl_bed_single_admission
        EXCLUDE USING gist (
            bed_id WITH =,
            tstzrange(start_time, COALESCE(end_time, 'infinity'::timestamptz), '[)') WITH &&
        )
);
```

### Point-in-Time Lookup Query

Because the interval is **half-open `[start_time, end_time)`**, transferring at timestamp `T` closes ICU as `[t0, T)` and opens General as `[T, t1)` — zero gap and zero overlap even at the exact instant `T`:

```sql
SELECT w.name AS ward, r.room_number, r.room_type, b.bed_number,
       ba.start_time, ba.end_time
FROM bed_assignment ba
JOIN bed  b ON b.id = ba.bed_id
JOIN room r ON r.id = b.room_id
JOIN ward w ON w.id = r.ward_id
WHERE ba.admission_id = :admission_id
  AND tstzrange(ba.start_time, COALESCE(ba.end_time, 'infinity'::timestamptz), '[)')
      @> :query_time;
```
