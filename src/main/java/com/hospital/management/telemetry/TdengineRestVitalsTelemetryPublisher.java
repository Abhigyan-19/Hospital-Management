package com.hospital.management.telemetry;

import com.hospital.management.config.TdengineProperties;
import com.hospital.management.dto.VitalsTelemetryPoint;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Base64;

/**
 * Publishes vitals telemetry points to TDengine via its standard REST SQL endpoint (/rest/sql).
 * Zero additional Maven dependencies required.
 */
@Component
@ConditionalOnProperty(name = "tdengine.enabled", havingValue = "true")
public class TdengineRestVitalsTelemetryPublisher implements VitalsTelemetryPublisher {

    private static final Logger log = LoggerFactory.getLogger(TdengineRestVitalsTelemetryPublisher.class);

    private final TdengineProperties properties;
    private final RestClient restClient;

    public TdengineRestVitalsTelemetryPublisher(TdengineProperties properties) {
        this.properties = properties;
        String rawCreds = properties.getUsername() + ":" + properties.getPassword();
        String basicAuth = "Basic " + Base64.getEncoder().encodeToString(rawCreds.getBytes(StandardCharsets.UTF_8));
        this.restClient = RestClient.builder()
                .baseUrl(properties.getUrl())
                .defaultHeader("Authorization", basicAuth)
                .build();
    }

    @Override
    public void publish(VitalsTelemetryPoint point) {
        String sql = buildInsertSql(point);
        try {
            restClient.post()
                    .uri("/rest/sql/{db}", properties.getDatabase())
                    .contentType(MediaType.TEXT_PLAIN)
                    .body(sql)
                    .retrieve()
                    .toBodilessEntity();
        } catch (Exception ex) {
            log.warn("Failed to publish vitals telemetry to TDengine for admission #{}: {}",
                    point.admissionId(), ex.getMessage());
        }
    }

    String buildInsertSql(VitalsTelemetryPoint p) {
        long tsMillis = (p.recordedAt() != null ? p.recordedAt() : Instant.now()).toEpochMilli();
        String subtable = "vitals_adm_" + p.admissionId() + "_bed_" + p.bedId();
        return String.format(
                "INSERT INTO %s USING icu_vitals TAGS (%d, %d, %d, %d, %d) VALUES (%d, %s, %s, %s, %s, %s)",
                subtable,
                safeLong(p.admissionId()),
                safeLong(p.patientId()),
                safeLong(p.bedId()),
                safeLong(p.roomId()),
                safeLong(p.wardId()),
                tsMillis,
                nullable(p.bpSystolic()),
                nullable(p.bpDiastolic()),
                nullable(p.heartRate()),
                nullable(p.spo2()),
                nullable(p.temperature())
        );
    }

    private long safeLong(Long value) {
        return value != null ? value : 0L;
    }

    private String nullable(Object value) {
        return value != null ? value.toString() : "NULL";
    }
}
