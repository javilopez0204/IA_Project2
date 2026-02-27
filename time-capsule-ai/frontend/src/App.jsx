import React, { useState } from 'react';

function App() {
  const [user, setUser] = useState(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoginMode, setIsLoginMode] = useState(true);

  const [memoryText, setMemoryText] = useState('');
  const [logs, setLogs] = useState([]);
  const [authError, setAuthError] = useState('');

  // Estados de Onboarding
  const [alias, setAlias] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [dailyOccupation, setDailyOccupation] = useState('');
  const [coreCircle, setCoreCircle] = useState('');
  const [currentFocus, setCurrentFocus] = useState('');
  const [onboardingError, setOnboardingError] = useState('');

  const API_URL = 'http://localhost:8000';

  const handleAuth = async (e) => {
    e.preventDefault();
    setAuthError('');

    const endpoint = isLoginMode ? '/users/login' : '/users/register';

    try {
      const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Error de autenticación');
      }

      setUser(data);
      addLog(`[SISTEMA] Conexión establecida. Bienvenido, Agente ${data.username}.`);
    } catch (error) {
      setAuthError(error.message);
    }
  };

  const handleOnboarding = async (e) => {
    e.preventDefault();
    setOnboardingError('');

    try {
      const response = await fetch(`${API_URL}/users/profile?username=${user.username}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          alias,
          birth_date: birthDate,
          daily_occupation: dailyOccupation,
          core_circle: coreCircle,
          current_focus: currentFocus
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || 'Error en la calibración neuronal');

      setUser({ ...user, has_onboarding: true });
      addLog(`[SISTEMA] Perfil base de ${alias} calibrado con éxito. Red neuro-temporal activa.`);
    } catch (error) {
      setOnboardingError(error.message);
    }
  };

  const handleSendMemory = async (e) => {
    e.preventDefault();
    if (!memoryText.trim()) return;

    addLog(`[USER_${user.username.toUpperCase()}] > ${memoryText}`);

    try {
      const response = await fetch(`${API_URL}/memories/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: user.id, username: user.username, text: memoryText }),
      });

      if (!response.ok) throw new Error("Fallo en la sincronización neuronal.");

      const data = await response.json();
      addLog(`[ECO_TEMPORAL] Datos procesados. Temas detectados: ${data.data.metadata.topics.join(', ')}`);

    } catch (error) {
      addLog(`[ERROR_SISTEMA] > ${error.message}`);
    }

    setMemoryText('');
  };

  const addLog = (message) => {
    setLogs((prev) => [...prev, message]);
  };

  // --- ESTILOS FUTURISTAS (INLINE PARA EL MVP) ---
  const theme = {
    bg: '#0a0a0c',
    panelBg: '#121418',
    text: '#e0e6ed',
    accent: '#00f3ff',
    error: '#ff003c',
    font: '"Courier New", Courier, monospace',
    border: '1px solid #00f3ff40',
    glow: '0 0 10px rgba(0, 243, 255, 0.2)'
  };

  const inputStyle = {
    width: '100%', padding: '0.8rem', marginBottom: '1rem',
    background: '#050505', border: theme.border, color: theme.accent,
    fontFamily: theme.font, outline: 'none', boxSizing: 'border-box'
  };

  const btnStyle = {
    width: '100%', padding: '0.8rem', background: 'transparent',
    border: `1px solid ${theme.accent}`, color: theme.accent,
    cursor: 'pointer', fontFamily: theme.font, textTransform: 'uppercase',
    letterSpacing: '2px', transition: 'all 0.3s ease', boxShadow: theme.glow
  };

  // --- PANTALLA DE AUTENTICACIÓN ---
  if (!user) {
    return (
      <div style={{ minHeight: '100vh', background: theme.bg, color: theme.text, fontFamily: theme.font, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ background: theme.panelBg, padding: '2.5rem', border: theme.border, boxShadow: theme.glow, width: '100%', maxWidth: '350px' }}>
          <h2 style={{ textAlign: 'center', color: theme.accent, marginTop: 0, textTransform: 'uppercase', letterSpacing: '3px' }}>
            Enlace Temporal
          </h2>
          <p style={{ textAlign: 'center', fontSize: '0.8rem', color: '#888', marginBottom: '2rem' }}>
            {isLoginMode ? 'Inicia secuencia de acceso' : 'Registra nueva firma neuronal'}
          </p>

          <form onSubmit={handleAuth}>
            <input
              type="text" placeholder="ID de Usuario"
              value={username} onChange={(e) => setUsername(e.target.value)}
              required style={inputStyle}
            />
            <input
              type="password" placeholder="Clave de Encriptación"
              value={password} onChange={(e) => setPassword(e.target.value)}
              required style={inputStyle}
            />

            {authError && <div style={{ color: theme.error, fontSize: '0.8rem', marginBottom: '1rem', textAlign: 'center' }}>{authError}</div>}

            <button type="submit" style={btnStyle}
              onMouseOver={(e) => { e.target.style.background = theme.accent; e.target.style.color = theme.bg; }}
              onMouseOut={(e) => { e.target.style.background = 'transparent'; e.target.style.color = theme.accent; }}>
              {isLoginMode ? 'Conectar' : 'Inicializar'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.8rem' }}>
            <span style={{ color: '#888', cursor: 'pointer', textDecoration: 'underline' }} onClick={() => { setIsLoginMode(!isLoginMode); setAuthError(''); }}>
              {isLoginMode ? '¿No tienes acceso? Crea una firma.' : '¿Ya registrado? Conecta aquí.'}
            </span>
          </div>
        </div>
      </div>
    );
  }

  // --- PANTALLA DE ONBOARDING ---
  if (user && !user.has_onboarding) {
    return (
      <div style={{ minHeight: '100vh', background: theme.bg, color: theme.text, fontFamily: theme.font, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem', boxSizing: 'border-box' }}>
        <div style={{ background: theme.panelBg, padding: '2.5rem', border: theme.border, boxShadow: theme.glow, width: '100%', maxWidth: '500px' }}>
          <h2 style={{ textAlign: 'center', color: theme.accent, marginTop: 0, textTransform: 'uppercase', letterSpacing: '3px' }}>
            Calibración Inicial
          </h2>
          <p style={{ textAlign: 'center', fontSize: '0.8rem', color: '#888', marginBottom: '2rem' }}>
            Necesitamos establecer tus parámetros base para afinar el Eco Temporal
          </p>

          <form onSubmit={handleOnboarding}>
            <input type="text" placeholder="Alias: ¿Cómo prefieres que me dirija a ti?" value={alias} onChange={e => setAlias(e.target.value)} required style={inputStyle} />
            <input type="text" placeholder="Fecha de nacimiento (ej. 15/08/1990)" value={birthDate} onChange={e => setBirthDate(e.target.value)} required style={inputStyle} />
            <input type="text" placeholder="Ocupación diaria: ¿A qué te dedicas actualmente?" value={dailyOccupation} onChange={e => setDailyOccupation(e.target.value)} required style={inputStyle} />
            <textarea placeholder="Círculo cero: Nombres y relación de tus personas más importantes" value={coreCircle} onChange={e => setCoreCircle(e.target.value)} required style={{ ...inputStyle, height: '80px', resize: 'vertical' }} />
            <textarea placeholder="Foco vital: ¿Cuál es tu objetivo principal ahora mismo?" value={currentFocus} onChange={e => setCurrentFocus(e.target.value)} required style={{ ...inputStyle, height: '80px', resize: 'vertical' }} />

            {onboardingError && <div style={{ color: theme.error, fontSize: '0.8rem', marginBottom: '1rem', textAlign: 'center' }}>{onboardingError}</div>}

            <button type="submit" style={btnStyle}
              onMouseOver={(e) => { e.target.style.background = theme.accent; e.target.style.color = theme.bg; }}
              onMouseOut={(e) => { e.target.style.background = 'transparent'; e.target.style.color = theme.accent; }}>
              Completar Calibración
            </button>
          </form>
        </div>
      </div>
    );
  }

  // --- PANTALLA PRINCIPAL (CÁPSULA) ---
  return (
    <div style={{ minHeight: '100vh', background: theme.bg, color: theme.text, fontFamily: theme.font, padding: '2rem', boxSizing: 'border-box' }}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>

        <header style={{ display: 'flex', justifyContent: 'space-between', borderBottom: theme.border, paddingBottom: '1rem', marginBottom: '2rem' }}>
          <div>
            <h1 style={{ margin: 0, color: theme.accent, textTransform: 'uppercase', fontSize: '1.5rem', letterSpacing: '2px' }}>Cápsula // Eco Temporal</h1>
            <span style={{ fontSize: '0.8rem', color: '#888' }}>Estado: Online | Nivel de Ingesta: Nominal</span>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ color: theme.accent }}>Usuario: {user.username}</div>
            <button onClick={() => setUser(null)} style={{ background: 'none', border: 'none', color: theme.error, cursor: 'pointer', fontFamily: theme.font, padding: 0, marginTop: '5px', textDecoration: 'underline' }}>Desconectar</button>
          </div>
        </header>

        {/* TERMINAL DE LOGS */}
        <div style={{ background: '#050505', padding: '1rem', height: '350px', overflowY: 'auto', marginBottom: '1.5rem', border: theme.border, boxShadow: 'inset 0 0 10px rgba(0,0,0,0.8)' }}>
          {logs.length === 0 && <p style={{ color: '#555', fontStyle: 'italic' }}>Esperando entrada de datos...</p>}
          {logs.map((log, idx) => (
            <p key={idx} style={{ margin: '0 0 0.5rem 0', color: log.includes('ERROR') ? theme.error : log.includes('ECO_TEMPORAL') ? '#00ff66' : theme.text, textShadow: '0 0 2px rgba(255,255,255,0.2)' }}>
              {log}
            </p>
          ))}
        </div>

        {/* INPUT DEL USUARIO */}
        <form onSubmit={handleSendMemory} style={{ display: 'flex', gap: '1rem' }}>
          <input
            type="text"
            placeholder="Introduce tu registro de memoria aquí..."
            value={memoryText}
            onChange={(e) => setMemoryText(e.target.value)}
            style={{ ...inputStyle, marginBottom: 0, flex: 1 }}
          />
          <button type="submit" style={{ ...btnStyle, width: 'auto', padding: '0 2rem' }}
            onMouseOver={(e) => { e.target.style.background = theme.accent; e.target.style.color = theme.bg; }}
            onMouseOut={(e) => { e.target.style.background = 'transparent'; e.target.style.color = theme.accent; }}>
            Transmitir
          </button>
        </form>

      </div>
    </div>
  );
}

export default App;