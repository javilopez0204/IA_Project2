from pydantic import BaseModel
from typing import Optional

class MemoryCreate(BaseModel):
    title: str
    content: str

class MemoryOut(BaseModel):
    id: int
    title: str
    content: str
    embedding: Optional[list[float]] = None

    class Config:
        orm_mode = True
