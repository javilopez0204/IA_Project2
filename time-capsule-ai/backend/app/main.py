from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Importamos los routers que creamos en el paso anterior
# Nota: Asegúrate de que los archivos __init__.py existan en los directorios app/ y app/api/ para que Python los reconozca como módulos
from app.api.routes import users, memories

# Inicializamos la aplicación FastAPI con metadatos útiles para la documentación automática (Swagger)
app = FastAPI(
    title="Cápsula del Tiempo con IA - API",
    description="Backend para el MVP de la cápsula del tiempo y categorizador de memoria.",
    version="0.1.0"
)

# Configuración de CORS para el MVP
# ADVERTENCIA: En producción, cambiaremos allow_origins=["*"] por el dominio exacto de tu frontend por seguridad.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Permite peticiones desde cualquier origen (ideal para desarrollo local)
    allow_credentials=True,
    allow_methods=["*"],  # Permite todos los métodos HTTP (GET, POST, PUT, DELETE, etc.)
    allow_headers=["*"],  # Permite todos los headers
)

# Acoplamos las rutas a nuestra aplicación principal
# Usar prefijos ayuda a mantener la URL limpia y estructurada (ej. http://localhost:8000/users/)
app.include_router(users.router, prefix="/users", tags=["Gestión de Usuarios"])
app.include_router(memories.router, prefix="/memories", tags=["Ingesta de Memorias"])

# Endpoint de comprobación de salud (Health Check)
@app.get("/", tags=["Sistema"])
async def health_check():
    """
    Ruta base para verificar que el servidor está levantado y respondiendo.
    """
    return {
        "status": "online",
        "message": "Bienvenido al motor backend de Eco Temporal.",
        "version": "0.1.0"
    }