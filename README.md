# Green Charge

[Live application](https://frontend-production-875e36af.up.railway.app)

## Local setup

Use Docker Compose and a reachable PostgreSQL database. The database user needs permission to create the `btree_gist` extension.

Create a root `.env` with your database settings:

```dotenv
DB_URL=jdbc:postgresql://HOST:5432/greencharge
DB_USER=your_user
DB_PASSWORD=your_password
```

Run `docker compose up --build` and open [localhost:8080](http://localhost:8080). Flyway creates the schema and seeds three chargers.

## Design decisions

- React/TypeScript and Spring Boot are separate apps in one repository. Nginx routes `/api` to the backend so the browser uses one origin.
- The planner requires consecutive half-hour forecast slots to avoid recommending a window with missing data. The UI marks incomplete daily forecasts.
- PostgreSQL rejects overlapping bookings for the same charger, including simultaneous requests. The UI uses UK time because the chargers are in the UK.

## Tests

- **Backend:** Run `./mvnw verify` in `backend` with Java 17 (`mvnw.cmd verify` on Windows). Tests cover gaps and midnight in charging windows, UK clock changes, and booking validation because errors here can produce invalid times.
- **Frontend:** Run `npm ci` and `npm test` in `frontend` with Node.js 24. Tests cover UK time conversion, calendar grouping and exports to catch mismatches between displayed and exported times.

## Extras

- **Charging planner:** Set a finish-by deadline and compare up to three charging windows. Select a charger to exclude booked times, then use a suggested window to prefill the booking form.
- **Clean energy chart:** Compare the clean energy share across the three forecast days at a glance.
- **Interface:** Responsive layout, English and Polish, and light and dark themes.
- **Export:** Download bookings as an iCalendar file (`.ics`) or CSV.
