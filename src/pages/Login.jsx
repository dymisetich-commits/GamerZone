import React, { useState } from 'react';
import Boton from '../components/atoms/Boton';
import { apiAuth, guardarToken } from '../services/api';

const Login = ({ irARegistro, alIniciarSesion }) => {
  const [credenciales, setCredenciales] = useState({
    usuarioOEmail: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const handleChange = (e) => {
    setCredenciales({
      ...credenciales,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const passIngresada = credenciales.password;

    if (!credenciales.usuarioOEmail.trim() || !passIngresada) {
      setError('Por favor ingresa tu correo/usuario y contraseña.');
      return;
    }

    setCargando(true);
    try {
      const res = await apiAuth.login(credenciales.usuarioOEmail.trim(), passIngresada);
      if (res?.token && res?.usuario) {
        guardarToken(res.token);
        if (alIniciarSesion) {
          alIniciarSesion(res.usuario, res.token);
        }
        return;
      }
      setError('Respuesta de autenticación inválida. Inténtalo más tarde.');
    } catch (apiErr) {
      setError(apiErr?.message || 'No se pudo conectar con el servidor. Inténtalo más tarde.');
      return;
    } finally {
      setCargando(false);
    }


  };

  const estiloCampo = {
    width: '100%',
    padding: '12px 14px',
    borderRadius: '8px',
    border: '1.5px solid #cbd5e1',
    backgroundColor: '#ffffff',
    color: '#0f172a',
    fontSize: '0.95rem',
    outline: 'none',
    boxSizing: 'border-box'
  };

  return (
    <section style={{ backgroundColor: '#f8fafc', padding: '40px 20px', minHeight: '80vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '16px',
          border: '1px solid #e2e8f0',
          borderTop: '4px solid #00d2ff',
          overflow: 'hidden',
          boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
          padding: '36px',
          maxWidth: '420px',
          width: '100%'
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <h2 style={{ margin: 0, fontSize: '1.8rem', color: '#0f172a', fontWeight: '800' }}>
            Iniciar Sesión
          </h2>
          <p style={{ color: '#64748b', fontSize: '0.9rem', marginTop: '6px' }}>
            Ingresa a tu cuenta de GamerZone
          </p>
        </div>

        {error && (
          <div style={{ backgroundColor: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', padding: '10px 14px', borderRadius: '8px', fontSize: '0.85rem', marginBottom: '16px', textAlign: 'center', fontWeight: '600' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', color: '#0f172a', marginBottom: '6px' }}>
              Correo Electrónico / R.U.T. / Usuario
            </label>
            <input
              type="text"
              name="usuarioOEmail"
              value={credenciales.usuarioOEmail}
              onChange={handleChange}
              placeholder="ejemplo@correo.com o R.U.T."
              required
              style={estiloCampo}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', color: '#0f172a', marginBottom: '6px' }}>
              Contraseña
            </label>
            <input
              type="password"
              name="password"
              value={credenciales.password}
              onChange={handleChange}
              placeholder="••••••••"
              required
              style={estiloCampo}
            />
          </div>

          <Boton
            type="submit"
            disabled={cargando}
            className="btn-primary"
            style={{
              backgroundColor: '#0070f3',
              color: '#ffffff',
              padding: '13px',
              borderRadius: '8px',
              fontWeight: '700',
              fontSize: '1rem',
              cursor: cargando ? 'wait' : 'pointer',
              border: 'none',
              marginTop: '8px',
              opacity: cargando ? 0.75 : 1
            }}
          >
            {cargando ? 'Ingresando...' : 'Ingresar'}
          </Boton>
        </form>

        <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '0.88rem', color: '#64748b' }}>
          ¿No tienes una cuenta?{' '}
          <button
            type="button"
            onClick={irARegistro}
            style={{ background: 'none', border: 'none', color: '#0070f3', fontWeight: '700', cursor: 'pointer', textDecoration: 'underline' }}
          >
            Regístrate aquí
          </button>
        </div>
      </div>
    </section>
  );
};

export default Login;
