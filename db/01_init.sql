CREATE TYPE event_status        AS ENUM ('DRAFT', 'PUBLISHED', 'CANCELLED', 'COMPLETED', 'REMOVED');
CREATE TYPE registration_status AS ENUM ('REGISTERED', 'CANCELLED');
CREATE TYPE attendance_status   AS ENUM ('PENDING', 'PRESENT', 'ABSENT');

CREATE TABLE roles (
    id   integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name varchar(30)
);

CREATE TABLE categories (
    id   integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name varchar(50)
);

CREATE TABLE cities (
    id   integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name varchar(100) UNIQUE
);

CREATE TABLE users (
    id            integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    full_name     varchar(100),
    email         varchar(255),
    password_hash varchar(255),
    phone         varchar(20),
    city          varchar(100),
    role_id       integer,
    created_at    timestamp DEFAULT now()
);

CREATE TABLE organizations (
    id            integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name          varchar(150),
    description   text,
    contact_email varchar(255),
    city          varchar(100),
    owner_id      integer,
    created_at    timestamp DEFAULT now()
);

CREATE TABLE events (
    id              integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    organization_id integer,
    created_by      integer,
    category_id     integer,
    title           varchar(150),
    description     text,
    city            varchar(100),
    address         varchar(255),
    start_at        timestamp,
    end_at          timestamp,
    capacity        integer,
    status          event_status DEFAULT 'DRAFT',
    created_at      timestamp DEFAULT now(),
    updated_at      timestamp
);

CREATE TABLE registrations (
    id            integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id       integer,
    event_id      integer,
    status        registration_status DEFAULT 'REGISTERED',
    attendance    attendance_status   DEFAULT 'PENDING',
    registered_at timestamp DEFAULT now(),
    cancelled_at  timestamp
);

CREATE TABLE feedback (
    id              integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    registration_id integer,
    rating          integer,
    comment         text,
    created_at      timestamp DEFAULT now()
);