package com.greencharge;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

@RestController
class EnergyMixController {
    private final DailyMixService mix;

    EnergyMixController(DailyMixService mix) {
        this.mix = mix;
    }

    @GetMapping("/api/energy-mix")
    List<DailyMix> get() {
        var today = LocalDate.now(ZoneId.of("Europe/London"));
        try {
            return List.of(mix.get(today), mix.get(today.plusDays(1)), mix.get(today.plusDays(2)));
        } catch (RestClientException exception) {
            org.slf4j.LoggerFactory.getLogger(EnergyMixController.class).warn("Energy data unavailable", exception);
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Energy data unavailable", exception);
        }
    }
}
