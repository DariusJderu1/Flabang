import os
from typing import Annotated

import psycopg
from fastapi import Depends
from psycopg.rows import dict_row

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql://admin:dariusefrumos@localhost:5432/flabang",
)


def get_db():
    with psycopg.connect(DATABASE_URL, row_factory=dict_row) as conn:
        yield conn


DB = Annotated[psycopg.Connection, Depends(get_db)]