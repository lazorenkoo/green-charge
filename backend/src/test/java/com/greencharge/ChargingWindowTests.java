package com.greencharge;

import java.time.OffsetDateTime;
import java.util.List;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatIllegalArgumentException;

class ChargingWindowTests {
    private final OffsetDateTime beforeMidnight = OffsetDateTime.parse("2026-11-26T23:30Z");

    @Test
    void choosesEarlierWindowAcrossMidnightWhenScoresTie() {
        var result = ChargingWindow.find(List.of(slot(1), slot(2), slot(0)), 1).orElseThrow();
        assertThat(result.from()).isEqualTo(beforeMidnight.toInstant());
        assertThat(result.to()).isEqualTo(beforeMidnight.plusHours(1).toInstant());
        assertThat(result.cleanShare()).isEqualTo(75);
    }

    @Test
    void skipsGapsAndRejectsInvalidDurations() {
        assertThat(ChargingWindow.find(List.of(slot(0), slot(2)), 1)).isEmpty();
        assertThatIllegalArgumentException().isThrownBy(() -> ChargingWindow.find(List.of(), 7));
    }

    private GenerationClient.Slot slot(int halfHours) {
        var start = beforeMidnight.plusMinutes(30L * halfHours);
        return new GenerationClient.Slot(start, start.plusMinutes(30),
                List.of(new GenerationClient.FuelShare("wind", 75)));
    }
}
