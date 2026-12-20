# SEBASETHU Hospital Management System — Conceptual ER Diagram (Presentation Edition)

> **Purpose:** Simplified, textbook-style **Conceptual ER Diagram** split into **6 focused presentation pages**.
> - **Primary Keys:** Written in **CAPITALS** (equivalent to underlined in Chen notation).
> - **Weak Entities:** Drawn with **double-bordered rectangles** `[[...]]` and labeled `(Weak)` with their **partial key** in **CAPITALS**.
> - **No SQL / Programming Details:** No data types (`BIGINT`, `VARCHAR`, etc.), no `NOT NULL` / `CHECK` / `DEFAULT` constraints.
> - **No Foreign Keys:** Relationships are represented by **diamonds** `{...}` and connecting lines with cardinalities (`1`, `N`, `M`). Foreign keys are derived only when converting this ER diagram into relational tables (see [er_diagram_production.md](./er_diagram_production.md) for the physical table schema).

---

## Notation Legend

```mermaid
flowchart LR
    S["STRONG_ENTITY\n(PRIMARY_KEY, attr1, attr2)"]
    W[["WEAK_ENTITY (Weak)\n(PARTIAL_KEY, attr1)"]]
    R{"RELATIONSHIP\n(rel_attr1, rel_attr2)"}

    S ---|"1"| R
    R ---|"N"| W
```

---

## Question 2: Weak-Entity Hierarchy Design

| Entity | Weak Under? | Recommendation | Why |
|---|---|---|---|
| **WARD** | `DEPARTMENT` | **Weak Entity under `DEPARTMENT`** (if ward names/numbers are only unique *within* a department) | If Cardiology and Neurology can each have a "Ward 1" or "ICU", `WARD` cannot stand alone without `DEPARTMENT`. *(Note: If ward names are globally unique across the entire hospital—e.g., "Cardiology Ward 1"—then `WARD` can instead be a **strong entity** with `WARD_NAME` as its PK.)* |
| **ROOM** | `WARD` | **Yes — Weak Entity under `WARD`** | Room numbers (e.g., `101`, `102`) are unique only within a ward. A room is identified by `(WARD, ROOM_NUMBER)`. |
| **BED** | `ROOM` | **Yes — Weak Entity under `ROOM`** | Bed numbers (e.g., `Bed 1`, `Bed 2`) in a shared room are unique only within that room. A bed is identified by `(ROOM, BED_NUMBER)`. |

Other weak entities in this model:
- `DOCTOR_SCHEDULE` (under `DOCTOR`) — partial key: `DAY_OF_WEEK`, `START_TIME`
- `DOCTOR_LEAVE` (under `DOCTOR`) — partial key: `LEAVE_DATE`, `START_TIME`
- `REFRESH_TOKEN` (under `USER_ACCOUNT`) — partial key: `TOKEN`
- `EMERGENCY_CONTACT` (under `PATIENT`) — partial key: `CONTACT_NAME`
- `PRESCRIPTION_MEDICINE` (under `PRESCRIPTION`) — partial key: `MEDICINE_NAME`
- `BILL_ITEM` (under `BILL`) — partial key: `ITEM_NUMBER`

---

## Page 1 — Organization & Facilities

**Focus:** Department, Ward, Room, Bed weak-entity hierarchy and staff belonging.

```mermaid
flowchart LR
    DEPT["DEPARTMENT\n(DEPARTMENT_ID, name, description)"]
    WARD[["WARD (Weak)\n(WARD_NAME, floor)"]]
    ROOM[["ROOM (Weak)\n(ROOM_NUMBER, room_type, capacity)"]]
    BED[["BED (Weak)\n(BED_NUMBER, status)"]]
    DOC["DOCTOR\n(DOCTOR_ID, name, specialization, experience, phone, active)"]
    NURSE["NURSE\n(NURSE_ID, employee_code, name, phone, active)"]

    C1{"CONTAINS\n(identifying)"}
    C2{"CONTAINS\n(identifying)"}
    C3{"CONTAINS\n(identifying)"}
    EMP{"EMPLOYS"}
    HEAD{"HEADS"}
    ASSG{"ASSIGNED_TO"}

    DEPT ---|"1"| C1 ---|"N"| WARD
    WARD ---|"1"| C2 ---|"N"| ROOM
    ROOM ---|"1"| C3 ---|"N"| BED

    DEPT ---|"1"| EMP ---|"N"| DOC
    DOC ---|"0..1"| HEAD ---|"0..1"| DEPT
    WARD ---|"0..1"| ASSG ---|"N"| NURSE
```

---

## Page 2 — People, User Accounts & Doctor Scheduling

**Focus:** Login accounts mapped to roles, emergency contacts, and doctor availability.

```mermaid
flowchart TB
    USER["USER_ACCOUNT\n(USER_ID, email, password_hash, full_name, role, active, approval_status, created_at)"]
    TOK[["REFRESH_TOKEN (Weak)\n(TOKEN, expiry_date)"]]

    DOC["DOCTOR\n(DOCTOR_ID, name, specialization, experience, phone, active)"]
    PAT["PATIENT\n(PATIENT_ID, name, date_of_birth, gender, phone, blood_group, allergies, created_at, deleted_at)"]
    NURSE["NURSE\n(NURSE_ID, employee_code, name, phone, active)"]

    EC[["EMERGENCY_CONTACT (Weak)\n(CONTACT_NAME, relationship, phone, alt_phone, is_primary)"]]
    SCHED[["DOCTOR_SCHEDULE (Weak)\n(DAY_OF_WEEK, START_TIME, end_time, slot_minutes)"]]
    LEAVE[["DOCTOR_LEAVE (Weak)\n(LEAVE_DATE, START_TIME, end_time, reason)"]]

    HT{"HOLDS\n(identifying)"}
    LD{"MAPS_TO"}
    LP{"MAPS_TO"}
    LN{"MAPS_TO"}
    HC{"LISTS\n(identifying)"}
    DS{"DEFINES\n(identifying)"}
    DL{"TAKES\n(identifying)"}

    USER ---|"1"| HT ---|"N"| TOK
    USER ---|"0..1"| LD ---|"0..1"| DOC
    USER ---|"0..1"| LP ---|"0..1"| PAT
    USER ---|"0..1"| LN ---|"0..1"| NURSE

    PAT ---|"1"| HC ---|"N"| EC
    DOC ---|"1"| DS ---|"N"| SCHED
    DOC ---|"1"| DL ---|"N"| LEAVE
```

> **Role Constraint:** A `USER_ACCOUNT` maps to **at most one** of `DOCTOR`, `PATIENT`, or `NURSE` (disjoint/exclusive mapping).

---

## Page 3 — Outpatient Clinical Workflow

**Focus:** Appointments, consultation records, and prescriptions.

```mermaid
flowchart LR
    PAT["PATIENT\n(PATIENT_ID, name, date_of_birth, gender, phone, blood_group, allergies)"]
    DOC["DOCTOR\n(DOCTOR_ID, name, specialization)"]
    APPT["APPOINTMENT\n(APPOINTMENT_ID, appointment_date, appointment_time, status, created_at)"]
    MR["MEDICAL_RECORD\n(RECORD_ID, symptoms, notes, created_at)"]
    RX["PRESCRIPTION\n(PRESCRIPTION_ID, notes, created_at)"]
    RXM[["PRESCRIPTION_MEDICINE (Weak)\n(MEDICINE_NAME, dosage, frequency, duration, patient_instructions)"]]

    PB{"BOOKS"}
    DA{"ATTENDS"}
    DOCU{"DOCUMENTS"}
    ISS{"ISSUES"}
    PH{"HAS"}
    DM{"AUTHORS"}
    PR{"RECEIVES"}
    DW{"WRITES"}
    CON{"CONTAINS\n(identifying)"}

    PAT ---|"1"| PB ---|"N"| APPT
    DOC ---|"1"| DA ---|"N"| APPT

    APPT ---|"0..1"| DOCU ---|"N"| MR
    APPT ---|"0..1"| ISS ---|"N"| RX

    PAT ---|"1"| PH ---|"N"| MR
    DOC ---|"1"| DM ---|"N"| MR

    PAT ---|"1"| PR ---|"N"| RX
    DOC ---|"1"| DW ---|"N"| RX

    RX ---|"1"| CON ---|"N"| RXM
```

---

## Page 4 — Inpatient Care, Room Transfers & Discharge

**Focus:** Patient admissions, time-ranged room/bed occupancy (handling transfers like ICU → General), diagnoses, and discharge.

```mermaid
flowchart LR
    PAT["PATIENT\n(PATIENT_ID, name, phone)"]
    DOC["DOCTOR\n(DOCTOR_ID, name, specialization)"]
    ADM["ADMISSION\n(ADMISSION_ID, admitted_at, discharged_at, status)"]
    BED[["BED (Weak)\n(BED_NUMBER, status)"]]
    DIAG["DIAGNOSIS\n(DIAGNOSIS_ID, icd_code, description, severity, diagnosed_at)"]
    DISC["DISCHARGE_TRANSFER\n(DISCHARGE_ID, outcome, destination_hospital, reason, decided_at, family_notified_at)"]
    EC[["EMERGENCY_CONTACT (Weak)\n(CONTACT_NAME, relationship, phone)"]]

    ADMIT{"ADMITTED_AS"}
    ADMBY{"ADMITS"}
    OCC{"OCCUPIES\n(START_TIME, end_time, transfer_reason, notes)"}
    ORD{"ORDERS_TRANSFER"}
    HDIAG{"RECORDS"}
    MDI{"MAKES"}
    CONC{"CONCLUDES_WITH"}
    AUTH{"AUTHORIZES"}
    NOTIF{"NOTIFIES"}

    PAT ---|"1"| ADMIT ---|"N"| ADM
    DOC ---|"1"| ADMBY ---|"N"| ADM

    ADM ---|"M"| OCC ---|"N"| BED
    DOC ---|"0..1"| ORD ---|"N"| OCC

    ADM ---|"0..1"| HDIAG ---|"N"| DIAG
    DOC ---|"1"| MDI ---|"N"| DIAG

    ADM ---|"1"| CONC ---|"0..1"| DISC
    DOC ---|"1"| AUTH ---|"N"| DISC
    EC ---|"0..1"| NOTIF ---|"N"| DISC
```

> **Note:** `OCCUPIES` is an `M:N` relationship with time attributes (`START_TIME`, `end_time`). A patient can transfer across multiple beds/rooms during one admission while occupying **only one unique bed at any point in time** (non-overlapping `[START_TIME, end_time)` intervals). `DIAGNOSIS` can also optionally link to `MEDICAL_RECORD` for outpatient visits.

---

## Page 5 — Nursing Care & Patient Requests

**Focus:** Nurse shift assignments, vitals recording, and inpatient alerts/requests.

```mermaid
flowchart LR
    ADM["ADMISSION\n(ADMISSION_ID, admitted_at, discharged_at, status)"]
    NURSE["NURSE\n(NURSE_ID, employee_code, name, phone)"]
    NREC["NURSING_RECORD\n(RECORD_ID, bp, temperature, pulse, spo2, notes, recorded_at)"]
    PREQ["PATIENT_REQUEST\n(REQUEST_ID, type, description, status, raised_at, resolved_at)"]

    SHIFT{"STAFFED_BY\n(SHIFT_DATE, SHIFT)"}
    LOG{"LOGS_VITALS"}
    REC{"RECORDS"}
    RAISE{"RAISES"}
    HANDLE{"HANDLES"}

    ADM ---|"M"| SHIFT ---|"N"| NURSE
    ADM ---|"1"| LOG ---|"N"| NREC
    NURSE ---|"1"| REC ---|"N"| NREC
    ADM ---|"1"| RAISE ---|"N"| PREQ
    NURSE ---|"0..1"| HANDLE ---|"N"| PREQ
```

> **Note:** `STAFFED_BY` is an `M:N` relationship with attributes (`SHIFT_DATE`, `SHIFT`), replacing the junction table in the conceptual view.

---

## Page 6 — Billing, Notifications, Audit & Visit Archive

**Focus:** Financial invoicing, SMS notifications, system audit logs, and immutable visit archive.

```mermaid
flowchart LR
    PAT["PATIENT\n(PATIENT_ID, name, phone)"]
    APPT["APPOINTMENT\n(APPOINTMENT_ID, appointment_date, appointment_time, status)"]
    ADM["ADMISSION\n(ADMISSION_ID, admitted_at, discharged_at, status)"]
    BILL["BILL\n(BILL_ID, invoice_number, subtotal, tax_rate, tax_amount, amount, description, status, payment_method, paid_at, created_at)"]
    BITEM[["BILL_ITEM (Weak)\n(ITEM_NUMBER, description, quantity, unit_price, total_price)"]]

    SMS["SMS_NOTIFICATION\n(NOTIFICATION_ID, sender_phone, recipient_phone, recipient_name, type, message, status, sent_at)"]
    USER["USER_ACCOUNT\n(USER_ID, email, full_name, role)"]
    AUD["AUDIT_LOG\n(LOG_ID, actor_name, role, action, entity, summary, ip_address, timestamp)"]

    ARCH["PATIENT_VISIT_HISTORY\n(HISTORY_ID, patient_name, patient_phone, doctor_name, doctor_specialization, visit_date, visit_time, diagnosis, symptoms, treatment_notes, prescriptions_summary, vitals, completed_at)"]

    PB{"BILLED"}
    AB{"GENERATES"}
    ADB{"GENERATES"}
    IT{"ITEMIZES\n(identifying)"}
    RS{"RECEIVES"}
    PA{"PERFORMS"}

    PAT ---|"1"| PB ---|"N"| BILL
    APPT ---|"0..1"| AB ---|"N"| BILL
    ADM ---|"0..1"| ADB ---|"N"| BILL
    BILL ---|"1"| IT ---|"N"| BITEM

    PAT ---|"1"| RS ---|"N"| SMS
    USER ---|"0..1"| PA ---|"N"| AUD
```

> **Archive Note:** `PATIENT_VISIT_HISTORY` is intentionally a standalone immutable snapshot entity (no live relationships), preserving historical visit details even if source records change.
