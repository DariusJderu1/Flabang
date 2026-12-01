from fastapi import APIRouter, HTTPException

from database import DB
from schemas.auth import LoginRequest, RegisterRequest
from security import create_token, hash_password, verify_password

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/login")
def login(data: LoginRequest, db: DB):
    user = db.execute(
        """
        SELECT u.id, u.full_name, u.password_hash, r.name AS role
        FROM users u
        LEFT JOIN roles r ON r.id = u.role_id
        WHERE lower(u.email) = lower(%s)
        """,
        (data.email,),
    ).fetchone()

    if user is None or not verify_password(data.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Email sau parola gresita")

    return {
        "access_token": create_token(user["id"], user["role"]),
        "token_type": "bearer",
        "role": user["role"],
        "user": {"id": user["id"], "full_name": user["full_name"]},
    }


@router.post("/register", status_code=201)
def register(data: RegisterRequest, db: DB):
    existing = db.execute(
        "SELECT id FROM users WHERE lower(email) = lower(%s)",
        (data.email,),
    ).fetchone()
    if existing is not None:
        raise HTTPException(status_code=409, detail="Exista deja un cont cu acest email")

    # In DB rolurile sunt cu majuscule ('VOLUNTEER', 'ORGANIZER')
    role = db.execute(
        "SELECT id, name FROM roles WHERE name = %s",
        (data.role.upper(),),
    ).fetchone()

    user = db.execute(
        """
        INSERT INTO users (full_name, email, password_hash, phone, city, role_id)
        VALUES (%s, %s, %s, %s, %s, %s)
        RETURNING id, full_name
        """,
        (data.full_name, data.email, hash_password(data.password), data.phone, data.city, role["id"]),
    ).fetchone()
    db.commit()

    return {
        "access_token": create_token(user["id"], role["name"]),
        "token_type": "bearer",
        "role": role["name"],
        "user": {"id": user["id"], "full_name": user["full_name"]},
    }