package com.greencharge;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;

record EnergyDay(Instant from, Instant to) {
    private static final ZoneId UK = ZoneId.of("Europe/London");

    static EnergyDay forDate(LocalDate date) {
        return new EnergyDay(date.atStartOfDay(UK).toInstant(),
                date.plusDays(1).atStartOfDay(UK).toInstant());
    }

    int expectedSlots() {
        return (int) (Duration.between(from, to).toMinutes() / 30);
    }
}
