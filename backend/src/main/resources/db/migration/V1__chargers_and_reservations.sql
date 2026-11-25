CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE chargers (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name text NOT NULL,
    location text NOT NULL
);

CREATE TABLE reservations (
    id uuid PRIMARY KEY,
    charger_id integer NOT NULL REFERENCES chargers (id),
    owner_id uuid NOT NULL,
    starts_at timestamptz NOT NULL,
    ends_at timestamptz NOT NULL,
    CONSTRAINT reservation_length CHECK (
        EXTRACT(EPOCH FROM (ends_at - starts_at)) IN (3600, 7200, 10800, 14400, 18000, 21600)
    ),
    CONSTRAINT charger_no_overlap EXCLUDE USING gist (
        charger_id WITH =,
        tstzrange(starts_at, ends_at, '[)') WITH &&
    )
);

CREATE INDEX reservations_owner_start ON reservations (owner_id, starts_at);
