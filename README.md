# Platforma pentru organizarea activitatilor de voluntariat

Proiect pentru disciplina Tehnologii Web, directia P5 - Comunitate, voluntariat si organizatii neguvernamentale.

## Problema abordata

Anunturile, inscrierile si listele de participanti sunt adesea gestionate separat, prin mesaje, retele sociale sau fisiere. Aplicatia le centralizeaza, astfel incat organizatorii sa poata urmari activitatile si locurile disponibile, iar voluntarii sa gaseasca oportunitati si sa isi gestioneze inscrierile.

## Obiective

- Centralizarea activitatilor de voluntariat si a informatiilor organizatiilor.
- Consultarea si filtrarea activitatilor dupa oras, categorie si data.
- Gestionarea inscrierilor fara duplicate active si fara depasirea capacitatii.
- Evidenta participarii si schimbul de date prin CSV.
- Separarea drepturilor de acces intre voluntari, organizatori si administratori.

## Utilizatori vizati

- **Volunteer:** consulta activitati, se inscrie si isi retrage propriile inscrieri.
- **Organizer:** creeaza activitati, gestioneaza prezenta si importa/exporta date pentru propriile activitati.
- **Admin:** modereaza activitatile nepotrivite.
- **Vizitator neautentificat:** consulta lista publica si filtreaza activitatile.

## Echipa si responsabilitati

| Membru | Grupa | Responsabilitati asumate |
|---|---|---|
| Unguroiu Petre-Mihai | 8 | Backend |
| Jderu Darius | 4 | Frontend |

Persoana de contact: Darius Jderu (darius.jderu05@e-uvt.ro)

## Functionalitati implementate

- Creare cont (Volunteer sau Organizer), autentificare si delogare.
- Consultarea activitatilor publicate, filtrate dupa oras, categorie si data.
- Detaliile unei activitati si locurile disponibile.
- Consultarea inscrierilor proprii, cu statusul fiecareia.

## Functionalitati planificate

Inscrierea si retragerea, crearea activitatilor, marcarea prezentei,
import/export CSV, moderarea si feedback-ul.

Domeniul proiectului este gestionarea activitatilor si a participarii. Procesarea platilor si donatiilor nu este inclusa.

## Tehnologii utilizate

| Componenta | Tehnologie |
|---|---|
| Frontend | Angular 22, TypeScript, RxJS |
| Backend | Python, FastAPI, Pydantic, psycopg 3, PyJWT |
| Persistenta | PostgreSQL 18, in Docker Compose |
| Versionare | Git si GitHub |

Justificarile sunt prezentate in [planul de implementare](docs/implementation-plan.md).

## Instalare si rulare

Cerinte: Docker cu Docker Compose, Python 3, Node.js si npm.

```bash
git clone https://github.com/DariusJderu1/Flabang.git
cd Flabang
docker compose up -d
```

Backend, in alt terminal, din radacina proiectului:

```bash
cd backend
python3 -m venv venv
source venv/bin/activate      # fish: source venv/bin/activate.fish
                              # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

Frontend, in alt terminal, din radacina proiectului:

```bash
cd frontend
npm install
npm start
```

- Aplicatia: http://localhost:4200
- Documentatia API: http://localhost:8000/docs

Resetarea bazei de date **sterge datele locale**: `docker compose down -v`, apoi `docker compose up -d`.

## Conturi demonstrative

Date fictive, doar pentru rulare locala. Parola: `parola123`.

| Email | Rol |
|---|---|
| ioana@flabang.ro | Volunteer |
| ana@flabang.ro | Organizer |

## Documentatia proiectului

- [Cerinte functionale si nefunctionale, prioritizate](docs/requirements.md)
- [Scenarii de utilizare](docs/use-cases.md)
- [Wireframe-uri si fluxuri de navigare](docs/wireframes/Wireframe.pdf)
- [Arhitectura aplicatiei](docs/architecture.md)
- [Modelul de date si endpoint-urile principale](docs/data-model.md)
- [Tehnologii, versionare si plan de implementare](docs/implementation-plan.md)
- [Testare, rezultate si limitari](docs/testing.md)
