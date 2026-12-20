# TDengine Time-Series Telemetry Setup (Optional Polyglot Layer)

PostgreSQL (Neon) remains the **single source of truth** for `ADMISSION`, `ROOM`, `BED`, and `BED_ASSIGNMENT` (with `EXCLUDE USING gist` guaranteeing unique room occupancy at any instant).

TDengine sits **alongside** PostgreSQL solely for high-frequency append-only telemetry (ICU bedside monitors, SpO₂, ECG, heart rate, infusion pumps).

## 1. Run TDengine Locally (Docker)

```bash
docker run -d --name tdengine \
  -p 6030:6030 -p 6041:6041 \
  tdengine/tdengine:latest
```

## 2. Create Database & Super Table

```sql
CREATE DATABASE IF NOT EXISTS hospital_telemetry KEEP 365;
USE hospital_telemetry;

CREATE STABLE IF NOT EXISTS icu_vitals (
    ts            TIMESTAMP,
    bp_systolic   INT,
    bp_diastolic  INT,
    heart_rate    INT,
    spo2          INT,
    temperature   FLOAT
) TAGS (
    admission_id  BIGINT,
    patient_id    BIGINT,
    bed_id        BIGINT,
    room_id       BIGINT,
    ward_id       BIGINT
);
```

## 3. Enable in Spring Boot

Set environment variables (disabled by default via `TDENGINE_ENABLED=false`):

```properties
TDENGINE_ENABLED=true
TDENGINE_URL=http://localhost:6041
TDENGINE_DATABASE=hospital_telemetry
TDENGINE_USERNAME=root
TDENGINE_PASSWORD=taosdata
```

When enabled, `TdengineRestVitalsTelemetryPublisher` activates automatically and posts to `/rest/sql/{database}` with zero extra Maven dependencies.
