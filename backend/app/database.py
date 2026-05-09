from sqlalchemy import create_engine, text
from sqlalchemy.orm import declarative_base, sessionmaker

DATABASE_URL = "sqlite:///./library.db"

engine = create_engine(
    DATABASE_URL, connect_args={"check_same_thread": False}
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


def run_lightweight_migrations():
    with engine.begin() as conn:
        users_cols = {row[1] for row in conn.execute(text("PRAGMA table_info(users)")).fetchall()}
        if users_cols and "is_admin" not in users_cols:
            conn.execute(text("ALTER TABLE users ADD COLUMN is_admin BOOLEAN NOT NULL DEFAULT 0"))
        docs_cols = {row[1] for row in conn.execute(text("PRAGMA table_info(documents)")).fetchall()}
        if docs_cols and "department" not in docs_cols:
            conn.execute(text("ALTER TABLE documents ADD COLUMN department TEXT"))