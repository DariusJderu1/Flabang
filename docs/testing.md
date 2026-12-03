# Testarea initiala

Date de proba: `db/03_seed.sql` (5 utilizatori, 3 organizatii, 8 activitati,
7 inscrieri). API-ul a fost verificat prin cereri HTTP.

| Scenariu | Asteptat | Obtinut |
|---|---|---|
| Register valid | 201 | 201 |
| Register cu email existent | 409 | 409 |
| Register cu parola scurta | 422 | 422 |
| Register cu rol Admin | 422 | 422 |
| Login corect | 200 | 200 |
| Login cu parola gresita | 401 | 401 |
| Login fara parola | 422 | 422 |
| Filtru Iasi + Mediu + 11.12.2026 | O activitate | O activitate |
| Data invalida in filtru | 422 | 422 |
| Filtru `city=' OR 1=1 --` | Lista goala | Lista goala |
| Activitate inexistenta | 404 | 404 |
| Inscrieri proprii fara token / token invalid | 401 | 401 |
| Inscrieri proprii cu token valid | 200 | 200 |

Teste automate frontend (`npm test -- --watch=false`): 2 trecute.

## Verificari in interfata

| Scenariu | Asteptat | Obtinut |
|---|---|---|
| Creare cont, delogare, login | Utilizator autentificat | success |
| Filtrare si deschiderea detaliilor | Date afisate corect | success |
| `docker compose down`, apoi `up -d` | Contul creat se pastreaza | success |

## Erori si limitari

- Inscrierea, retragerea si crearea activitatilor nu sunt implementate.
- Endpoint-urile protejate verifica autentificarea, dar nu si rolul.
- Formatul emailului este verificat doar in interfata.
- Parola DB si cheia JWT implicite, pentru dezvoltare, sunt in repository.
