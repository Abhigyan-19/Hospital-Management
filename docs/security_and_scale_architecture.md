# SEBASETHU — Security, Database V7 & Million-Concurrency Architecture

> Honest engineering note: no software system can guarantee 100% immunity from attacks. Below is the layered **defense-in-depth security model**, the exact **Flyway V7 database additions**, and the **cloud architecture required to handle millions of concurrent patients**.

---

## 1. Security Hardening Implemented Today

- **Edge HTTP Security Headers (`frontend/vercel.json`):**
  - `Strict-Transport-Security` (HSTS preload, 2 years)
  - `Content-Security-Policy` (restricts scripts, framing, `object-src 'none'`, upgrades insecure requests)
  - `X-Frame-Options: DENY` (anti-clickjacking)
  - `X-Content-Type-Options: nosniff` (MIME-sniff protection)
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Cross-Origin-Opener-Policy: same-origin`
  - `Permissions-Policy` (locks down geolocation/payment; scopes camera/mic to `self` for telemedicine)
- **SPA Deep-Link Safety:** Rewrites all frontend routes to `/index.html` so refreshing `/ai-assistant`, `/blood-bank`, or `/icu-telemetry` works seamlessly without 404s.
- **Application Security Already Present:**
  - Stateless JWT access tokens + rotating refresh tokens
  - Strict role-based access control (`ADMIN`, `DOCTOR`, `NURSE`, `RECEPTIONIST`, `PATIENT`)
  - 30-minute inactivity auto-logout with 5-minute warning
  - Audit logging (`AUDIT_LOG`) and `ON DELETE RESTRICT` + soft deletes on clinical/financial records

---

## 2. Database Changes Needed (`Flyway V7__enterprise_modules.sql`)

To persist every new frontend module in PostgreSQL (alongside existing `V1`–`V6`):

| Table | Purpose | Key Constraints |
|---|---|---|
| `emergency_triage_case` | ESI Level 1–5 emergency queue & bay assignment | `CHECK (esi_level BETWEEN 1 AND 5)`, FK → `patient`, `doctor` |
| `pharmacy_inventory_item` & `pharmacy_dispense_log` | Batch stock, expiry, reorder alerts, dispense audit | `CHECK (stock_qty >= 0)`, FK → `prescription` |
| `lab_order` & `lab_result` | Pathology, biochemistry, radiology (`STAT`/`URGENT`/`ROUTINE`) | FK → `patient`, `doctor`, `admission` |
| `blood_bank_unit` & `blood_donor` | 8 blood groups, cross-match status, expiry | `CHECK (blood_group IN (...))` |
| `ot_surgery_schedule` | Operating theatre slots & surgical status flow | `EXCLUDE USING gist` on `(theatre_id, scheduled_range)` |
| `insurance_claim` | Pre-auth, ICD-10 coding, billed vs approved totals | `CHECK (approved_amount <= billed_amount)` |
| `ambulance_unit` & `ambulance_dispatch` | Fleet status, crew, pickup & ETA tracking | FK → `emergency_triage_case` |
| `medical_equipment` | IoMT asset calibration, utilization, maintenance logs | `UNIQUE (serial_number)` |
| `ai_cds_audit_log` | NEWS2 scores, drug-interaction alerts, SOAP drafts | Immutable append-only audit log |
| `fhir_exchange_log` | HL7 FHIR R4 inbound/outbound message tracking | Encrypted payload storage |

**Time-Series Store (TDengine):** Keep `icu_vitals` super table strictly for high-frequency streaming telemetry (heart rate, SpO₂, BP, temp) partitioned by `admission_id`, `patient_id`, `bed_id`, `room_id`, `ward_id`.

---

## 3. Scaling to Millions of Concurrent Patients

1. **Global Edge & WAF:** Put Cloudflare / AWS CloudFront + WAF (DDoS protection, bot mitigation, TLS 1.3) in front of both frontend and API gateways.
2. **Stateless Horizontal Compute:** Deploy Spring Boot microservices on Kubernetes (EKS/GKE) with Horizontal Pod Autoscaling (HPA) behind a Layer-7 Load Balancer.
3. **Database Scaling:**
   - Connection pooling via **PgBouncer**
   - PostgreSQL primary + multi-region **read replicas**
   - Table partitioning by `date` / `campus_id` on high-growth tables (`appointments`, `audit_log`, `nursing_record`)
   - **Redis Cluster** for hot reads (department directory, doctor availability, rate limiting, token revocation)
4. **Async Event Pipeline:** Offload SMS alerts, lab notifications, FHIR sync, and audit ingestion to **Apache Kafka** / SQS so patient requests return in milliseconds.
5. **Zero-Trust Compliance & Encryption at Rest:**
   - KMS-managed **AES-256** encryption for PostgreSQL, backups, and PHI columns
   - **mTLS** between internal services
   - **OIDC/SSO + MFA (FIDO2/Passkeys)** for staff accounts
   - Regular penetration testing, OWASP ZAP scans, and dependency CVE scanning in CI/CD
