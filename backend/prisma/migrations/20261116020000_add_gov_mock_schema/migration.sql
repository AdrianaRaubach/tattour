CREATE SCHEMA IF NOT EXISTS gov_mock;

CREATE TABLE gov_mock.citizen (
    cpf        CHAR(11)    PRIMARY KEY,
    full_name  TEXT        NOT NULL,
    birth_date DATE        NOT NULL,
    situation  TEXT        NOT NULL DEFAULT 'REGULAR' CHECK (situation IN ('REGULAR', 'PENDENTE', 'SUSPENSA', 'CANCELADA', 'NULA')),
    face_photo BYTEA       NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
