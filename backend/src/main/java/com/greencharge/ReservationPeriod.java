package com.greencharge;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

record ReservationPeriod(Instant start, Instant end) {
    static ReservationPeriod create(Instant start, int hours, Instant now) {
        if (start == null) {
            throw new IllegalArgumentException("Choose a start time");
        }
        if (start.isBefore(now)) {
            throw new IllegalArgumentException("Start time cannot be in the past");
        }
        if (hours < 1 || hours > 6) {
            throw new IllegalArgumentException("Choose 1 to 6 hours");
        }
        return new ReservationPeriod(start, start.plus(hours, ChronoUnit.HOURS));
    }
}
