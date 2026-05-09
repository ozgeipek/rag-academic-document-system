from fastapi import APIRouter, Depends
from backend.app.services.gemini_service import generate_general_answer
from backend.app.services.auth_service import get_current_user
from backend.app.models.user import User

router = APIRouter()


@router.post("/chat")
async def assistant_chat(
    query: str,
    current_user: User = Depends(get_current_user),
):
    answer = generate_general_answer(query)
    return {"question": query, "answer": answer}
