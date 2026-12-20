package com.hospital.management.controller;

import com.hospital.management.security.CustomUserDetails;
import com.hospital.management.service.AuditLogService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.atomic.AtomicLong;

@RestController
@RequestMapping("/urgent-help")
public class UrgentHelpController {

    private static final AtomicLong ID_SEQ = new AtomicLong(1);
    private final Map<Long, List<Map<String, Object>>> requestsByUser = new ConcurrentHashMap<>();
    private final AuditLogService auditLogService;

    public UrgentHelpController(AuditLogService auditLogService) {
        this.auditLogService = auditLogService;
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('PATIENT', 'ADMIN', 'DOCTOR', 'NURSE', 'RECEPTIONIST')")
    public ResponseEntity<Map<String, Object>> submitUrgentHelp(
            @RequestBody Map<String, Object> body,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        Long userId = userDetails != null ? userDetails.getUser().getId() : 0L;
        String reason = String.valueOf(body.getOrDefault("reason", "Urgent medical help")).trim();
        String details = String.valueOf(body.getOrDefault("details", "")).trim();
        Object latitude = body.get("latitude");
        Object longitude = body.get("longitude");

        long id = ID_SEQ.getAndIncrement();
        String now = Instant.now().toString();

        Map<String, Object> entry = new LinkedHashMap<>();
        entry.put("id", id);
        entry.put("reason", reason.isEmpty() ? "Urgent medical help" : reason);
        entry.put("details", details);
        if (latitude != null) entry.put("latitude", latitude);
        if (longitude != null) entry.put("longitude", longitude);
        entry.put("status", "RECEIVED");
        entry.put("acknowledgement", "Alert logged for hospital emergency desk (+91 78901 00849).");
        entry.put("createdAt", now);

        requestsByUser.computeIfAbsent(userId, k -> new CopyOnWriteArrayList<>()).add(0, entry);

        String summary = "Urgent alert: " + entry.get("reason")
                + (latitude != null && longitude != null ? " [GPS " + latitude + ", " + longitude + "]" : "");
        auditLogService.recordLog(userDetails, "URGENT_HELP", "PATIENT_ALERT", String.valueOf(id), summary);

        return ResponseEntity.status(HttpStatus.CREATED).body(entry);
    }

    @GetMapping("/me")
    @PreAuthorize("hasAnyRole('PATIENT', 'ADMIN', 'DOCTOR', 'NURSE', 'RECEPTIONIST')")
    public List<Map<String, Object>> getMyUrgentHelp(@AuthenticationPrincipal CustomUserDetails userDetails) {
        if (userDetails == null) {
            return List.of();
        }
        Long userId = userDetails.getUser().getId();
        return requestsByUser.getOrDefault(userId, List.of());
    }
}
