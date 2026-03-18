from pathlib import Path
from dotenv import load_dotenv
load_dotenv(Path(__file__).parent / ".env")

from fastapi import FastAPI
from database import Base, engine
from routers import auth, runs, optimize, admin, teams

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Blur API", version="0.1.0")

app.include_router(auth.router)
app.include_router(runs.router)
app.include_router(optimize.router)
app.include_router(admin.router)
app.include_router(teams.router)


@app.get("/")
def root():
    return {"message": "Blur API"}


@app.get("/health")
def health_check():
    return {"status": "healthy"}
