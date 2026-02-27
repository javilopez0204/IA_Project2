import os
import json
import datetime
from google import genai
from google.genai import types
from dotenv import load_dotenv
from app.api.routes.users import mock_users_db

# Cargar variables del archivo .env
load_dotenv()

# Inicializar el cliente oficial moderno de Gemini
client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

async def process_new_memory(user_id: str, username: str, text: str):
    """
    Orquesta la ingesta de la memoria usando el nuevo SDK asíncrono de Google.
    """
    # 1. Recuperar el contexto del usuario (Onboarding)
    user_data = mock_users_db.get(username, {})
    profile = user_data.get("profile", {}) or {}
    
    # 2. Construir el System Prompt (RAG en tiempo real)
    system_instruction = f"""
    Eres 'Eco Temporal', el subsistema cognitivo de una cápsula del tiempo.
    Tu tarea es analizar la entrada de texto del usuario y extraer metadatos estructurados.
    
    CONTEXTO DEL USUARIO:
    - Alias: {profile.get('alias', 'Desconocido')}
    - Ocupación: {profile.get('daily_occupation', 'Desconocida')}
    - Círculo social clave: {profile.get('core_circle', 'Desconocido')}
    - Foco vital actual: {profile.get('current_focus', 'Desconocido')}
    
    INSTRUCCIONES ESTRICTAS:
    Devuelve ÚNICAMENTE un objeto JSON válido. NO uses markdown (ni ```json).
    Estructura JSON requerida:
    {{
        "emotions": ["lista de emociones detectadas en el texto"],
        "people_mentioned": ["nombres de personas mencionadas y su relación deducida"],
        "topics": ["temas principales"],
        "temporal_context": "presente, pasado, futuro o fecha implícita",
        "is_milestone": false
    }}
    """
    
    print(f"[LLM_SERVICE] Analizando: '{text}'...")
    
    try:
        # 3. Llamada ASÍNCRONA real al modelo usando el cliente .aio (Async IO)
        response = await client.aio.models.generate_content(
            model='gemini-1.5-flash',
            contents=text,
            config=types.GenerateContentConfig(
                system_instruction=system_instruction,
                response_mime_type="application/json",
            )
        )
        
        # 4. Procesar la respuesta
        metadata = json.loads(response.text)
        print(f"[LLM_SERVICE] JSON Generado: {json.dumps(metadata, indent=2, ensure_ascii=False)}")
        
    except Exception as e:
        print(f"[ERROR_LLM] Falló la extracción: {e}")
        # Fallback de seguridad
        metadata = {
            "emotions": ["indetectable"], "people_mentioned": [], 
            "topics": ["error interno"], "temporal_context": "desconocido", "is_milestone": False
        }

    # 5. Guardar el registro completo
    saved_record = {
        "id": f"mem-{int(datetime.datetime.now().timestamp())}",
        "user_id": user_id,
        "original_text": text,
        "metadata": metadata,
        "created_at": datetime.datetime.now(datetime.timezone.utc).isoformat()
    }
    
    return saved_record