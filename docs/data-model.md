# Modelul de date si contractele API

## Model relational

![Modelul relational](assets/data-model.png)

[Diagrama DB + enumerari](assets/Diagrama_DB.pdf)

Diagrama prezinta modelul proiectat. Fata de ea, baza actuala contine si tabelul `cities(id, name)`. Cheile straine, restrictiile NOT NULL si unicitatea emailului din diagrama nu sunt inca definite in SQL.

## Persistenta

Datele sunt pastrate in volumul Docker `pgdata`. La prima pornire se executa scripturile din `db/`. Backend-ul foloseste psycopg, cu interogari parametrizate.

View-ul `event_cards` calculeaza locurile disponibile: capacitatea minus inscrierile REGISTERED. Functia `filter_events` returneaza activitatile PUBLISHED care corespund filtrelor.

## Endpoint-uri implementate

| Metoda si ruta | Acces | Rezultat |
|---|---|---|
| POST /api/auth/register | Public | 201 token si rol; 409; 422 |
| POST /api/auth/login | Public | 200 token si rol; 401; 422 |
| GET /api/cities | Public | Lista oraselor |
| GET /api/categories | Public | Lista categoriilor |
| GET /api/events | Public | Filtre: city, category_id, date; 422 |
| GET /api/events/{id} | Public | Detalii; 404; 422 |
| GET /api/events/{id}/my-registration | Autentificat | Starea inscrierii; 401 |
| GET /api/registrations/me | Autentificat | Inscrierile proprii; 401 |

## Endpoint-uri planificate

| Metoda si ruta | Acces |
|---|---|
| POST /api/events | Organizer |
| POST /api/events/{id}/registrations | Volunteer |
| DELETE /api/registrations/{id} | Volunteer |
| PUT /api/events/{id}/attendance | Organizer |
| GET /api/events/{id}/participants/export | Organizer |
| POST /api/events/{id}/attendance/import | Organizer |
| DELETE /api/admin/events/{id} | Admin |
