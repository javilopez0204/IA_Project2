from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel
import uuid

router = APIRouter()

# --- SIMULACIÓN DE BASE DE DATOS EN MEMORIA ---
# Estructura: {"nombre_usuario": {"id": "uuid", "password": "pwd"}}
# En el futuro, esto será una consulta a PostgreSQL.
mock_users_db = {}

class UserAuth(BaseModel):
    username: str
    password: str

class UserResponse(BaseModel):
    id: str
    username: str
    has_onboarding: bool = False

class UserProfile(BaseModel):
    alias: str
    birth_date: str
    daily_occupation: str
    core_circle: str
    current_focus: str

@router.post("/register", response_model=UserResponse)
async def register_user(user: UserAuth):
    if user.username in mock_users_db:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El usuario ya existe en la red temporal."
        )
    
    new_user_id = str(uuid.uuid4())
    # ADVERTENCIA: En producción aquí usaremos passlib para hashear la contraseña.
    # Guardamos también la flag de profile
    mock_users_db[user.username] = {
        "id": new_user_id,
        "password": user.password,
        "profile": {}
    }
    
    return {"id": new_user_id, "username": user.username, "has_onboarding": False}

@router.post("/login", response_model=UserResponse)
async def login_user(user: UserAuth):
    db_user = mock_users_db.get(user.username)
    
    if not db_user or db_user["password"] != user.password:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Credenciales de acceso temporal denegadas."
        )
    has_onboarding = bool(db_user.get("profile"))
    return {"id": db_user["id"], "username": user.username, "has_onboarding": has_onboarding}

@router.post("/profile")
async def save_user_profile(username: str, profile: UserProfile):
    db_user = mock_users_db.get(username)
    if not db_user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuario no encontrado en la red."
        )
    
    # Guardar el perfil en la bbdd en memoria
    db_user["profile"] = profile.model_dump()
    return {"status": "success", "message": "Firma neuro-calibrada correctamente."}