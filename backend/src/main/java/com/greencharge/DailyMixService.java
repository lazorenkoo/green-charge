package com.greencharge;

import java.time.LocalDate;
import org.springframework.stereotype.Service;

@Service
class DailyMixService {
    private final GenerationClient client;

    DailyMixService(GenerationClient client) {
        this.client = client;
    }

    DailyMix get(LocalDate date) {
        var day = EnergyDay.forDate(date);
        return MixSummary.from(date, client.fetch(day.from(), day.to()), day.expectedSlots());
    }
}
