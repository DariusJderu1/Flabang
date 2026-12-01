from fastapi import APIRouter

from database import DB

router = APIRouter(prefix="/categories", tags=["categories"])


# Lista de categorii pentru filtrarea activitatilor
@router.get("")
def get_categories(db: DB):
    return db.execute("SELECT id, name FROM categories ORDER BY name").fetchall()
