package com.hospital.management.telemetry;

import com.hospital.management.dto.VitalsTelemetryPoint;

/**
 * Abstraction for streaming high-frequency clinical telemetry (e.g., ICU vitals)
 * to an external time-series database such as TDengine, alongside PostgreSQL.
 */
public interface VitalsTelemetryPublisher {
    void publish(VitalsTelemetryPoint point);
}
