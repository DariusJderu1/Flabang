from fastapi import APIRouter

from database import DB

router = APIRouter(prefix="/cities", tags=["cities"])


# Lista de orase pentru dropdown-uri (register, filtre activitati)
@router.get("")
def get_cities(db: DB):
    return db.execute("SELECT id, name FROM cities ORDER BY name").fetchall()
