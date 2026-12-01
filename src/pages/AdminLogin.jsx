import React, { useState } from 'react';
import { obtenerUsuariosSincronizados, esUsuarioAdmin } from '../utils/authStorage';
import { apiAuth, guardarToken } from '../services/api';

const AdminLogin = ({ alAutenticar, volverATienda }) => {
  const [credenciales, setCredenciales] = useState({
    usuario: '',
    password: ''
  });
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setCredenciales({
      ...credenciales,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const inputUser = credenciales.usuario.trim().toLowerCase();
    const inputPass = credenciales.password.trim();

    try {
      const res = await apiAuth.login(credenciales.usuario.trim(), inputPass);
      if (res?.token && res?.usuario) {
        if (!esUsuarioAdmin(res.usuario)) {
          setError('⛔ Esta cuenta no tiene permisos de administrador.');
          return;
        }
        guardarToken(res.token);
        localStorage.setItem('adminAutenticadoGamerZone', 'true');
        localStorage.setItem('usuarioGamerZone', JSON.stringify(res.usuario));
        if (alAutenticar) alAutenticar(res.usuario, res.token);
        return;
      }
    } catch (apiErr) {
      if (!apiErr?.esErrorRed) {
        setError(`⛔ ${apiErr?.message || 'Credenciales incorrectas o sin permisos.'}`);
        return;
      }
    }

    const usuarios = obtenerUsuariosSincronizados();

    const adminEncontrado = usuarios.find((u) => {
      if (!u || u.bloqueado) return false;
      const emailVal = String(u.email || '').trim().toLowerCase();
      const nombreVal = String(u.nombre || '').trim().toLowerCase();
      const userVal = String(u.usuario || '').trim().toLowerCase();
      const coincidenciaUsuario =
        emailVal === inputUser || nombreVal === inputUser || userVal === inputUser;

      const passGuardada = String(u.password || u.clave || u.pass || '').trim();
      const coincidenciaPass = passGuardada !== '' && passGuardada === inputPass;

      return coincidenciaUsuario && coincidenciaPass && esUsuarioAdmin(u);
    });

    if (adminEncontrado) {
      const datosSesion = {
        ...adminEncontrado,
        nombre: adminEncontrado.nombre || adminEncontrado.usuario || adminEncontrado.email,
        email: adminEncontrado.email || adminEncontrado.usuario,
        rol: 'admin',
        esAdmin: true
      };

      localStorage.setItem('adminAutenticadoGamerZone', 'true');
      localStorage.setItem('usuarioGamerZone', JSON.stringify(datosSesion));

      if (alAutenticar) alAutenticar(datosSesion);
    } else {
      setError('⛔ Credenciales incorrectas o el usuario no tiene permisos de administrador.');
    }
  };

  const handleVolver = () => {
    if (volverATienda) volverATienda('home');
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        width: '100%',
        backgroundColor: '#0a0f1d',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '20px',
        fontFamily: 'system-ui, -apple-system, sans-serif'
      }}
    >
      <div
        style={{
          backgroundColor: '#1f293d',
          border: '1px solid #334155',
          borderRadius: '16px',
          padding: '36px 40px',
          width: '100%',
          maxWidth: '420px',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.6)',
          color: '#ffffff'
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '8px' }}>🛡️</div>
          <h2 style={{ margin: 0, fontSize: '1.6rem', fontWeight: '900', color: '#ffffff' }}>
            Gamer<span style={{ color: '#0070f3' }}>Zone</span> Admin
          </h2>
          <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginTop: '6px' }}>
            Acceso restringido para personal autorizado
          </p>
        </div>

        {error && (
          <div
            style={{
              backgroundColor: 'rgba(239, 68, 68, 0.15)',
              border: '1px solid #ef4444',
              color: '#f87171',
              borderRadius: '8px',
              padding: '12px 14px',
              fontSize: '0.85rem',
              marginBottom: '20px',
              textAlign: 'center',
              fontWeight: '600'
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: '#cbd5e1', marginBottom: '6px' }}>
              Correo o Usuario Administrador
            </label>
            <input
              type="text"
              name="usuario"
              value={credenciales.usuario}
              onChange={handleChange}
              placeholder="admin@gamerzone.cl"
              required
              style={{
                width: '100%',
                padding: '12px 14px',
                borderRadius: '8px',
                border: '1px solid #334155',
                backgroundColor: '#0f172a',
                color: '#ffffff',
                fontSize: '0.9rem',
                outline: 'none',
                boxSizing: 'border-box'
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: '#cbd5e1', marginBottom: '6px' }}>
              Contraseña
            </label>
            <input
              type="password"
              name="password"
              value={credenciales.password}
              onChange={handleChange}
              placeholder="••••••••"
              required
              style={{
                width: '100%',
                padding: '12px 14px',
                borderRadius: '8px',
                border: '1px solid #334155',
                backgroundColor: '#0f172a',
                color: '#ffffff',
                fontSize: '0.9rem',
                outline: 'none',
                boxSizing: 'border-box'
              }}
            />
          </div>

          <button
            type="submit"
            style={{
              marginTop: '8px',
              padding: '12px',
              border: 'none',
              borderRadius: '8px',
              backgroundColor: '#0070f3',
              color: '#ffffff',
              fontWeight: '800',
              fontSize: '0.95rem',
              cursor: 'pointer',
              boxShadow: '0 0 14px rgba(0, 112, 243, 0.4)'
            }}
          >
            Ingresar al Panel
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '24px' }}>
          <button
            type="button"
            onClick={handleVolver}
            style={{
              background: 'none',
              border: 'none',
              color: '#94a3b8',
              fontSize: '0.85rem',
              fontWeight: '600',
              cursor: 'pointer',
              textDecoration: 'underline'
            }}
          >
            ← Volver a la tienda
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
