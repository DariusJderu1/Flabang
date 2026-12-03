# Arhitectura aplicatiei

## Diagrama

![Diagrama arhitecturii aplicatiei](assets/architecture.png)

## Componente si comunicare

| Componenta | Tehnologie | Responsabilitate |
|---|---|---|
| Frontend | Angular / TypeScript | Pagini, formulare, navigare, afisarea rezultatelor si cereri catre API. |
| Backend | FastAPI / Python | Autentificare, autorizare, validare, reguli de business si acces la date. |
| Persistenta | PostgreSQL | Utilizatori, organizatii, activitati, inscrieri si prezenta. |

Angular comunica cu FastAPI prin HTTP, cu date JSON pentru operatiile obisnuite. Operatiile protejate transmit tokenul de autentificare. In medii accesibile prin retea se foloseste HTTPS. Importul si exportul CSV sunt planificate.

FastAPI citeste si modifica baza de date prin interogari SQL parametrizate. Frontend-ul nu acceseaza direct baza de date. Nu sunt prevazute servicii externe obligatorii pentru prototip.

## Componente implementate

| Locatie | Rol |
|---|---|
| `frontend/src/app/features/` | Paginile de autentificare, activitati si inscrieri |
| `frontend/src/app/shared/services/` | Apeluri HTTP, sesiune, interceptor si guard |
| `backend/main.py` | Aplicatia FastAPI, CORS si rutele |
| `backend/routers/` | Endpoint-urile |
| `backend/schemas/` | Validarea datelor cu Pydantic |
| `backend/security.py` | Hash pentru parole si JWT |
| `backend/database.py` | Conexiunea la PostgreSQL |
| `db/` | Schema, functia de filtrare si datele demonstrative |

Angular (`localhost:4200`) -> HTTP/JSON -> FastAPI (`localhost:8000/api`) -> SQL -> PostgreSQL (`localhost:5432`).

## Fluxul de creare a contului

1. Angular valideaza formularul si trimite `POST /api/auth/register`.
2. Pydantic valideaza datele; datele invalide produc 422.
3. Backend-ul verifica emailul; un email existent produce 409.
4. Parola este transformata in hash PBKDF2-SHA256 cu salt.
5. Utilizatorul este salvat in PostgreSQL, iar API-ul returneaza un JWT.
6. Angular pastreaza sesiunea in `sessionStorage` si afiseaza pagina activitatilor.

Interceptorul trimite tokenul in antetul `Authorization: Bearer`. Endpoint-urile protejate verifica tokenul pe server. Verificarea rolurilor va fi adaugata odata cu operatiile specifice fiecarui rol.
