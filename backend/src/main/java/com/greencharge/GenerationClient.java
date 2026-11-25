package com.greencharge;

import java.time.Duration;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.List;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
class GenerationClient {
    private static final DateTimeFormatter TIME_FORMAT = DateTimeFormatter
            .ofPattern("uuuu-MM-dd'T'HH:mm'Z'")
            .withZone(ZoneOffset.UTC);

    private final RestClient client;

    GenerationClient() {
        var httpClient = java.net.http.HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(5))
                .build();
        var factory = new JdkClientHttpRequestFactory(httpClient);
        factory.setReadTimeout(Duration.ofSeconds(8));
        client = RestClient.builder().baseUrl("https://api.carbonintensity.org.uk")
                .requestFactory(factory)
                .build();
    }

    List<Slot> fetch(Instant from, Instant to) {
        var response = client.get()
                .uri("/generation/{from}/{to}", TIME_FORMAT.format(from), TIME_FORMAT.format(to))
                .retrieve()
                .body(GenerationResponse.class);
        if (response == null || response.data() == null) {
            return List.of();
        }
        return response.data().stream()
                .filter(slot -> !slot.from().toInstant().isBefore(from) && !slot.to().toInstant().isAfter(to))
                .filter(slot -> Duration.between(slot.from(), slot.to()).equals(Duration.ofMinutes(30)))
                .toList();
    }

    record GenerationResponse(List<Slot> data) {}
    record Slot(OffsetDateTime from, OffsetDateTime to, List<FuelShare> generationmix) {}
    record FuelShare(String fuel, double perc) {}
}
