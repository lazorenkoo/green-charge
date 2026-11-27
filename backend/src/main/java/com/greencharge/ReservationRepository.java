package com.greencharge;

import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.UUID;
import org.springframework.context.annotation.Profile;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
@Profile("postgres")
class ReservationRepository {
    private final JdbcClient db;

    ReservationRepository(JdbcClient db) {
        this.db = db;
    }

    List<Reservation> list(UUID ownerId) {
        return db.sql("""
                SELECT id, charger_id, starts_at, ends_at FROM reservations
                WHERE owner_id = :ownerId ORDER BY starts_at, id
                """)
                .param("ownerId", ownerId).query(Reservation.class).list();
    }

    boolean cancel(UUID ownerId, UUID reservationId) {
        return db.sql("DELETE FROM reservations WHERE owner_id = :ownerId AND id = :id")
                .param("ownerId", ownerId)
                .param("id", reservationId)
                .update() == 1;
    }

    Reservation create(UUID ownerId, int chargerId, ReservationPeriod period) {
        var id = UUID.randomUUID();
        var startsAt = period.start().atOffset(ZoneOffset.UTC);
        var endsAt = period.end().atOffset(ZoneOffset.UTC);
        db.sql("""
                INSERT INTO reservations (id, charger_id, owner_id, starts_at, ends_at)
                VALUES (:id, :chargerId, :ownerId, :startsAt, :endsAt)
                """)
                .param("id", id)
                .param("chargerId", chargerId)
                .param("ownerId", ownerId)
                .param("startsAt", startsAt)
                .param("endsAt", endsAt)
                .update();
        return new Reservation(id, chargerId, startsAt, endsAt);
    }

    boolean chargerExists(int chargerId) {
        return db.sql("SELECT EXISTS (SELECT 1 FROM chargers WHERE id = :id)")
                .param("id", chargerId).query(Boolean.class).single();
    }

    List<BusyPeriod> busyPeriods(int chargerId, OffsetDateTime from, OffsetDateTime to) {
        return db.sql("""
                SELECT starts_at, ends_at FROM reservations
                WHERE charger_id = :chargerId
                  AND tstzrange(starts_at, ends_at, '[)') && tstzrange(:from, :to, '[)')
                ORDER BY starts_at
                """)
                .param("chargerId", chargerId)
                .param("from", from)
                .param("to", to)
                .query(BusyPeriod.class)
                .list();
    }

    record BusyPeriod(OffsetDateTime startsAt, OffsetDateTime endsAt) {}

    record Reservation(UUID id, int chargerId, OffsetDateTime startsAt, OffsetDateTime endsAt) {}
}
