package com.hospital.management.telemetry;

import com.hospital.management.dto.VitalsTelemetryPoint;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

/**
 * Default no-op publisher used when {@code tdengine.enabled=false}.
 */
@Component
@ConditionalOnProperty(name = "tdengine.enabled", havingValue = "false", matchIfMissing = true)
public class NoOpVitalsTelemetryPublisher implements VitalsTelemetryPublisher {

    @Override
    public void publish(VitalsTelemetryPoint point) {
        // Intentionally empty when TDengine telemetry is disabled.
    }
}
