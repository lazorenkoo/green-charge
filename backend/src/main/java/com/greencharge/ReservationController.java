package com.greencharge;

import java.time.Instant;
import java.time.OffsetDateTime;
import java.sql.SQLException;
import java.util.List;
import java.util.UUID;
import org.springframework.context.annotation.Profile;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@Profile("postgres")
@RequestMapping("/api/reservations")
class ReservationController {
    private final ReservationRepository reservations;

    ReservationController(ReservationRepository reservations) {
        this.reservations = reservations;
    }

    @GetMapping
    List<ReservationRepository.Reservation> list(@RequestHeader("X-Booking-Token") UUID ownerToken) {
        return reservations.list(ownerToken);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void cancel(@PathVariable UUID id, @RequestHeader("X-Booking-Token") UUID ownerToken) {
        if (!reservations.cancel(ownerToken, id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Reservation not found");
        }
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    ReservationRepository.Reservation create(@RequestHeader("X-Booking-Token") UUID ownerToken,
                                             @RequestBody BookingRequest request) {
        try {
            var start = request.start() == null ? null : request.start().toInstant();
            var period = ReservationPeriod.create(start, request.hours(), Instant.now());
            return reservations.create(ownerToken, request.chargerId(), period);
        } catch (IllegalArgumentException exception) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, exception.getMessage());
        } catch (DataIntegrityViolationException exception) {
            if (exception.getMostSpecificCause() instanceof SQLException sql) {
                if ("23P01".equals(sql.getSQLState())) {
                    throw new ResponseStatusException(HttpStatus.CONFLICT, "Charger is already booked");
                }
                if ("23503".equals(sql.getSQLState())) {
                    throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Charger not found");
                }
            }
            throw exception;
        }
    }

    record BookingRequest(int chargerId, OffsetDateTime start, int hours) {}
}
