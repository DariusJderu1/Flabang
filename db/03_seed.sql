
--parola123

INSERT INTO roles (name) VALUES
    ('ADMIN'),       -- id 1
    ('ORGANIZER'),   -- id 2
    ('VOLUNTEER');   -- id 3

INSERT INTO categories (name) VALUES
    ('Mediu'),        -- id 1
    ('Educatie'),     -- id 2
    ('Social'),       -- id 3
    ('Sanatate'),     -- id 4
    ('Animale');      -- id 5

-- Numele trebuie sa fie identice cu cele din users/events/organizations,
-- altfel filtrul dupa oras nu gaseste nimic.
INSERT INTO cities (name) VALUES
    ('Bucuresti'),
    ('Cluj'),
    ('Iasi'),
    ('Timisoara');

INSERT INTO users (full_name, email, password_hash, phone, city, role_id) VALUES
    ('Admin Flabang',  'admin@flabang.ro',  'pbkdf2_sha256$600000$bf09a77097e5fd8f98e879af8ee8b1b6$8ee9fd70eaf0358b3ab2144af712b107ffc93bbbb0ea4068385f95a7ae48cfe6', NULL,         'Iasi',      1), -- id 1
    ('Ana Popescu',    'ana@flabang.ro',    'pbkdf2_sha256$600000$bf09a77097e5fd8f98e879af8ee8b1b6$8ee9fd70eaf0358b3ab2144af712b107ffc93bbbb0ea4068385f95a7ae48cfe6', '0740111222', 'Iasi',      2), -- id 2
    ('Mihai Ionescu',  'mihai@flabang.ro',  'pbkdf2_sha256$600000$bf09a77097e5fd8f98e879af8ee8b1b6$8ee9fd70eaf0358b3ab2144af712b107ffc93bbbb0ea4068385f95a7ae48cfe6', '0740333444', 'Cluj',      2), -- id 3
    ('Ioana Georgescu','ioana@flabang.ro',  'pbkdf2_sha256$600000$bf09a77097e5fd8f98e879af8ee8b1b6$8ee9fd70eaf0358b3ab2144af712b107ffc93bbbb0ea4068385f95a7ae48cfe6', '0740555666', 'Iasi',      3), -- id 4
    ('Andrei Stan',    'andrei@flabang.ro', 'pbkdf2_sha256$600000$bf09a77097e5fd8f98e879af8ee8b1b6$8ee9fd70eaf0358b3ab2144af712b107ffc93bbbb0ea4068385f95a7ae48cfe6', NULL,         'Bucuresti', 3); -- id 5

INSERT INTO organizations (name, description, contact_email, city, owner_id) VALUES
    ('Asociatia Verde Iasi', 'Actiuni de ecologizare si plantari in zona Iasi.', 'contact@verdeiasi.ro', 'Iasi',      2), -- id 1
    ('Educatie pentru Toti', 'Meditatii gratuite si ateliere pentru copii.',     'hello@edutoti.ro',     'Cluj',      3), -- id 2
    ('Lapuse Fericite',      'Adapost si adoptii pentru animale.',              'info@lapuse.ro',       'Bucuresti', 2); -- id 3

INSERT INTO events (organization_id, created_by, category_id, title, description, city, address, start_at, end_at, capacity, status) VALUES
    (1, 2, 1, 'Plantare de copaci in Ciric',
        'Plantam 200 de puieti in parcul Ciric. Manusile si uneltele sunt asigurate.',
        'Iasi', 'Parcul Ciric, intrarea principala', '2026-12-05 09:00', '2026-12-05 14:00', 30, 'PUBLISHED'),               -- id 1
    (1, 2, 1, 'Curatenie pe malul Bahluiului',
        'Strangem deseurile de pe malul raului, pe trei zile.',
        'Iasi', 'Podul de la Tesatura', '2026-12-10 10:00', '2026-12-12 16:00', 20, 'PUBLISHED'),                          -- id 2
    (2, 3, 2, 'Meditatii de matematica pentru clasa a VIII-a',
        'Pregatire pentru Evaluarea Nationala, in fiecare zi a saptamanii.',
        'Cluj', 'Biblioteca Judeteana, sala 2', '2026-12-07 16:00', '2026-12-18 18:00', 10, 'PUBLISHED'),                 -- id 3
    (2, 3, 3, 'Impachetare cadouri de Craciun',
        'Pregatim pachete pentru copiii din centrele de plasament.',
        'Cluj', 'Str. Memorandumului 12', '2026-12-20 10:00', '2026-12-20 17:00', 2, 'PUBLISHED'),                        -- id 4
    (3, 2, 5, 'Plimbarea cainilor de la adapost',
        'Scoatem cainii la plimbare si ajutam la curatenie.',
        'Bucuresti', 'Adapostul Lapuse Fericite, Sector 6', '2026-12-13 09:00', '2026-12-13 13:00', 15, 'PUBLISHED'),     -- id 5
    (1, 2, 4, 'Campanie de donare de sange',
        'Mergem impreuna la centrul de transfuzii.',
        'Iasi', 'Centrul de Transfuzii Iasi', '2027-01-15 08:00', '2027-01-15 12:00', 25, 'PUBLISHED'),                   -- id 6
    (2, 3, 2, 'Atelier de robotica (in pregatire)',
        'Inca nu e publicat, nu trebuie sa apara in lista.',
        'Cluj', 'Str. Observatorului 34', '2027-01-20 10:00', '2027-01-20 14:00', 12, 'DRAFT'),                          -- id 7
    (1, 2, 1, 'Ecologizare Copou (incheiata)',
        'Activitate trecuta, apare doar la "my registrations".',
        'Iasi', 'Parcul Copou', '2026-11-15 10:00', '2026-11-15 13:00', 40, 'COMPLETED');                                -- id 8

INSERT INTO registrations (user_id, event_id, status, attendance, registered_at, cancelled_at) VALUES
    (4, 1, 'REGISTERED', 'PENDING', '2026-11-20 12:00', NULL),
    (4, 2, 'REGISTERED', 'PENDING', '2026-11-21 18:30', NULL),
    (4, 6, 'CANCELLED',  'PENDING', '2026-11-22 09:15', '2026-11-25 10:00'),
    (4, 8, 'REGISTERED', 'PRESENT', '2026-11-01 08:00', NULL),
    (5, 5, 'REGISTERED', 'PENDING', '2026-11-23 20:00', NULL),
    (5, 4, 'REGISTERED', 'PENDING', '2026-11-24 11:00', NULL),
    (4, 4, 'REGISTERED', 'PENDING', '2026-11-24 11:05', NULL);

INSERT INTO feedback (registration_id, rating, comment) VALUES
    (4, 5, 'Foarte bine organizat, revin sigur!');