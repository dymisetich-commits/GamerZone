import React, { useState } from 'react';
import Boton from '../atoms/Boton';
import { esUsuarioAdmin } from '../../utils/authStorage';

const Header = ({
  cantidadCarrito = 0,
  abrirCarrito,
  seccionActiva,
  navegarA,
  usuario,
  esAdmin: esAdminProp,
  cerrarSesion,
  alIngresarAdmin
}) => {
  const [mostrarMenuNosotros, setMostrarMenuNosotros] = useState(false);
  const [mostrarMenuUsuario, setMostrarMenuUsuario] = useState(false);

  const primerNombre =
    typeof usuario === 'string' && usuario.trim()
      ? usuario.trim().split(' ')[0]
      : usuario?.nombre
      ? usuario.nombre.trim().split(' ')[0]
      : 'Usuario';

  const esAdmin = Boolean(
    esAdminProp ||
      esUsuarioAdmin(usuario) ||
      (typeof usuario === 'string' && usuario.toLowerCase().includes('admin'))
  );

  const handleClicAdmin = (e) => {
    e.preventDefault();
    if (typeof alIngresarAdmin === 'function') {
      alIngresarAdmin();
    } else if (navegarA) {
      navegarA('admin');
    }
  };

  const COLOR_CELESTE_ACTIVO = '#38bdf8';
  const esCategoriasActivo = seccionActiva === 'categorias' || seccionActiva === 'seccion-categorias';
  const esNosotrosActivo =
    seccionActiva === 'nosotros' || seccionActiva === 'sobre-gamerzone' || seccionActiva === 'equipo-gz';

  return (
    <header className="gz-header">
      <div className="gz-header-inner">
        {/* Logo */}
        <div
          onClick={() => navegarA && navegarA('home')}
          style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <span style={{ fontSize: '1.4rem', fontWeight: '900', letterSpacing: '-0.5px', color: '#ffffff' }}>
            GAMER<span style={{ color: COLOR_CELESTE_ACTIVO }}>ZONE</span>
          </span>
        </div>

        {/* Navegación principal */}
        <nav className="gz-nav" aria-label="Navegación principal">
          <button
            type="button"
            className="nav-link-neon"
            onClick={() => navegarA && navegarA('home')}
            style={{
              color: seccionActiva === 'home' ? COLOR_CELESTE_ACTIVO : '#cbd5e1',
              fontWeight: seccionActiva === 'home' ? '700' : '500',
              textShadow: seccionActiva === 'home' ? '0 0 6px rgba(56, 189, 248, 0.4)' : 'none',
              cursor: 'pointer'
            }}
          >
            Home
          </button>

          <button
            type="button"
            className="nav-link-neon"
            onClick={() => navegarA && navegarA('productos')}
            style={{
              color: seccionActiva === 'productos' ? COLOR_CELESTE_ACTIVO : '#cbd5e1',
              fontWeight: seccionActiva === 'productos' ? '700' : '500',
              textShadow: seccionActiva === 'productos' ? '0 0 6px rgba(56, 189, 248, 0.4)' : 'none',
              cursor: 'pointer'
            }}
          >
            Productos
          </button>

          <button
            type="button"
            className="nav-link-neon"
            onClick={() => navegarA && navegarA('productos', 'seccion-categorias')}
            style={{
              color: esCategoriasActivo ? COLOR_CELESTE_ACTIVO : '#cbd5e1',
              fontWeight: esCategoriasActivo ? '700' : '500',
              textShadow: esCategoriasActivo ? '0 0 6px rgba(56, 189, 248, 0.4)' : 'none',
              cursor: 'pointer'
            }}
          >
            Categorías
          </button>

          {/* Menú Desplegable Nosotros */}
          <div
            style={{ position: 'relative' }}
            onMouseEnter={() => setMostrarMenuNosotros(true)}
            onMouseLeave={() => setMostrarMenuNosotros(false)}
          >
            <button
              type="button"
              className="nav-link-neon"
              onClick={() => navegarA && navegarA('nosotros', 'sobre-gamerzone')}
              style={{
                color: esNosotrosActivo ? COLOR_CELESTE_ACTIVO : '#cbd5e1',
                fontWeight: esNosotrosActivo ? '700' : '500',
                textShadow: esNosotrosActivo ? '0 0 6px rgba(56, 189, 248, 0.4)' : 'none',
                cursor: 'pointer'
              }}
            >
              Nosotros ∨
            </button>

            {mostrarMenuNosotros && (
              <div className="gz-dropdown-menu" style={{ left: 0, minWidth: '150px' }}>
                <button
                  type="button"
                  onClick={() => {
                    setMostrarMenuNosotros(false);
                    navegarA && navegarA('nosotros', 'sobre-gamerzone');
                  }}
                  className="nav-link-neon gz-dropdown-item"
                >
                  GamerZone
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMostrarMenuNosotros(false);
                    navegarA && navegarA('nosotros', 'equipo-gz');
                  }}
                  className="nav-link-neon gz-dropdown-item"
                >
                  Equipo GZ
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            className="nav-link-neon"
            onClick={() => navegarA && navegarA('home', 'blogs')}
            style={{
              color: seccionActiva === 'blogs' ? COLOR_CELESTE_ACTIVO : '#cbd5e1',
              fontWeight: seccionActiva === 'blogs' ? '700' : '500',
              textShadow: seccionActiva === 'blogs' ? '0 0 6px rgba(56, 189, 248, 0.4)' : 'none',
              cursor: 'pointer'
            }}
          >
            Blogs
          </button>

          <button
            type="button"
            className="nav-link-neon"
            onClick={() => navegarA && navegarA('home', 'contacto')}
            style={{
              color: seccionActiva === 'contacto' ? COLOR_CELESTE_ACTIVO : '#cbd5e1',
              fontWeight: seccionActiva === 'contacto' ? '700' : '500',
              textShadow: seccionActiva === 'contacto' ? '0 0 6px rgba(56, 189, 248, 0.4)' : 'none',
              cursor: 'pointer'
            }}
          >
            Contacto
          </button>
        </nav>

        {/* Acciones de Usuario / Admin y Carrito */}
        <div className="gz-header-actions">
          {usuario ? (
            <div
              style={{ position: 'relative', padding: '10px 0' }}
              onMouseEnter={() => setMostrarMenuUsuario(true)}
              onMouseLeave={() => setMostrarMenuUsuario(false)}
            >
              <button
                type="button"
                onClick={() => setMostrarMenuUsuario((prev) => !prev)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: COLOR_CELESTE_ACTIVO,
                  fontWeight: '700',
                  fontSize: '0.92rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  whiteSpace: 'nowrap'
                }}
              >
                {esAdmin ? `Admin (${primerNombre})` : `Hola, ${primerNombre}`}{' '}
                <span style={{ fontSize: '0.75rem', color: COLOR_CELESTE_ACTIVO }}>∨</span>
              </button>

              {mostrarMenuUsuario && (
                <div className="gz-dropdown-menu" style={{ right: 0, minWidth: '190px' }}>
                  {esAdmin && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setMostrarMenuUsuario(false);
                          navegarA && navegarA('admin');
                        }}
                        className="gz-dropdown-item"
                        style={{ color: COLOR_CELESTE_ACTIVO, fontWeight: '700' }}
                      >
                        🛠️ Ir al Panel Admin
                      </button>
                      <div style={{ height: '1px', backgroundColor: '#334155', margin: '4px 0' }} />
                    </>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setMostrarMenuUsuario(false);
                      navegarA && navegarA('historial');
                    }}
                    className="gz-dropdown-item"
                  >
                    📦 Mis Compras
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMostrarMenuUsuario(false);
                      navegarA && navegarA('configuracion');
                    }}
                    className="gz-dropdown-item"
                  >
                    ⚙️ Configuración
                  </button>

                  <div style={{ height: '1px', backgroundColor: '#334155', margin: '4px 0' }} />

                  <button
                    type="button"
                    onClick={() => {
                      setMostrarMenuUsuario(false);
                      cerrarSesion && cerrarSesion();
                    }}
                    className="gz-dropdown-item"
                    style={{ color: '#f87171' }}
                  >
                    🚪 Salir
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem', whiteSpace: 'nowrap' }}>
              <button
                type="button"
                onClick={() => navegarA && navegarA('login')}
                style={{ background: 'none', border: 'none', color: '#ffffff', cursor: 'pointer' }}
                className="nav-link-neon"
              >
                Iniciar sesión
              </button>
              <span style={{ color: '#475569' }}>|</span>
              <button
                type="button"
                onClick={() => navegarA && navegarA('registro')}
                style={{ background: 'none', border: 'none', color: '#ffffff', cursor: 'pointer' }}
                className="nav-link-neon"
              >
                Registrar usuario
              </button>
              <span style={{ color: '#475569' }}>|</span>
              <button
                type="button"
                onClick={handleClicAdmin}
                style={{ background: 'none', border: 'none', color: '#ffffff', cursor: 'pointer' }}
                className="nav-link-neon"
              >
                Admin
              </button>
            </div>
          )}

          {/* Botón Carrito */}
          <Boton
            onClick={abrirCarrito}
            style={{
              backgroundColor: '#1e293b',
              color: '#ffffff',
              border: '1px solid #334155',
              padding: '8px 14px',
              borderRadius: '8px',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              whiteSpace: 'nowrap',
              width: 'auto'
            }}
          >
            🛒 Cart ( {cantidadCarrito} )
          </Boton>
        </div>
      </div>
    </header>
  );
};

export default Header;
