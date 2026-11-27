package com.greencharge;

import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.ZoneId;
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

    ChargingWindowController(GenerationClient client) {
        this.client = client;
    }

    @GetMapping("/api/charging-window")
    ChargingWindow.Result get(@RequestParam int hours,
                              @RequestParam(required = false) OffsetDateTime finishBy) {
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
            var slots = forecastDays.map(EnergyDay::forDate)
                    .flatMap(day -> client.fetch(day.from(), day.to()).stream())
                    .filter(slot -> !slot.from().toInstant().isBefore(now))
                    .filter(slot -> deadline == null || !slot.to().toInstant().isAfter(deadline))
                    .toList();
            return ChargingWindow.find(slots, hours).orElseThrow(() ->
                    new ResponseStatusException(HttpStatus.NOT_FOUND, "No continuous window available"));
        } catch (RestClientException exception) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Energy data unavailable", exception);
        }
    }
}
