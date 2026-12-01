import datetime

from pydantic import BaseModel


class EventFilters(BaseModel):
    city: str | None = None
    category_id: int | None = None
    date: datetime.date | None = None