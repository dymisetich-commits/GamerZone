import React, { useState } from 'react';
import Boton from '../components/atoms/Boton';
import ModalNotificacion from '../components/molecules/ModalNotificacion';
import { DIVISION_CHILE } from '../data/divisionChile';
import { obtenerUsuariosSincronizados, guardarUsuariosSincronizados } from '../utils/authStorage';
import { apiUsuarios, guardarToken, obtenerToken } from '../services/api';

const cargarPerfilInicial = (usuario) => {
  try {
    const usuarioGuardado = JSON.parse(localStorage.getItem('usuarioGamerZone')) || {};
    const nombreActual = typeof usuario === 'string' ? usuario : usuarioGuardado.nombre || '';

    return {
      nombre: usuarioGuardado.nombre || nombreActual || '',
      email: usuarioGuardado.email || '',
      clave: usuarioGuardado.clave || usuarioGuardado.password || '',
      direccion: usuarioGuardado.direccion || '',
      region: usuarioGuardado.region || 'Región Metropolitana de Santiago',
      provincia: usuarioGuardado.provincia || 'Santiago',
      comuna: usuarioGuardado.comuna || 'Santiago'
    };
  } catch (e) {
    console.error('Error al cargar datos del usuario:', e);
    return {
      nombre: typeof usuario === 'string' ? usuario : '',
      email: '',
      clave: '',
      direccion: '',
      region: 'Región Metropolitana de Santiago',
      provincia: 'Santiago',
      comuna: 'Santiago'
    };
  }
};

const ConfiguracionUsuario = ({ usuario, alActualizarUsuario }) => {
  const [datosPerfil, setDatosPerfil] = useState(() => cargarPerfilInicial(usuario));

  const [modalNotificacion, setModalNotificacion] = useState(null);

  const regionEncontrada = DIVISION_CHILE.find((r) => r.region === datosPerfil.region) || DIVISION_CHILE[14];
  const listaProvincias = regionEncontrada.provincias;
  const provinciaEncontrada = listaProvincias.find((p) => p.provincia === datosPerfil.provincia) || listaProvincias[0];
  const listaComunas = provinciaEncontrada ? provinciaEncontrada.comunas : [];

  const handleRegionChange = (e) => {
    const nuevaRegion = e.target.value;
    const regObj = DIVISION_CHILE.find((r) => r.region === nuevaRegion);
    const primeraProvincia = regObj && regObj.provincias[0] ? regObj.provincias[0].provincia : '';
    const primeraComuna = regObj && regObj.provincias[0] && regObj.provincias[0].comunas[0] ? regObj.provincias[0].comunas[0] : '';

    setDatosPerfil({
      ...datosPerfil,
      region: nuevaRegion,
      provincia: primeraProvincia,
      comuna: primeraComuna
    });
  };

  const handleProvinciaChange = (e) => {
    const nuevaProvincia = e.target.value;
    const provObj = listaProvincias.find((p) => p.provincia === nuevaProvincia);
    const primeraComuna = provObj && provObj.comunas[0] ? provObj.comunas[0] : '';

    setDatosPerfil({
      ...datosPerfil,
      provincia: nuevaProvincia,
      comuna: primeraComuna
    });
  };

  const handleChange = (e) => {
    setDatosPerfil({
      ...datosPerfil,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!datosPerfil.nombre.trim()) {
      alert('Por favor ingresa un nombre de usuario válido.');
      return;
    }

    if (obtenerToken()) {
      try {
        const res = await apiUsuarios.actualizarPerfil({
          nombre: datosPerfil.nombre.trim(),
          email: datosPerfil.email.trim().toLowerCase(),
          password: datosPerfil.clave,
          direccion: datosPerfil.direccion.trim(),
          region: datosPerfil.region,
          provincia: datosPerfil.provincia,
          comuna: datosPerfil.comuna
        });

        if (res?.usuario) {
          if (res.token) guardarToken(res.token);
          localStorage.setItem('usuarioGamerZone', JSON.stringify(res.usuario));
          if (alActualizarUsuario) {
            alActualizarUsuario(res.usuario.nombre);
          }
          setModalNotificacion({
            titulo: '⚙️ ¡Perfil Actualizado!',
            mensaje: 'Tus datos de usuario, contraseña y dirección de entrega se guardaron en el servidor.'
          });
          return;
        }
      } catch (apiErr) {
        if (!apiErr?.esErrorRed) {
          alert(apiErr?.message || 'No se pudo actualizar el perfil.');
          return;
        }
      }
    }

    try {
      const usuarioGuardado = JSON.parse(localStorage.getItem('usuarioGamerZone')) || {};
      const emailAnterior = String(usuarioGuardado.email || '').toLowerCase().trim();
      const nuevoEmail = datosPerfil.email.trim().toLowerCase();

      const datosActualizados = {
        ...usuarioGuardado,
        nombre: datosPerfil.nombre.trim(),
        email: nuevoEmail,
        clave: datosPerfil.clave,
        password: datosPerfil.clave,
        direccion: datosPerfil.direccion.trim(),
        region: datosPerfil.region,
        provincia: datosPerfil.provincia,
        comuna: datosPerfil.comuna
      };

      localStorage.setItem('usuarioGamerZone', JSON.stringify(datosActualizados));

      // Sincronizar también en usuariosGamerZone para mantener credenciales actualizadas
      const lista = obtenerUsuariosSincronizados();
      const listaActualizada = lista.map((u) => {
        const uEmail = String(u.email || '').toLowerCase().trim();
        if ((usuarioGuardado.id && u.id === usuarioGuardado.id) || (emailAnterior && uEmail === emailAnterior)) {
          return { ...u, ...datosActualizados };
        }
        return u;
      });
      guardarUsuariosSincronizados(listaActualizada);

      if (alActualizarUsuario) {
        alActualizarUsuario(datosPerfil.nombre.trim());
      }

      setModalNotificacion({
        titulo: '⚙️ ¡Perfil Actualizado!',
        mensaje: 'Tus datos de usuario, contraseña y dirección de entrega se guardaron correctamente.'
      });
    } catch (e) {
      console.error('Error al guardar datos:', e);
      alert('Ocurrió un error al guardar los cambios.');
    }
  };

  const estiloCampo = {
    width: '100%',
    padding: '12px 14px',
    borderRadius: '8px',
    border: '1.5px solid #94a3b8',
    backgroundColor: '#ffffff',
    color: '#0f172a',
    fontSize: '0.95rem',
    fontWeight: '500',
    outline: 'none',
    boxSizing: 'border-box'
  };

  return (
    <section style={{ backgroundColor: '#f8fafc', padding: '40px 20px', minHeight: '80vh' }}>
      <div style={{ maxWidth: '650px', margin: '0 auto' }}>
        <div style={{ marginBottom: '30px', textAlign: 'center' }}>
          <h1 style={{ fontSize: '2.2rem', color: '#0f172a', fontWeight: '800', margin: 0 }}>
            ⚙️ Configuración de Cuenta
          </h1>
          <p style={{ color: '#64748b', fontSize: '0.95rem', marginTop: '6px' }}>
            Actualiza tu información personal, clave y dirección de despacho en GamerZone.
          </p>
        </div>

        <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', padding: '32px' }}>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: '700', color: '#0f172a', marginBottom: '6px' }}>
                👤 Nombre de usuario
              </label>
              <input
                type="text"
                name="nombre"
                value={datosPerfil.nombre}
                onChange={handleChange}
                placeholder="Tu nombre de usuario"
                required
                style={estiloCampo}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: '700', color: '#0f172a', marginBottom: '6px' }}>
                ✉️ Correo Electrónico
              </label>
              <input
                type="email"
                name="email"
                value={datosPerfil.email}
                onChange={handleChange}
                placeholder="ejemplo@gamerzone.cl"
                required
                style={estiloCampo}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: '700', color: '#0f172a', marginBottom: '6px' }}>
                🔑 Contraseña / Clave
              </label>
              <input
                type="password"
                name="clave"
                value={datosPerfil.clave}
                onChange={handleChange}
                placeholder="••••••••"
                required
                style={estiloCampo}
              />
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid #e2e8f0', margin: '5px 0' }} />

            <h4 style={{ margin: '0 0 5px 0', fontSize: '1.05rem', color: '#0f172a', fontWeight: '700' }}>
              📍 Ubicación y Dirección de Entrega
            </h4>

            <div>
              <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: '700', color: '#0f172a', marginBottom: '6px' }}>
                Dirección de Calle y Número
              </label>
              <input
                type="text"
                name="direccion"
                value={datosPerfil.direccion}
                onChange={handleChange}
                placeholder="Ej: Av. Providencia 1234, Depto 502"
                style={estiloCampo}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '15px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: '700', color: '#0f172a', marginBottom: '6px' }}>
                  Región
                </label>
                <select name="region" value={datosPerfil.region} onChange={handleRegionChange} style={estiloCampo}>
                  {DIVISION_CHILE.map((item) => (
                    <option key={item.region} value={item.region}>{item.region}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: '700', color: '#0f172a', marginBottom: '6px' }}>
                  Provincia
                </label>
                <select name="provincia" value={datosPerfil.provincia} onChange={handleProvinciaChange} style={estiloCampo}>
                  {listaProvincias.map((p) => (
                    <option key={p.provincia} value={p.provincia}>{p.provincia}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: '700', color: '#0f172a', marginBottom: '6px' }}>
                  Comuna
                </label>
                <select name="comuna" value={datosPerfil.comuna} onChange={handleChange} style={estiloCampo}>
                  {listaComunas.map((comuna) => (
                    <option key={comuna} value={comuna}>{comuna}</option>
                  ))}
                </select>
              </div>
            </div>

            <Boton
              type="submit"
              className="btn-primary"
              style={{
                marginTop: '10px',
                backgroundColor: '#0070f3',
                color: '#ffffff',
                padding: '14px',
                borderRadius: '8px',
                fontWeight: '700',
                fontSize: '1rem',
                cursor: 'pointer',
                border: 'none',
                boxShadow: '0 4px 12px rgba(0, 112, 243, 0.3)'
              }}
            >
              Guardar Cambios 💾
            </Boton>
          </form>
        </div>

        {modalNotificacion && (
          <ModalNotificacion
            titulo={modalNotificacion.titulo}
            mensaje={modalNotificacion.mensaje}
            alCerrar={() => setModalNotificacion(null)}
          />
        )}
      </div>
    </section>
  );
};

export default ConfiguracionUsuario;
