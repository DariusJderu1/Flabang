from typing import Annotated

from fastapi import APIRouter, HTTPException, Query

from database import DB
from schemas.events import EventFilters
from security import CurrentUser

router = APIRouter(prefix="/events", tags=["events"])


# Lista de activitati, filtrata prin functia filter_events din baza de date
@router.get("")
def get_events(filters: Annotated[EventFilters, Query()], db: DB):
    return db.execute(
        "SELECT * FROM filter_events(%s, %s, %s)",
        (filters.city, filters.category_id, filters.date),
    ).fetchall()


# Activity details: tot despre o activitate
@router.get("/{event_id}")
def get_event(event_id: int, db: DB):
    event = db.execute(
        """
        SELECT e.*,
               v.category,
               v.organization,
               o.contact_email AS organization_email,
               v.available_spots
        FROM events e
        JOIN event_cards v        ON v.id = e.id
        LEFT JOIN organizations o ON o.id = e.organization_id
        WHERE e.id = %s
        """,
        (event_id,),
    ).fetchone()

    if event is None:
        raise HTTPException(status_code=404, detail="Activitatea nu exista")
    return event


# Activity details: este utilizatorul logat inscris la activitate?
@router.get("/{event_id}/my-registration")
def get_my_registration(event_id: int, user: CurrentUser, db: DB):
    registration = db.execute(
        """
        SELECT id
        FROM registrations
        WHERE user_id = %s AND event_id = %s AND status = 'REGISTERED'
        LIMIT 1
        """,
        (user["id"], event_id),
    ).fetchone()

    return {
        "registered": registration is not None,
        "registration_id": registration["id"] if registration else None,
    }