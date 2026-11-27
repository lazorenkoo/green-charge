package com.greencharge;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;

class ChargingWindow {
    static Optional<Result> find(List<GenerationClient.Slot> slots, int hours) {
        return ranked(slots, hours).stream().findFirst();
    }

    static List<Result> ranked(List<GenerationClient.Slot> slots, int hours) {
        if (hours < 1 || hours > 6) {
            throw new IllegalArgumentException("Charging duration must be 1 to 6 hours");
        }
        var sorted = slots.stream()
                .filter(slot -> slot.generationmix() != null && !slot.generationmix().isEmpty())
                .sorted(Comparator.comparing(slot -> slot.from().toInstant()))
                .toList();
        int length = hours * 2;
        var results = new ArrayList<Result>();
        for (int start = 0; start + length <= sorted.size(); start++) {
            var window = sorted.subList(start, start + length);
            Instant from = window.get(0).from().toInstant();
            Instant end = from;
            double total = 0;
            for (var slot : window) {
                if (!slot.from().toInstant().equals(end) || !slot.to().toInstant().equals(end.plusSeconds(1800))) {
                    break;
                }
                end = slot.to().toInstant();
                total += CleanEnergy.share(slot.generationmix());
            }
            if (end.equals(from.plusSeconds(hours * 3600L))) {
                results.add(new Result(from, end, total / length));
            }
        }
        results.sort(Comparator.comparingDouble(Result::cleanShare).reversed().thenComparing(Result::from));
        return results;
    }

    record Result(Instant from, Instant to, double cleanShare) {}
}
