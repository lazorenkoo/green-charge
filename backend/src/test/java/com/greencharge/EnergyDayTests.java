package com.greencharge;

import java.time.LocalDate;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import static org.assertj.core.api.Assertions.assertThat;

class EnergyDayTests {
    @ParameterizedTest
    @CsvSource({
        "2026-03-28, 48",
        "2026-03-29, 46",
        "2026-10-25, 50"
    })
    void countsHalfHoursInUkDay(String date, int expectedSlots) {
        assertThat(EnergyDay.forDate(LocalDate.parse(date)).expectedSlots()).isEqualTo(expectedSlots);
    }
}
