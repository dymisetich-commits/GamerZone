import React, { useState, useMemo } from 'react';
import TarjetaProducto from '../components/molecules/TarjetaProducto';
import SeccionCategorias from '../components/molecules/SeccionCategorias';
import Boton from '../components/atoms/Boton';

const Productos = ({
  productos: productosProp,
  cargando = false,
  error = '',
  agregarAlCarrito,
  limite,
  verCatalogoCompleto,
  verDetalle,
  categoriaInicial = 'Todas',
  onCambiarCategoria,
  onExplorarCategoria
}) => {
  const [categoriaLocal, setCategoriaLocal] = useState(categoriaInicial || 'Todas');
  const [busqueda, setBusqueda] = useState('');

  const categoriaActiva = onCambiarCategoria ? (categoriaInicial || 'Todas') : categoriaLocal;

  const listaProductos = useMemo(() => Array.isArray(productosProp) ? productosProp : [], [productosProp]);

  const handleSeleccionarCategoria = (nuevaCategoria) => {
    if (limite && onExplorarCategoria) {
      onExplorarCategoria(nuevaCategoria);
      return;
    }
    setCategoriaLocal(nuevaCategoria);
    if (onCambiarCategoria) onCambiarCategoria(nuevaCategoria);
  };

  const productosFiltrados = useMemo(() => {
    const query = busqueda.trim().toLowerCase();
    return listaProductos.filter((prod) => {
      const coincideCat =
        categoriaActiva === 'Todas' ||
        (prod.categoria || '').toLowerCase().trim() === categoriaActiva.toLowerCase().trim();

      if (!coincideCat) return false;
      if (!query) return true;

      const titulo = String(prod.titulo || prod.nombre || '').toLowerCase();
      const cat = String(prod.categoria || '').toLowerCase();
      const plat = String(prod.plataforma || '').toLowerCase();
      const desc = String(prod.descripcion || '').toLowerCase();

      return titulo.includes(query) || cat.includes(query) || plat.includes(query) || desc.includes(query);
    });
  }, [listaProductos, categoriaActiva, busqueda]);

  const juegosAMostrar = limite ? listaProductos.slice(0, limite) : productosFiltrados;

  return (
    <section className="productos-destacados" id="productos-destacados">
      <div className="gz-container">
        {/* Sección visible de Categorías */}
        <SeccionCategorias
          productos={listaProductos}
          categoriaActiva={limite ? 'Todas' : categoriaActiva}
          onSeleccionarCategoria={handleSeleccionarCategoria}
          compacta={Boolean(limite)}
        />

        {/* Cabecera del Catálogo + Buscador combinado */}
        <div className="gz-catalogo-header">
          <div>
            <h3 className="titulo-seccion" style={{ marginBottom: '6px' }}>
              {limite ? 'Juegos Destacados' : 'Catálogo Completo de Juegos'}
            </h3>
            {!limite && (
              <p style={{ color: '#64748b', fontSize: '0.92rem', margin: 0 }}>
                Mostrando <strong>{juegosAMostrar.length}</strong> de{' '}
                <strong>{listaProductos.length}</strong> juegos
                {categoriaActiva !== 'Todas' ? ` en "${categoriaActiva}"` : ''}
              </p>
            )}
          </div>

          {!limite && (
            <div className="gz-search-bar-wrap">
              <div className="gz-search-input-box">
                <span className="gz-search-icon">🔍</span>
                <input
                  type="text"
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  placeholder="Buscar por título, plataforma o género..."
                  aria-label="Buscar juegos"
                />
                {busqueda && (
                  <button
                    type="button"
                    className="gz-search-clear"
                    onClick={() => setBusqueda('')}
                    title="Limpiar búsqueda"
                  >
                    ✕
                  </button>
                )}
              </div>

              {(categoriaActiva !== 'Todas' || busqueda) && (
                <button
                  type="button"
                  className="gz-btn-reset-filter"
                  onClick={() => {
                    setCategoriaLocal('Todas');
                    setBusqueda('');
                    if (onCambiarCategoria) onCambiarCategoria('Todas');
                  }}
                >
                  Limpiar filtros
                </button>
              )}
            </div>
          )}
        </div>

        {/* Grid de juegos */}
        {cargando ? (
          <p role="status">Cargando catálogo desde el servidor…</p>
        ) : error ? (
          <div className="gz-empty-state" role="alert">
            <h4>No se pudo conectar con el catálogo</h4>
            <p>{error}</p>
          </div>
        ) : juegosAMostrar.length === 0 ? (
          <div className="gz-empty-state">
            <div style={{ fontSize: '2.5rem', marginBottom: '10px' }}>🕹️</div>
            <h4>No encontramos juegos con esos filtros</h4>
            <p>Prueba seleccionando otra categoría o cambiando tu búsqueda.</p>
            <Boton
              type="button"
              className="btn-primary"
              style={{ width: 'auto', padding: '10px 22px', marginTop: '10px' }}
              onClick={() => {
                setCategoriaLocal('Todas');
                setBusqueda('');
                if (onCambiarCategoria) onCambiarCategoria('Todas');
              }}
            >
              Ver todos los juegos
            </Boton>
          </div>
        ) : (
          <div className="grid-productos" id="contenedor-productos">
            {juegosAMostrar.map((producto, idx) => (
              <TarjetaProducto
                key={producto.id || idx}
                producto={producto}
                agregarAlCarrito={agregarAlCarrito}
                verDetalle={verDetalle}
              />
            ))}
          </div>
        )}

        {limite && verCatalogoCompleto && (
          <div style={{ textAlign: 'center', marginTop: '36px' }}>
            <Boton
              className="btn-primary"
              style={{ width: 'auto', padding: '13px 28px' }}
              onClick={verCatalogoCompleto}
            >
              Ver catálogo completo ({listaProductos.length} juegos) →
            </Boton>
          </div>
        )}
      </div>
    </section>
  );
};

export default Productos;
