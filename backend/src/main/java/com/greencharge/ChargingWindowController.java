package com.greencharge;

import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Stream;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

@RestController
class ChargingWindowController {
    private final GenerationClient client;

    private final Optional<ReservationRepository> reservations;

    ChargingWindowController(GenerationClient client, Optional<ReservationRepository> reservations) {
        this.client = client;
        this.reservations = reservations;
    }

    @GetMapping("/api/charging-window")
    ChargingWindow.Result get(@RequestParam int hours,
                              @RequestParam(required = false) OffsetDateTime finishBy) {
        return ChargingWindow.find(loadSlots(hours, finishBy), hours).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "No continuous window available"));
    }

    @GetMapping("/api/charging-windows")
    List<ChargingWindow.Result> options(@RequestParam int hours,
                                        @RequestParam(required = false) OffsetDateTime finishBy,
                                        @RequestParam(required = false) Integer chargerId) {
        var ranked = ChargingWindow.ranked(loadSlots(hours, finishBy), hours);
        if (chargerId != null) ranked = availableWindows(ranked, chargerId);
        var results = new ArrayList<ChargingWindow.Result>();
        for (var candidate : ranked) {
            if (results.stream().noneMatch(window -> candidate.from().isBefore(window.to())
                    && window.from().isBefore(candidate.to()))) {
                results.add(candidate);
                if (results.size() == 3) return results;
            }
        }
        for (var candidate : ranked) {
            if (!results.contains(candidate)) results.add(candidate);
            if (results.size() == 3) break;
        }
        return results;
    }

    private List<ChargingWindow.Result> availableWindows(List<ChargingWindow.Result> ranked, int chargerId) {
        var repository = reservations.orElseThrow(() ->
                new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Charger availability unavailable"));
        if (!repository.chargerExists(chargerId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Charger not found");
        }
        if (ranked.isEmpty()) return ranked;
        var from = ranked.stream().map(ChargingWindow.Result::from).min(Instant::compareTo).orElseThrow();
        var to = ranked.stream().map(ChargingWindow.Result::to).max(Instant::compareTo).orElseThrow();
        var busy = repository.busyPeriods(chargerId, from.atOffset(ZoneOffset.UTC), to.atOffset(ZoneOffset.UTC));
        return ranked.stream().filter(window -> busy.stream().noneMatch(period ->
                window.from().isBefore(period.endsAt().toInstant())
                        && period.startsAt().toInstant().isBefore(window.to()))).toList();
    }

    private List<GenerationClient.Slot> loadSlots(int hours, OffsetDateTime finishBy) {
        if (hours < 1 || hours > 6) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choose 1 to 6 hours");
        }
        var now = Instant.now();
        var deadline = finishBy == null ? null : finishBy.toInstant();
        if (deadline != null && !deadline.isAfter(now)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choose a future deadline");
        }

        var today = now.atZone(ZoneId.of("Europe/London")).toLocalDate();
        var tomorrow = today.plusDays(1);
        var forecastDays = deadline == null ? Stream.of(tomorrow, tomorrow.plusDays(1))
                : Stream.of(today, tomorrow, tomorrow.plusDays(1));
        try {
            return forecastDays.map(EnergyDay::forDate)
                    .flatMap(day -> client.fetch(day.from(), day.to()).stream())
                    .filter(slot -> !slot.from().toInstant().isBefore(now))
                    .filter(slot -> deadline == null || !slot.to().toInstant().isAfter(deadline))
                    .toList();

        } catch (RestClientException exception) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Energy data unavailable", exception);
        }
    }
}
