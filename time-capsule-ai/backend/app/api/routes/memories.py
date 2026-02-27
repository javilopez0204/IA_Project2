from fastapi import APIRouter
from pydantic import BaseModel
from app.services.memory_service import process_new_memory

router = APIRouter()

class MemoryInput(BaseModel):
    user_id: str
    username: str
    text: str

@router.post("/")
async def add_memory(payload: MemoryInput):
    # Delegamos la lógica pesada a la capa de servicios
    result = await process_new_memory(payload.user_id, payload.username, payload.text)
    return {"status": "success", "data": result}