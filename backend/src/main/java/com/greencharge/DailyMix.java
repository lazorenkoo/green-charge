package com.greencharge;

import java.time.LocalDate;
import java.util.Map;

record DailyMix(LocalDate date, Map<String, Double> shares, Double cleanShare,
                int availableSlots, int expectedSlots) {
}
