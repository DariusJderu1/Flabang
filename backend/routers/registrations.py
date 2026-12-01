from fastapi import APIRouter

from database import DB
from security import CurrentUser

router = APIRouter(prefix="/registrations", tags=["registrations"])


@router.get("/me")
def get_my_registrations(user: CurrentUser, db: DB):
    return db.execute(
        """
        SELECT v.*, r.id AS registration_id,
               r.status AS registration_status, r.attendance
        FROM registrations r
        JOIN event_cards v ON v.id = r.event_id
        WHERE r.user_id = %s
        ORDER BY v.start_at, r.id
        """,
        (user["id"],),
    ).fetchall()
