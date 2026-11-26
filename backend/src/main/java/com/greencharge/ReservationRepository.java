package com.greencharge;

import java.time.OffsetDateTime;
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

    record Reservation(UUID id, int chargerId, OffsetDateTime startsAt, OffsetDateTime endsAt) {}
}
