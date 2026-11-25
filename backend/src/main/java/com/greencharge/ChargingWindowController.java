package com.greencharge;

import java.time.LocalDate;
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
    ChargingWindow.Result get(@RequestParam int hours) {
        if (hours < 1 || hours > 6) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choose 1 to 6 hours");
        }
        var tomorrow = LocalDate.now(ZoneId.of("Europe/London")).plusDays(1);
        try {
            var slots = Stream.of(tomorrow, tomorrow.plusDays(1)).map(EnergyDay::forDate)
                    .flatMap(day -> client.fetch(day.from(), day.to()).stream()).toList();
            return ChargingWindow.find(slots, hours).orElseThrow(() ->
                    new ResponseStatusException(HttpStatus.NOT_FOUND, "No continuous window available"));
        } catch (RestClientException exception) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Energy data unavailable", exception);
        }
    }
}
