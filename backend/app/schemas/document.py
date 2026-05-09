from pydantic import BaseModel
from datetime import datetime

class DocumentResponse(BaseModel):
    id: int
    title: str | None
    filename: str
    uploaded_at: datetime
    uploaded_by: int
    visibility: str
    department: str | None = None

    class Config:
        from_attributes = True