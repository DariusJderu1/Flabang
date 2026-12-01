from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routers import auth, events, registrations

app = FastAPI()

# Permite cereri din Angular (ng serve ruleaza pe portul 4200)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:4200"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api")
app.include_router(events.router, prefix="/api")
app.include_router(registrations.router, prefix="/api")