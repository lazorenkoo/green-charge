package com.greencharge;

import java.util.List;
import org.springframework.context.annotation.Profile;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@Profile("postgres")
class ChargerController {
    private final JdbcClient db;

    ChargerController(JdbcClient db) {
        this.db = db;
    }

    @GetMapping("/api/chargers")
    List<Charger> list() {
        return db.sql("SELECT id, name, location FROM chargers ORDER BY id")
                .query(Charger.class)
                .list();
    }

    record Charger(int id, String name, String location) {}
}
