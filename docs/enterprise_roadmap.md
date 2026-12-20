# SEBASETHU — Enterprise Hospital Architecture & Production Roadmap

> Audit of logical flaws fixed and big-hospital modules added / planned for international production deployment.

## 1. Fixed Today

| Area | Issue Found | Fix Applied |
|---|---|---|
| **Public Website** | Full of placeholder disclaimers (`"not connected yet"`), stuck skeleton loaders on Vercel, single playful font (`Nunito Sans`), no i18n or quick search. | Redesigned to international medical center standard (`Plus Jakarta Sans` + `Inter`), emergency & compliance utility bar, live search bar, Centers of Excellence, featured specialists with graceful fallback, preventive screening packages, patient stories, FAQ accordion, and structured footer. |
| **Internationalization (i18n)** | Hardcoded English-only copy; no locale formatting. | Added `LocaleContext` with **EN / ES / FR / HI** switcher and `Intl.NumberFormat` / `Intl.DateTimeFormat` helpers. |
| **API Resilience** | `axios` had no request timeout, causing indefinite loading states when backend is unreachable. | Added `timeout: 8000` in `frontend/src/api/axios.js`. |
| **Missing `NURSE` Role** | Backend supported `Role.NURSE`, `NursingRecord`, `NurseAssignment`, `PatientRequest` — frontend blocked `NURSE` logins and had no UI. | Added `NURSE` role to `AuthContext`, `routes.jsx`, `layout.jsx`, and built `/nurse` (**Nursing Station & Vitals**). |
| **Emergency Triage** | No ESI triage workflow or trauma bay dispatch UI. | Built `/emergency` (**Emergency & ESI Triage Queue**, Levels 1–5 with intake modal and status progression). |
| **Pharmacy & Inventory** | No medication stock, batch expiry, reorder alert, or dispensing UI. | Built `/pharmacy` (**Pharmacy & Medication Inventory**). |
| **Diagnostic Lab & Radiology** | `/labs` was a 3-item hardcoded stub inside `Operations.jsx`. | Built dedicated `/labs` (**Laboratory & Radiology Orders**, `STAT` / `URGENT` / `ROUTINE` workflow). |

---

## 2. Next-Stage Enterprise Backend Modules (For Large Multi-Hospital Deployments)

1. **Persist New Modules in PostgreSQL (Flyway V7+):**
   - `emergency_triage_case`, `pharmacy_inventory_item`, `pharmacy_dispense_log`, `lab_order`, `lab_result`.
2. **Blood Bank & Transfusion Management:**
   - Donor registry, blood-group inventory (`O-`, `A+`, etc.), cross-matching, expiry alerts, transfusion reaction logs.
3. **Operation Theatre (OT) & Surgery Scheduling:**
   - Theatre calendar, surgeon/anesthesiologist team assignment, pre-op checklist, post-op recovery tracking.
4. **Insurance, TPA & Revenue Cycle Management (RCM):**
   - Pre-authorization, ICD-10/CPT claim coding, partial payments, payer reconciliation, automated e-invoices.
5. **Interoperability & Compliance:**
   - **HL7 FHIR R4** APIs for external EHR/lab exchange and **DICOM/PACS** imaging viewer integration.
   - **HIPAA / GDPR / ISO 27001** readiness: field-level PHI encryption, immutable audit trail retention, consent management, MFA/SSO (OIDC).
6. **Multi-Campus / Multi-Tenant Architecture:**
   - Hospital branch/facility scoping across departments, inventory, beds, and staff schedules.
7. **Live Environment Wiring on Vercel:**
   - Set `VITE_API_BASE_URL` in Vercel project settings to the deployed HTTPS Spring Boot backend URL (never `localhost:8080`) and configure CORS allowed origins on Spring Boot.
