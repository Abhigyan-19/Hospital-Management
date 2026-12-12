package com.hospital.management.config;

import com.hospital.management.entity.ShiftType;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;

@Component
public class ShiftConfigProperties {

    public static final LocalTime MORNING_START = LocalTime.of(6, 0);
    public static final LocalTime EVENING_START = LocalTime.of(14, 0);
    public static final LocalTime NIGHT_START = LocalTime.of(22, 0);

    @Value("${hospital.timezone:Asia/Kolkata}")
    private String timezone;

    public ZoneId getZoneId() {
        return ZoneId.of(timezone);
    }

    public ZonedDateTime nowZoned() {
        return ZonedDateTime.now(getZoneId());
    }

    public record ShiftSlot(LocalDate shiftDate, ShiftType shift) {
    }

    /**
     * Resolves the active shift and its logical shift date for a given date-time.
     * MORNING: [06:00, 14:00), EVENING: [14:00, 22:00), NIGHT: [22:00, 06:00).
     * For the overnight NIGHT shift between 00:00 and 05:59, the shiftDate is the previous calendar day.
     */
    public ShiftSlot resolveShiftSlot(LocalDate date, LocalTime time) {
        if (!time.isBefore(MORNING_START) && time.isBefore(EVENING_START)) {
            return new ShiftSlot(date, ShiftType.MORNING);
        }
        if (!time.isBefore(EVENING_START) && time.isBefore(NIGHT_START)) {
            return new ShiftSlot(date, ShiftType.EVENING);
        }
        if (!time.isBefore(NIGHT_START)) {
            return new ShiftSlot(date, ShiftType.NIGHT);
        }
        return new ShiftSlot(date.minusDays(1), ShiftType.NIGHT);
    }

    public ShiftSlot currentShiftSlot() {
        ZonedDateTime now = nowZoned();
        return resolveShiftSlot(now.toLocalDate(), now.toLocalTime());
    }
}
