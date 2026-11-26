package com.greencharge;

import java.time.Instant;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatIllegalArgumentException;

class ReservationPeriodTests {
    private final Instant now = Instant.parse("2026-11-26T10:00:00Z");

    @Test
    void calculatesEndFromStartAndWholeHours() {
        var start = now.plusSeconds(90);
        assertThat(ReservationPeriod.create(start, 6, now).end())
                .isEqualTo(start.plusSeconds(6 * 3600));
    }

    @Test
    void rejectsPastStartsAndUnsupportedDurations() {
        assertThatIllegalArgumentException().isThrownBy(() -> ReservationPeriod.create(now.minusSeconds(1), 1, now));
        assertThatIllegalArgumentException().isThrownBy(() -> ReservationPeriod.create(now, 0, now));
        assertThatIllegalArgumentException().isThrownBy(() -> ReservationPeriod.create(now, 7, now));
    }
}
