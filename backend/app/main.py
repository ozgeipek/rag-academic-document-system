from fastapi import FastAPI
from backend.app.routers.documents import router as documents_router
from backend.app.routers.auth import router as auth_router
from backend.app.routers.assistant import router as assistant_router
from backend.app.database import Base, engine, run_lightweight_migrations
from backend.app.models.document import Document
from backend.app.models.user import User

Base.metadata.create_all(bind=engine)
run_lightweight_migrations()

app = FastAPI()

app.include_router(documents_router, prefix="/documents")
app.include_router(auth_router, prefix="/auth", tags=["auth"])
app.include_router(assistant_router, prefix="/assistant", tags=["assistant"])

@app.get("/")
def read_root():
    return {"message": "Backend is running"}