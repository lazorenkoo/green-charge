package com.greencharge;

import java.time.Instant;
import java.time.LocalDate;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;

class MixSummary {
    static DailyMix from(LocalDate date, List<GenerationClient.Slot> slots, int expected) {
        var seen = new HashSet<Instant>();
        var shares = new LinkedHashMap<String, Double>();
        for (var slot : slots) {
            if (slot.generationmix() == null || slot.generationmix().isEmpty()
                    || !seen.add(slot.from().toInstant())) {
                continue;
            }
            for (var fuel : slot.generationmix()) {
                shares.merge(fuel.fuel(), fuel.perc(), Double::sum);
            }
        }
        shares.replaceAll((fuel, total) -> total / seen.size());
        double clean = shares.entrySet().stream()
                .filter(entry -> CleanEnergy.includes(entry.getKey()))
                .mapToDouble(java.util.Map.Entry::getValue).sum();
        return new DailyMix(date, shares, seen.isEmpty() ? null : clean, seen.size(), expected);
    }
}
